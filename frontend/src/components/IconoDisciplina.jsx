// Ícono ilustrado de cada disciplina (identidad DeporLaguna, opción C).
// Los dibujos viven en public/iconos/<disciplina>.svg.
const DISCIPLINAS = ['futbol', 'futbol_rapido', 'basquetbol', 'voleibol', 'beisbol', 'softbol'];

export default function IconoDisciplina({ disciplina, tamano = 32, className = '' }) {
  const archivo = DISCIPLINAS.includes(disciplina) ? disciplina : 'futbol';
  return (
    <img
      className={`icono-ilustrado ${className}`}
      src={`/iconos/${archivo}.svg`}
      alt=""
      width={tamano}
      height={tamano}
      aria-hidden="true"
    />
  );
}
