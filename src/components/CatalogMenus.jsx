'use client';

import {useEffect, useId, useRef} from 'react';
import './catalog-menus.css';

export const catalogSortOptions = [
  ['newest', 'Newest → Oldest'],
  ['oldest', 'Oldest → Newest'],
  ['title', 'Alphabetical (A–Z)'],
  ['title-desc', 'Alphabetical (Z–A)'],
];

export function useCatalogMenuDismiss() {
  const menus = useRef(null);

  useEffect(() => {
    function dismiss(event) {
      if (event.type === 'keydown' && (event.key !== 'Escape' || event.isComposing)) return;
      const openMenu = menus.current?.querySelector('details[open]');
      if (!openMenu || (event.type === 'pointerdown' && openMenu.contains(event.target))) return;
      openMenu.open = false;
      if (event.type === 'keydown' && openMenu.contains(event.target)) {
        event.preventDefault();
        openMenu.querySelector('summary')?.focus();
      }
    }

    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, []);
  return menus;
}

export default function CatalogMenus({
  filterLabel, allLabel, filterOptions, filter, onFilter,
  filterPanel, filterActive = filter !== allLabel,
  sort, onSort, sortOptions = catalogSortOptions,
}) {
  const id = useId();
  const menus = useCatalogMenuDismiss();

  return (
    <div className="catalog-menu-actions" ref={menus}>
      <details className="catalog-menu" name={id}>
        <summary>Filter <span aria-hidden="true">☷</span>
          {filterActive && <span className="catalog-filter-dot" aria-hidden="true" />}
        </summary>
        {filterPanel ?? <fieldset className="catalog-popover"><legend>{filterLabel}</legend>
          {[allLabel, ...filterOptions].map(option => (
            <label key={option}>
              <input type="radio" name={id + '-filter'} checked={filter === option} onChange={() => onFilter(option)} />
              {option}
            </label>
          ))}
        </fieldset>}
      </details>
      {onSort && <details className="catalog-menu" name={id}>
        <summary>Sort <span className="catalog-menu-chevron" aria-hidden="true">⌄</span></summary>
        <fieldset className="catalog-popover"><legend className="sr-only">Sort order</legend>
          {sortOptions.map(([value, label]) => (
            <label key={value}>
              <input type="radio" name={id + '-sort'} checked={sort === value} onChange={event => {
                onSort(value);
                const menu = event.currentTarget.closest('details');
                menu.open = false;
                menu.querySelector('summary')?.focus();
              }} />
              {label}
            </label>
          ))}
        </fieldset>
      </details>}
    </div>
  );
}
