import './catalog-layout-switcher.css';

const layouts = [
  {id: 'grid', label: 'Cards', path: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'},
  {id: 'compact', label: 'Compact', path: 'M3 5h18 M3 12h18 M3 19h18'},
  {id: 'preview', label: 'Preview', path: 'M3 3h18v18H3z M3 14h18 M7 18h10'},
];

export const catalogPageSizes = {grid: 6, compact: 7, preview: 3};

export default function CatalogLayoutSwitcher({label, view, onChange}) {
  return (
    <div className="catalog-layout-switcher" role="group" aria-label={label}>
      {layouts.map(option => (
        <button key={option.id} type="button" title={option.label}
          aria-label={option.label} aria-pressed={view === option.id}
          onClick={() => onChange(option.id)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
            stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d={option.path} />
          </svg>
        </button>
      ))}
    </div>
  );
}
