const viewers = new Map();
let bundle;

function loadViewer(host) {
  if (viewers.has(host)) return;
  const ticket = {};
  viewers.set(host, ticket);
  bundle ??= import("./announcement-model.js?v=seven-models");
  bundle.then(({ default: start }) => {
    if (viewers.get(host) === ticket) ticket.dispose = start(host);
  }).catch(() => {
    if (viewers.get(host) !== ticket) return;
    host.querySelector(".announcement-model__status span").textContent = "3D preview is unavailable here.";
    host.querySelector(".announcement-model__fallback").hidden = false;
  });
}

const activeStages = new Set();
const studies = new Set(document.querySelectorAll(".gallery_studyFigure__XMDF_ [data-announcement-model]"));

function unloadViewer(target) {
  viewers.get(target)?.dispose?.();
  viewers.delete(target);
}

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting, intersectionRatio } of entries) {
    if (!studies.has(target) && !activeStages.has(target)) continue;
    if (isIntersecting && intersectionRatio >= .6) loadViewer(target);
    else unloadViewer(target);
  }
}, { rootMargin: "160px 0px", threshold: .6 });

function setupDeck(carousel) {
  const cards = [...carousel.querySelectorAll("[data-model-rail] > figure")];
  if (!cards.length) return;
  const stages = cards.map(card => card.querySelector("[data-announcement-model]"));
  const previous = carousel.querySelector("[data-model-previous]");
  const next = carousel.querySelector("[data-model-next]");
  const position = carousel.querySelector("[aria-live]");
  const left = carousel.querySelector(".announcement-editorial-peek--previous img");
  const right = carousel.querySelector(".announcement-editorial-peek--next img");
  const wrap = carousel.hasAttribute("data-wrap");
  let active = 0;
  const at = index => (index + cards.length) % cards.length;
  function move(offset) {
    const requested = active + offset;
    if (!wrap && (requested < 0 || requested >= cards.length)) return;
    const index = at(requested);
    if (index === active) return;
    activeStages.delete(stages[active]);
    observer.unobserve(stages[active]);
    unloadViewer(stages[active]);
    cards[active].hidden = true;
    active = index;
    cards[active].hidden = false;
    activeStages.add(stages[active]);
    observer.observe(stages[active]);
    previous.setAttribute("aria-disabled", String(!wrap && active === 0));
    next.setAttribute("aria-disabled", String(!wrap && active === cards.length - 1));
    position.textContent = "Model " + (active + 1) + " of " + cards.length;
    if (left && right) {
      left.src = cards[at(active - 1)].dataset.slidePoster;
      right.src = cards[at(active + 1)].dataset.slidePoster;
    }
  }
  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  activeStages.add(stages[0]);
  observer.observe(stages[0]);
}

for (const study of studies) observer.observe(study);
for (const carousel of document.querySelectorAll(".announcement-carousel")) setupDeck(carousel);

for (const surface of document.querySelectorAll(".announcement-model__surface")) {
  surface.addEventListener("pointerdown", () => { surface.dataset.pointerFocus = ""; }, { capture: true });
  surface.addEventListener("keydown", () => { delete surface.dataset.pointerFocus; }, { capture: true });
  surface.addEventListener("blur", () => { delete surface.dataset.pointerFocus; });
}
