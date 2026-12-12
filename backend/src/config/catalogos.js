/**
 * Catálogos de valores permitidos para el modelo Equipo y selects del frontend.
 * Fuente de verdad: docs/API.md §2.
 */
export const CATALOGOS = {
  disciplinas: [
    { value: 'futbol', label: 'Fútbol' },
    { value: 'futbol_rapido', label: 'Fútbol rápido' },
    { value: 'basquetbol', label: 'Básquetbol' },
    { value: 'voleibol', label: 'Voleibol' },
    { value: 'beisbol', label: 'Béisbol' },
    { value: 'softbol', label: 'Softbol' },
  ],
  municipios: [
    { value: 'torreon', label: 'Torreón' },
    { value: 'gomez_palacio', label: 'Gómez Palacio' },
    { value: 'lerdo', label: 'Lerdo' },
    { value: 'matamoros', label: 'Matamoros' },
    { value: 'san_pedro', label: 'San Pedro' },
    { value: 'francisco_i_madero', label: 'Francisco I. Madero' },
    { value: 'viesca', label: 'Viesca' },
  ],
  categorias: [
    { value: 'infantil', label: 'Infantil' },
    { value: 'juvenil', label: 'Juvenil' },
    { value: 'libre', label: 'Libre' },
    { value: 'veteranos', label: 'Veteranos' },
  ],
  ramas: [
    { value: 'varonil', label: 'Varonil' },
    { value: 'femenil', label: 'Femenil' },
    { value: 'mixto', label: 'Mixto' },
  ],
};

export const DISCIPLINAS = CATALOGOS.disciplinas.map((item) => item.value);
export const MUNICIPIOS = CATALOGOS.municipios.map((item) => item.value);
export const CATEGORIAS = CATALOGOS.categorias.map((item) => item.value);
export const RAMAS = CATALOGOS.ramas.map((item) => item.value);
