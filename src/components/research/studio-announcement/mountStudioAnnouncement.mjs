const modelBundle = "/research/3d-studio/studio-model-viewer-v1.mjs?v=human-inner-ear-v1";
let bundle;

export function mountStudioAnnouncement(root) {
  const viewers = new Map();
  const disposers = [];
  const events = new AbortController();

  // The renderer signals a drawn frame with data-model-ready. A fallback is also
  // a valid destination. Never move to an empty stage while a GLB is in flight.
  function loadViewer(host) {
    if (viewers.has(host)) return viewers.get(host).ready;
    const fallback = host.querySelector(".announcement-model__fallback");
    const ticket = {};
    viewers.set(host, ticket);
    ticket.ready = new Promise(resolve => {
      const watch = new MutationObserver(() => {
        if (host.dataset.modelReady || !fallback.hidden) ticket.finish();
      });
      ticket.finish = () => {
        watch.disconnect();
        resolve();
      };
      watch.observe(host, { subtree: true, attributes: true, attributeFilter: ["data-model-ready", "hidden"] });
    });
    bundle ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ modelBundle);
    bundle.then(({ default: start }) => {
      if (viewers.get(host) === ticket) ticket.dispose = start(host);
    }).catch(() => {
      if (viewers.get(host) !== ticket) return;
      host.querySelector(".announcement-model__status span").textContent = "3D preview is unavailable here.";
      fallback.hidden = false;
      ticket.finish();
    });
    return ticket.ready;
  }

  function unloadViewer(host) {
    const ticket = viewers.get(host);
    if (!ticket) return;
    viewers.delete(host);
    ticket.finish();
    ticket.dispose?.();
  }

  const studies = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (isIntersecting && intersectionRatio >= .6) loadViewer(target);
      else unloadViewer(target);
    }
  }, { rootMargin: "160px 0px", threshold: .6 });

  function setupDeck(carousel) {
    const rail = carousel.querySelector("[data-model-rail]");
    const cards = [...rail.querySelectorAll(":scope > figure")];
    if (cards.length < 2) return;
    const stages = cards.map(card => card.querySelector("[data-announcement-model]"));
    const previous = carousel.querySelector("[data-model-previous]");
    const next = carousel.querySelector("[data-model-next]");
    const position = carousel.querySelector("[aria-live]");
    const left = carousel.querySelector(".announcement-editorial-peek--previous img");
    const right = carousel.querySelector(".announcement-editorial-peek--next img");
    const wrap = carousel.hasAttribute("data-wrap");
    const at = index => (index + cards.length) % cards.length;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = 0;
    let requested = 0;
    let direction = 1;
    let nearby = false;
    let timer;
    let revision = 0;
    let animations = [];

    function controls() {
      previous.setAttribute("aria-disabled", String(!wrap && requested === 0));
      next.setAttribute("aria-disabled", String(!wrap && requested === cards.length - 1));
    }

    function select(index) {
      active = index;
      cards.forEach((card, i) => {
        card.inert = i !== active;
        card.setAttribute("aria-hidden", String(i !== active));
        card.hidden = false;
      });
      position.textContent = "Model " + (active + 1) + " of " + cards.length;
      if (left && right) {
        left.src = cards[at(active - 1)].dataset.slidePoster;
        right.src = cards[at(active + 1)].dataset.slidePoster;
      }
    }

    // Keep at most the displayed viewer and one neighbor in memory. Let the
    // current model paint first, and avoid speculative downloads on slow links.
    function prepare(index) {
      stages.forEach((stage, i) => {
        if (i !== active && i !== index) unloadViewer(stage);
      });
      return loadViewer(stages[index]);
    }

    function warmNeighbor() {
      clearTimeout(timer);
      const connection = navigator.connection;
      if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;
      timer = setTimeout(() => {
        if (!nearby || requested !== active || !stages[active].dataset.modelReady) return;
        const adjacent = active + direction;
        prepare(wrap || cards[adjacent] ? at(adjacent) : active - direction);
      }, 500);
    }

    async function advance() {
      if (!nearby || animations.length) return;
      clearTimeout(timer);
      const turn = ++revision;
      const target = requested;
      const step = direction;
      if (target === active) {
        await prepare(active);
        if (turn === revision) warmNeighbor();
        return;
      }

      await prepare(target);
      if (turn !== revision) return;
      if (!reduced.matches && rail.animate) {
        const incoming = cards[target];
        const timing = { duration: 760, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" };
        const offset = sign => "translateX(" + sign * 104 + "%)";
        incoming.dataset.arriving = "";
        animations = [
          cards[active].animate({ transform: ["translateX(0)", offset(-step)] }, timing),
          incoming.animate({ transform: [offset(step), "translateX(0)"] }, timing)
        ];
        await Promise.allSettled(animations.map(animation => animation.finished));
        delete incoming.dataset.arriving;
        if (turn !== revision) return;
      }
      select(target);
      animations.forEach(animation => animation.cancel());
      animations = [];
      if (requested !== active) advance();
      else warmNeighbor();
    }

    function move(offset) {
      const index = requested + offset;
      if (!wrap && !cards[index]) return;
      direction = offset;
      requested = at(index);
      controls();
      advance();
    }

    previous.addEventListener("click", () => move(-1), {signal: events.signal});
    next.addEventListener("click", () => move(1), {signal: events.signal});
    select(0);
    controls();

    // Observe the stationary frame, not the sliding canvases. Moving a figure
    // across the edge must never dispose it halfway through a transition.
    const observer = new IntersectionObserver(entries => {
      nearby = entries[entries.length - 1].isIntersecting;
      if (nearby) {
        advance();
      } else {
        ++revision;
        clearTimeout(timer);
        animations.forEach(animation => animation.cancel());
        animations = [];
        select(requested);
        stages.forEach(unloadViewer);
      }
    }, { rootMargin: "160px 0px" });
    observer.observe(rail);
    disposers.push(() => {
      ++revision;
      observer.disconnect();
      clearTimeout(timer);
      animations.forEach(animation => animation.cancel());
    });
  }

  for (const study of root.querySelectorAll(".gallery_studyFigure__XMDF_ [data-announcement-model]")) studies.observe(study);
  for (const carousel of root.querySelectorAll(".announcement-carousel")) setupDeck(carousel);

  for (const surface of root.querySelectorAll(".announcement-model__surface")) {
    surface.addEventListener("pointerdown", () => { surface.dataset.pointerFocus = ""; }, { capture: true, signal: events.signal });
    surface.addEventListener("keydown", () => { delete surface.dataset.pointerFocus; }, { capture: true, signal: events.signal });
    surface.addEventListener("blur", () => { delete surface.dataset.pointerFocus; }, {signal: events.signal});
  }

  return () => {
    events.abort();
    studies.disconnect();
    disposers.forEach(dispose => dispose());
    viewers.forEach((_, host) => unloadViewer(host));
  };
}
