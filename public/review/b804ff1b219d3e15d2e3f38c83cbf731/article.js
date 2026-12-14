const viewers = new Map();
let bundle;

function loadViewer(host) {
  if (viewers.has(host)) return;
  const ticket = {};
  viewers.set(host, ticket);
  bundle ??= import("./announcement-model.js?v=model-carousel");
  bundle.then(({ default: start }) => {
    if (viewers.get(host) === ticket) ticket.dispose = start(host);
  }).catch(() => {
    if (viewers.get(host) !== ticket) return;
    host.querySelector(".announcement-model__status span").textContent = "3D preview is unavailable here.";
    host.querySelector(".announcement-model__fallback").hidden = false;
  });
}

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting, intersectionRatio } of entries) {
    if (isIntersecting && intersectionRatio >= 0.6) {
      loadViewer(target);
    } else {
      const ticket = viewers.get(target);
      ticket?.dispose?.();
      viewers.delete(target);
    }
  }
}, { rootMargin: "160px 0px", threshold: .6 });

for (const host of document.querySelectorAll("[data-announcement-model]")) observer.observe(host);

const carousel = document.querySelector(".announcement-carousel");
const rail = document.getElementById("announcement-model-rail");
const cards = [...rail.querySelectorAll("figure")];
const previous = carousel.querySelector("[data-model-previous]");
const next = carousel.querySelector("[data-model-next]");
const position = carousel.querySelector("[aria-live]");
let start = 0;
let scrollTimer;

function reveal(index) {
  start = Math.max(0, Math.min(cards.length - 1, index));
  const lastVisible = Math.min(cards.length - 1, start + (matchMedia("(max-width: 600px)").matches ? 0 : 1));
  cards.forEach((card, i) => { card.inert = i < start || i > lastVisible; });
  previous.setAttribute("aria-disabled", String(start === 0));
  next.setAttribute("aria-disabled", String(start === cards.length - 1));
  const label = "Model " + (start + 1) + " of " + cards.length;
  if (position.textContent !== label) position.textContent = label;
}

function move(index) {
  reveal(index);
  rail.scrollTo({ left: cards[start].offsetLeft, behavior: "instant" });
}

previous.addEventListener("click", () => move(start - 1));
next.addEventListener("click", () => move(start + 1));
rail.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const distances = cards.map(card => Math.abs(card.offsetLeft - rail.scrollLeft));
    reveal(distances.indexOf(Math.min(...distances)));
  }, 120);
}, { passive: true });
new ResizeObserver(() => move(start)).observe(rail);
reveal(0);
