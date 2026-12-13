// Ventana de confirmación propia (en lugar de window.confirm) para acciones que no se deshacen.
// Esc o "Cancelar" la cierran; el foco empieza en "Cancelar" para no borrar por accidente.
import { useEffect, useRef } from 'react';

export default function DialogoConfirmar({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  ocupado = false,
  error,
  onConfirmar,
  onCancelar,
}) {
  const botonCancelar = useRef(null);

  useEffect(() => {
    botonCancelar.current?.focus();
    const alTeclear = (e) => {
      if (e.key === 'Escape' && !ocupado) onCancelar();
    };
    document.addEventListener('keydown', alTeclear);
    return () => document.removeEventListener('keydown', alTeclear);
  }, [ocupado, onCancelar]);

  return (
    <div className="fondo-dialogo" onClick={() => !ocupado && onCancelar()}>
      <div
        className="dialogo"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialogo-titulo"
        aria-describedby="dialogo-mensaje"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="dialogo-titulo" className="dialogo-titulo">
          {titulo}
        </h2>
        <p id="dialogo-mensaje">{mensaje}</p>
        {error && (
          <div className="alerta-error" role="alert">
            {error}
          </div>
        )}
        <div className="botones-form">
          <button type="button" ref={botonCancelar} className="btn btn-contorno" onClick={onCancelar} disabled={ocupado}>
            Cancelar
          </button>
          <button type="button" className="btn btn-peligro" onClick={onConfirmar} disabled={ocupado}>
            {ocupado ? 'Eliminando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
