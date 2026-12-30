import { useEffect, useEffectEvent } from 'react';
import { useSearchParams } from 'react-router-dom';

// Opens a page's "add" form when it is reached through a ?new=1 link.
export default function useNewEntry(open) {
  const [params, setParams] = useSearchParams();
  const requested = params.has('new');
  const onRequest = useEffectEvent(() => {
    open();
    setParams({}, { replace: true });
  });

  useEffect(() => {
    if (requested) onRequest();
  }, [requested]);
}
