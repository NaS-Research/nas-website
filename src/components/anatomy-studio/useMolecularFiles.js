import {useEffect, useState} from 'react';
import {createOrganLoader} from '@/lib/anatomy-studio/loader.mjs';
import {parseModel, disposeModel} from '@/lib/anatomy-studio/model-scene.mjs';
import {molecularFileViews} from '@/lib/anatomy-studio/molecular-views.mjs';

// Keep Ribbon available if a separate representation fails. Dispose all companion
// loaders together when the admitted model changes or the graphics context is lost.
export default function useMolecularFiles(asset, ribbon) {
  const files = asset.viewProfile?.molecularFiles;
  const [state, setState] = useState(null);
  useEffect(() => {
    const views = molecularFileViews(asset);
    if (!views || !ribbon) return;
    const loaders = new Map();
    const cache = new Map([['ribbon', ribbon]]);
    let current = 'ribbon';
    function select(id) {
      if (!views.some(view => view.id === id)) return;
      current = id;
      const model = cache.get(id);
      if (model) {
        setState({ribbon, select, views, model, id, requested:id, message:''});
        return;
      }
      setState(previous => ({...previous, requested:id, message:'Loading view…'}));
      if (loaders.has(id)) return;
      const loader = createOrganLoader({
        parse:parseModel, dispose:disposeModel,
        notify(result) {
          if (result.status === 'loading') return;
          if (result.status === 'ready') {
            cache.set(id, result.model);
            if (current === id) setState({ribbon, select, views, model:result.model, id, requested:id, message:''});
          } else {
            loaders.delete(id);
            if (current === id) setState(previous => ({
              ...previous, requested:previous.id, message:'View unavailable. Try again.',
            }));
          }
        },
      });
      loaders.set(id, loader);
      loader.load({...asset, ...files[id]});
    }
    select('ribbon');
    return () => {
      current = null;
      for (const loader of loaders.values()) loader.dispose();
      setState(null);
    };
  }, [asset, files, ribbon]);
  if (!files || !ribbon || state?.ribbon !== ribbon) return null;
  return state;
}
