// Versi HP dipilih dari lebar layar (bukan jenis perangkat). Samakan angkanya dengan user/styles/mobile.css.
import { useSyncExternalStore } from 'react';

const query = window.matchMedia('(max-width: 600px)');
const subscribe = onChange => {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export const useIsMobile = () => useSyncExternalStore(subscribe, () => query.matches);
