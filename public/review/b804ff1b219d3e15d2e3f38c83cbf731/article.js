const captions = ["\u003cspan class=\"publication-figure-gallery__caption\">\u003cstrong>Parotid acinus and duct cutaway\u003c/strong>\u003cspan>Look at a saliva-making cluster and the duct next to it.\u003c/span>\u003c/span> \u003ca href=\"https://nasresearch.bio/learn/anatomy?model=parotid-acinus-and-duct-cutaway\" tabindex=\"0\">Open model in 3D\u003c/a>","\u003cspan class=\"publication-figure-gallery__caption\">\u003cstrong>Whole tongue\u003c/strong>\u003cspan>Explore the tongue’s shape and the small bumps on its surface.\u003c/span>\u003c/span> \u003ca href=\"https://nasresearch.bio/learn/anatomy?model=whole-tongue\" tabindex=\"0\">Open model in 3D\u003c/a>","\u003cspan class=\"publication-figure-gallery__caption\">\u003cstrong>Taste-bud cutaway\u003c/strong>\u003cspan>See the cells and nerve fibers shown in a single taste bud.\u003c/span>\u003c/span> \u003ca href=\"https://nasresearch.bio/learn/anatomy?model=taste-bud-cutaway\" tabindex=\"0\">Open model in 3D\u003c/a>","\u003cspan class=\"publication-figure-gallery__caption\">\u003cstrong>Heritage Metformin bottle\u003c/strong>\u003cspan>Rotate the bottle to see the label and packaging from different sides.\u003c/span>\u003c/span> \u003ca href=\"https://nasresearch.bio/learn/anatomy?model=metformin-bottle\" tabindex=\"0\">Open model in 3D\u003c/a>","\u003cspan class=\"publication-figure-gallery__caption\">\u003cspan class=\"publication-figure-gallery__category\">Also in the Studio\u003c/span>\u003cstrong>Red blood cell\u003c/strong>\u003c/span> \u003ca href=\"https://nasresearch.bio/learn/anatomy?model=normal-rbc\" tabindex=\"0\">Open model in 3D\u003c/a>","\u003cspan class=\"publication-figure-gallery__caption\">\u003cspan class=\"publication-figure-gallery__category\">Also in the Studio\u003c/span>\u003cstrong>Albuterol Metered-Dose Inhaler\u003c/strong>\u003c/span> \u003ca href=\"https://nasresearch.bio/learn/anatomy?model=generic-capped-inhaler\" tabindex=\"0\">Open model in 3D\u003c/a>"];
const region = document.querySelector('.publication-figure-gallery');
const rail = region.querySelector('.publication-figure-gallery__rail');
const slides = Array.from(rail.children);
const caption = region.querySelector('.publication-figure-gallery__active-caption');
const status = region.querySelector('[aria-live]');
const [previous, next] = region.querySelectorAll('button');
let active = 0;
function show(index) {
  if (index === active) return;
  active = index;
  slides.forEach((slide, index) => slide.setAttribute('aria-hidden', String(index !== active)));
  caption.innerHTML = captions[active];
  status.textContent = 'Figure ' + (active + 1) + ' of ' + slides.length + ': ' + slides[active].querySelector('[role="img"]').getAttribute('aria-label');
  previous.disabled = active === 0;
  next.disabled = active === slides.length - 1;
}
function move(index) {
  const slide = slides[Math.max(0, Math.min(slides.length - 1, index))];
  rail.scrollTo({left:slide.offsetLeft, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
rail.addEventListener('scroll', () => {
  const railRect = rail.getBoundingClientRect();
  const center = railRect.left + railRect.width / 2;
  const distances = slides.map(slide => {
    const bounds = slide.getBoundingClientRect();
    return Math.abs(bounds.left + bounds.width / 2 - center);
  });
  show(distances.indexOf(Math.min(...distances)));
}, {passive:true});
rail.addEventListener('keydown', event => {
  if(event.target !== rail) return;
  const targets={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:slides.length-1};
  if(!Object.hasOwn(targets,event.key))return;
  event.preventDefault();
  move(targets[event.key]);
});
previous.addEventListener('click',()=>move(active-1));
next.addEventListener('click',()=>move(active+1));
