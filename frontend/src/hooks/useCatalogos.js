import { useEffect, useState } from 'react';
import { getCatalogos } from '../services/api.js';

const VACIOS = { disciplinas: [], municipios: [], categorias: [], ramas: [] };

// Se piden una sola vez y se comparten entre todas las páginas.
let promesaCatalogos = null;

// Devuelve los catálogos y una función para pasar de clave a etiqueta:
//   etiqueta('municipios', 'gomez_palacio') -> 'Gómez Palacio'
export default function useCatalogos() {
  const [catalogos, setCatalogos] = useState(VACIOS);

  useEffect(() => {
    let activo = true;
    if (!promesaCatalogos) {
      promesaCatalogos = getCatalogos().catch((error) => {
        promesaCatalogos = null; // para reintentar la próxima vez
        throw error;
      });
    }
    promesaCatalogos
      .then((datos) => activo && setCatalogos({ ...VACIOS, ...datos }))
      .catch(() => activo && setCatalogos(VACIOS));
    return () => {
      activo = false;
    };
  }, []);

  const etiqueta = (tipo, valor) =>
    catalogos[tipo]?.find((opcion) => opcion.value === valor)?.label ?? valor;

  return { ...catalogos, etiqueta };
}
