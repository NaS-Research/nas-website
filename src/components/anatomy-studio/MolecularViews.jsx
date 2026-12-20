import {useId} from 'react';
import styles from './studio.module.css';

export default function MolecularViews({control, views, selected, onChange}) {
  const name = useId();
  const index = views.findIndex(view => view.id === selected.id);

  function dismiss(event) {
    const panel = event.currentTarget;
    if (event.key !== 'Escape' || !panel.open) return;
    event.preventDefault();
    panel.open = false;
    panel.querySelector('summary')?.focus();
  }

  return <details ref={control} name="studio-display" onKeyDown={dismiss}
    className={styles.lightingControl+' '+styles.representationControl}
    onBlur={event=>{
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open=false;
    }}>
    <summary className={styles.lightingButton}>
      Representation<span className={styles.srOnly}>{', '+selected.label}</span>
    </summary>
    <div className={styles.lightingPanel+' '+styles.representationPanel}>
      <div role="radiogroup" aria-label="Molecular representation"
        className={styles.lightingModes+' '+styles.molecularModes}
        style={{'--view-index':index, '--view-col':index%2, '--view-row':Math.floor(index/2)}}>
        {views.map(view => <label key={view.id}>
          <input type="radio" name={name} value={view.id}
            checked={selected.id === view.id} onChange={() => onChange(view.id)}/>
          <span>{view.label}</span>
        </label>)}
      </div>
    </div>
  </details>;
}
