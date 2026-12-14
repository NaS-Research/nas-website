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

const carousel = document.querySelector(".announcement-carousel");
const cards = [...document.querySelectorAll("#announcement-model-rail figure")];
const stages = cards.map(card => card.querySelector("[data-announcement-model]"));
const studies = new Set(document.querySelectorAll(".gallery_studyFigure__XMDF_ [data-announcement-model]"));
const previous = carousel.querySelector("[data-model-previous]");
const next = carousel.querySelector("[data-model-next]");
const position = carousel.querySelector("[aria-live]");
let active = 0;

function unloadViewer(target) {
  viewers.get(target)?.dispose?.();
  viewers.delete(target);
}

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting, intersectionRatio } of entries) {
    if (!studies.has(target) && target !== stages[active]) continue;
    if (isIntersecting && intersectionRatio >= .6) {
      loadViewer(target);
    } else {
      unloadViewer(target);
    }
  }
}, { rootMargin: "160px 0px", threshold: .6 });

function move(offset) {
  const index = active + offset;
  if (index < 0 || index >= cards.length) return;
  observer.unobserve(stages[active]);
  unloadViewer(stages[active]);
  cards[active].hidden = true;
  active = index;
  cards[active].hidden = false;
  observer.observe(stages[active]);
  previous.setAttribute("aria-disabled", String(active === 0));
  next.setAttribute("aria-disabled", String(active === cards.length - 1));
  position.textContent = "Model " + (active + 1) + " of " + cards.length;
}

previous.addEventListener("click", () => move(-1));
next.addEventListener("click", () => move(1));
for (const study of studies) observer.observe(study);
observer.observe(stages[0]);

for (const surface of document.querySelectorAll(".announcement-model__surface")) {
  surface.addEventListener("pointerdown", () => { surface.dataset.pointerFocus = ""; }, { capture: true });
  surface.addEventListener("keydown", () => { delete surface.dataset.pointerFocus; }, { capture: true });
  surface.addEventListener("blur", () => { delete surface.dataset.pointerFocus; });
}
