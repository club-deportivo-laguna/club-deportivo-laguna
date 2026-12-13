import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// FE-12 · Al cambiar de página se regresa al inicio (los filtros del listado no cuentan).
export default function ScrollArriba() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
