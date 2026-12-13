import useTitulo from '../hooks/useTitulo.js';
import { useNavigate } from 'react-router-dom';
import { crearEquipo } from '../services/api.js';
import EquipoForm from '../components/EquipoForm.jsx';

// FE-06 · Alta de equipo: formulario controlado + validación en cliente + POST.
// Al crear, redirige al detalle del equipo nuevo.
export default function Alta() {
  useTitulo('Registra tu equipo');
  const navigate = useNavigate();

  const guardar = async (datos) => {
    const nuevo = await crearEquipo(datos);
    navigate(`/equipos/${nuevo._id}`, { state: { mensaje: '¡Listo! Tu equipo ya aparece en el catálogo.' } });
  };

  return (
    <>
      <section className="franja">
        <div className="contenedor">
          <h1 className="titulo-display">
            Registra <span className="acento">tu equipo</span>
          </h1>
          <p className="franja-subtitulo">Gratis. Los campos con * son obligatorios.</p>
        </div>
      </section>
      <section className="contenedor seccion">
        <EquipoForm textoBoton="Registrar equipo" onSubmit={guardar} onCancelar={() => navigate('/equipos')} />
      </section>
    </>
  );
}
