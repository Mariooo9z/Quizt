import { useEffect, useState } from 'react';

// Stessa soglia usata in App.css.
const QUERY = '(max-width: 600px)';

function useMobile() {
  const [mobile, setMobile] = useState(() => Boolean(window.matchMedia?.(QUERY).matches));

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const list = window.matchMedia(QUERY);
    const update = () => setMobile(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);

  return mobile;
}

export default useMobile;
