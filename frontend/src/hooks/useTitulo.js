import { useEffect } from 'react';
import { NOMBRE_APP } from '../config.js';

// FE-12 · Título de la pestaña por página: "Leonas de la Moderna · DeporLaguna"
export default function useTitulo(texto) {
  useEffect(() => {
    document.title = texto ? `${texto} · ${NOMBRE_APP}` : NOMBRE_APP;
  }, [texto]);
}
