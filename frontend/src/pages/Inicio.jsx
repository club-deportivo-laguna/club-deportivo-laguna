// FE-11 · Página de inicio (boceto A2): portada con buscador, deportes, categorías,
// equipos que buscan jugadores y llamada a registrar equipo.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getEquipos } from '../services/api.js';
import useCatalogos from '../hooks/useCatalogos.js';
import useTitulo from '../hooks/useTitulo.js';
import { useAuth } from '../context/AuthContext.jsx';
import EquipoCard from '../components/EquipoCard.jsx';
import Estado from '../components/Estado.jsx';
import IconoDisciplina from '../components/IconoDisciplina.jsx';

// Fotos de la demo (con permiso de los equipos), en public/fotos
const FOTO_DISCIPLINA = {
  futbol: '/fotos/futbol.webp',
  futbol_rapido: '/fotos/futbol-rapido.webp',
  basquetbol: '/fotos/basquetbol.webp',
  voleibol: '/fotos/voleibol.webp',
  beisbol: '/fotos/beisbol.webp',
  softbol: '/fotos/softbol.webp',
};
const FOTO_CATEGORIA = {
  infantil: '/fotos/cat-infantil.webp',
  juvenil: '/fotos/cat-juvenil.webp',
  libre: '/fotos/cat-libre.webp',
  veteranos: '/fotos/cat-veteranos.webp',
};

const PERFILES = [
  {
    titulo: 'Jugador',
    texto: 'Encuentra un equipo que busque gente cerca de tu casa.',
    enlace: '/equipos?buscaJugadores=true',
    boton: 'Ver quién busca jugadores',
  },
  {
    titulo: 'Capitán o entrenador',
    texto: 'Registra tu equipo gratis y recibe jugadores nuevos.',
    enlace: '/equipos/nuevo',
    boton: 'Registrar mi equipo',
  },
  {
    titulo: 'Aficionado',
    texto: 'Conoce los equipos de tu colonia y dónde juegan.',
    enlace: '/equipos',
    boton: 'Explorar equipos',
  },
];

export default function Inicio() {
  useTitulo('');
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { disciplinas, municipios, categorias } = useCatalogos();

  // Buscador rápido de la portada
  const [busqueda, setBusqueda] = useState({ disciplina: '', municipio: '' });

  // Total del catálogo y equipos que buscan jugadores
  const [total, setTotal] = useState(null);
  const [buscan, setBuscan] = useState({ cargando: true, error: null, equipos: [] });

  const cargarBuscan = () => {
    setBuscan({ cargando: true, error: null, equipos: [] });
    getEquipos({ buscaJugadores: 'true' })
      .then(({ data }) => setBuscan({ cargando: false, error: null, equipos: data.slice(0, 3) }))
      .catch((err) => setBuscan({ cargando: false, error: err, equipos: [] }));
  };

  useEffect(() => {
    getEquipos()
      .then(({ total: t, data }) => setTotal(t ?? data.length))
      .catch(() => setTotal(null));
    cargarBuscan();
  }, []);

  const buscar = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (busqueda.disciplina) params.set('disciplina', busqueda.disciplina);
    if (busqueda.municipio) params.set('municipio', busqueda.municipio);
    navigate(`/equipos${params.toString() ? `?${params}` : ''}`);
  };

  return (
    <>
      {/* Portada */}
      <section className="portada">
        <div className="contenedor portada-interior">
          <div className="portada-texto">
            <h1 className="titulo-display">
              Encuentra tu equipo <span className="acento">en la Laguna</span>
            </h1>
            <p className="portada-bajada">
              Fútbol, básquet, voleibol, béisbol y softbol en Torreón, Gómez Palacio, Lerdo y toda la región: busca
              equipos por deporte y municipio, con su cancha y su contacto.
            </p>

            <form className="buscador-portada" onSubmit={buscar} aria-label="Buscar equipos">
              <label>
                <span>Deporte</span>
                <select
                  value={busqueda.disciplina}
                  onChange={(e) => setBusqueda((b) => ({ ...b, disciplina: e.target.value }))}
                >
                  <option value="">Todos</option>
                  {disciplinas.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Municipio</span>
                <select
                  value={busqueda.municipio}
                  onChange={(e) => setBusqueda((b) => ({ ...b, municipio: e.target.value }))}
                >
                  <option value="">Todos</option>
                  {municipios.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="btn btn-naranja">
                Buscar equipos
              </button>
            </form>

            <p className="portada-numeros">
              <strong>{total ?? '—'}</strong> equipos registrados · <strong>{disciplinas.length || 6}</strong>{' '}
              disciplinas · <strong>{municipios.length || 7}</strong> municipios
            </p>
          </div>
          <figure className="portada-foto">
            <img src="/fotos/hero-basquet.webp" alt="Partido de básquetbol femenil" />
          </figure>
        </div>
      </section>

      {/* Deportes */}
      <section className="contenedor seccion">
        <h2 className="titulo-seccion">
          Explora por <span className="acento">deporte</span>
        </h2>
        <div className="grid-deportes">
          {disciplinas.map((d) => (
            <Link key={d.value} to={`/equipos?disciplina=${d.value}`} className="tarjeta-deporte">
              <img className="tarjeta-deporte-foto" src={FOTO_DISCIPLINA[d.value]} alt="" loading="lazy" />
              <span className="tarjeta-deporte-pie">
                <IconoDisciplina disciplina={d.value} tamano={40} />
                {d.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Perfiles */}
      <section className="franja-arena">
        <div className="contenedor seccion">
          <h2 className="titulo-seccion">
            ¿Quién <span className="acento">eres?</span>
          </h2>
          <div className="grid-perfiles">
            {PERFILES.map((p) => (
              <article key={p.titulo} className="tarjeta tarjeta-perfil">
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
                <Link to={p.enlace} className="enlace-flecha">
                  {p.boton} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Categorías */}
      <section className="contenedor seccion">
        <h2 className="titulo-seccion">
          Para todas las <span className="acento">edades</span>
        </h2>
        <div className="grid-categorias">
          {categorias.map((c) => (
            <Link
              key={c.value}
              to={`/equipos?categoria=${c.value}`}
              className="tarjeta-categoria"
              style={{ backgroundImage: `url(${FOTO_CATEGORIA[c.value]})` }}
            >
              <span>{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Equipos que buscan jugadores */}
      <section className="contenedor seccion">
        <div className="encabezado-seccion">
          <h2 className="titulo-seccion">
            Buscan <span className="acento">jugadores</span>
          </h2>
          <Link to="/equipos?buscaJugadores=true" className="enlace-flecha">
            Ver todos →
          </Link>
        </div>
        {buscan.cargando && <Estado tipo="cargando" />}
        {buscan.error && <Estado tipo="error" mensaje={buscan.error.message} onReintentar={cargarBuscan} />}
        {!buscan.cargando && !buscan.error && buscan.equipos.length === 0 && (
          <Estado tipo="vacio" titulo="Ningún equipo busca jugadores ahorita" mensaje="Vuelve pronto o explora todos los equipos.">
            <Link to="/equipos" className="btn btn-naranja">
              Ver equipos
            </Link>
          </Estado>
        )}
        {buscan.equipos.length > 0 && (
          <div className="grid-tarjetas">
            {buscan.equipos.map((e) => (
              <EquipoCard key={e._id} equipo={e} />
            ))}
          </div>
        )}
      </section>

      {/* Llamada final */}
      <section className="contenedor seccion">
        <div className="cta-equipo">
          <div className="cta-equipo-texto">
            <h2 className="titulo-display">
              ¿Tienes <span className="acento">equipo?</span>
            </h2>
            <p>Regístralo gratis y que los jugadores de la Laguna te encuentren.</p>
            <Link to={usuario ? '/equipos/nuevo' : '/registro'} className="btn btn-naranja">
              {usuario ? 'Registrar mi equipo' : 'Crear mi cuenta'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
