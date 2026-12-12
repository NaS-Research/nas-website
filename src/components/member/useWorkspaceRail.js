import {useEffect, useRef, useState} from 'react';

export default function useWorkspaceRail(enabled, itemCount) {
 const track = useRef(null);
 const [position, setPosition] = useState({previous: false, next: false});

 useEffect(() => {
  const element = track.current;
  if (!enabled || !element) return;
  function update() {
   const previous = element.scrollLeft > 1;
   const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
   setPosition(current => current.previous === previous && current.next === next ? current : {previous, next});
  }
  update();
  element.addEventListener('scroll', update, {passive: true});
  const observer = new ResizeObserver(update);
  observer.observe(element);
  for (const child of element.children) observer.observe(child);
  return () => {
   element.removeEventListener('scroll', update);
   observer.disconnect();
  };
 }, [enabled, itemCount]);

 function move(direction) {
  const element = track.current;
  if (!element?.firstElementChild) return;
  if (direction < 0 && element.scrollLeft <= 1) return;
  const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
  const width = element.firstElementChild.getBoundingClientRect().width;
  element.scrollBy({left: direction * (width + gap)});
 }

 function revealFocusedCard(event) {
  const element = track.current;
  if (!element) return;
  const viewport = element.getBoundingClientRect();
  const card = event.currentTarget.getBoundingClientRect();
  const offset = Math.min(0, card.left - viewport.left) || Math.max(0, card.right - viewport.right);
  if (Math.abs(offset) > 1) element.scrollBy({left: offset, behavior: 'instant'});
 }

 function onKeyDown(event) {
  if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  move(event.key === 'ArrowLeft' ? -1 : 1);
 }

 return {track, position, scrollable: position.previous || position.next, move, onKeyDown, revealFocusedCard};
}
