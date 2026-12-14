const viewers = new Map();
let bundle;

function loadViewer(host) {
  if (viewers.has(host)) return;
  const ticket = {};
  viewers.set(host, ticket);
  bundle ??= import("./announcement-model.js");
  bundle.then(({ default: start }) => {
    if (viewers.get(host) === ticket) ticket.dispose = start(host);
  }).catch(() => {
    if (viewers.get(host) !== ticket) return;
    host.querySelector(".announcement-model__status span").textContent = "3D preview is unavailable here.";
    host.querySelector(".announcement-model__fallback").hidden = false;
  });
}

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) {
      loadViewer(target);
    } else {
      const ticket = viewers.get(target);
      ticket?.dispose?.();
      viewers.delete(target);
    }
  }
}, { rootMargin: "160px 0px" });

for (const host of document.querySelectorAll("[data-announcement-model]")) observer.observe(host);
