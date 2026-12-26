import {useRef, useState} from 'react';
import styles from './studio.module.css';

export default function MolecularViews({control, views, selected, current, onChange, groupLabel, atomic=false}) {
  const gesture = useRef(null);
  const [preview, setPreview] = useState(null);
  if (!selected || views.length < 2) return null;
  const index = preview ?? views.findIndex(view => view.id === selected.id);

  function choose(group, i) {
    group.children[i].focus({preventScroll:true});
    if (views[i].id !== selected.id) onChange(views[i].id);
  }

  function activate(event,i) {
    choose(event.currentTarget.parentElement,i);
    // Collapse the taller cell menu after a pointer choice. Keep keyboard navigation open.
    if (views.length>4 && event.detail>0 && control.current) {
      control.current.open=false;
      control.current.querySelector('summary')?.focus({preventScroll:true});
    }
  }

  function handleKey(event) {
    const panel = event.currentTarget;
    if (!panel.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.open = false;
      panel.querySelector('summary').focus();
      return;
    }
    if (event.target.getAttribute('role') !== 'radio') return;
    const group = event.target.parentElement;
    const i = Array.from(group.children).indexOf(event.target);
    const vertical = views.length >= 4 && views.length % 2 === 0 ? 2 : 1;
    const next = {ArrowLeft:i-1, ArrowUp:i-vertical, ArrowRight:i+1, ArrowDown:i+vertical,
      Home:0, End:views.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(group, (next + views.length) % views.length);
  }

  // Native clicks handle taps, keyboard activation and assistive technology.
  // Capture only after a drag begins. Commit once, without fetching intermediate GLBs.
  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = {id:event.pointerId, x:event.clientX, y:event.clientY};
  }
  function move(event) {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    const group = event.currentTarget;
    if (drag.index == null) {
      if (Math.hypot(event.clientX-drag.x, event.clientY-drag.y) < 5) return;
      group.setPointerCapture(event.pointerId);
    }
    const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('[role="radio"]');
    const i = Array.from(group.children).indexOf(target);
    if (i >= 0) {
      drag.index = i;
      setPreview(i);
    }
  }
  function finish(event) {
    const drag = gesture.current;
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return;
    if (drag?.id !== event.pointerId) return;
    gesture.current = null;
    setPreview(null);
    if (event.type === 'pointerup' && drag.index != null) choose(event.currentTarget, drag.index);
  }

  return <details ref={control} name="studio-display" onKeyDown={handleKey}
    className={styles.lightingControl+' '+styles.representationControl}
    onBlur={event=>{
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open=false;
    }}>
    <summary className={styles.lightingButton}>
      Representation<span className={styles.srOnly}>{', '+current.label}</span>
    </summary>
    <div data-atomic={atomic||undefined} className={styles.lightingPanel+' '+styles.representationPanel}>
      <div role="radiogroup" aria-label={groupLabel??(atomic?"Atomic representation":"Molecular representation")} aria-busy={selected.id !== current.id}
        onPointerDown={start} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={finish} onLostPointerCapture={finish}
        className={styles.lightingModes+' '+styles.molecularModes}
        style={{'--view-rows':Math.ceil(views.length/2),'--view-x':index%2,'--view-y':Math.floor(index/2)}}>
        {views.map((view, i) => <button key={view.id} type="button" role="radio"
          aria-checked={selected.id === view.id} tabIndex={selected.id === view.id ? 0 : -1}
          onClick={event=>activate(event,i)}>{view.label}</button>)}
      </div>
      {selected.id !== current.id && <span className={styles.pendingView}>Loading {selected.label}… Showing {current.label}.</span>}
    </div>
  </details>;
}
