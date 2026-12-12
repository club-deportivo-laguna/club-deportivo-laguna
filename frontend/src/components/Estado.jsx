// FE-03 · Los tres estados de una vista que carga datos: cargando, error y vacío.
// Uso:
//   <Estado tipo="cargando" />
//   <Estado tipo="error" mensaje={error} onReintentar={recargar} />
//   <Estado tipo="vacio" titulo="..." mensaje="...">{botones}</Estado>
export default function Estado({ tipo, titulo, mensaje, onReintentar, children }) {
  if (tipo === 'cargando') {
    return (
      <div className="grid-tarjetas" role="status" aria-label="Cargando">
        {[1, 2, 3].map((n) => (
          <div key={n} className="tarjeta esqueleto">
            <div className="esqueleto-fila">
              <span className="esqueleto-circulo" />
              <span className="esqueleto-barra corta" />
            </div>
            <span className="esqueleto-barra alta" />
            <span className="esqueleto-barra media" />
          </div>
        ))}
        <p className="sr-only">Cargando…</p>
      </div>
    );
  }

  if (tipo === 'error') {
    return (
      <div className="estado estado-error" role="alert">
        <p className="titulo-display">
          {titulo ?? (
            <>
              Se cayó <span className="acento">la señal</span>
            </>
          )}
        </p>
        <p>{mensaje || 'Algo salió mal. Inténtalo otra vez.'}</p>
        {onReintentar && (
          <button type="button" className="btn btn-naranja" onClick={onReintentar}>
            Reintentar
          </button>
        )}
      </div>
    );
  }

  // vacío
  return (
    <div className="estado estado-vacio">
      <span className="estado-icono" aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4M8 11h6" />
        </svg>
      </span>
      <p className="titulo-display azul">{titulo || 'Aún no hay equipos aquí'}</p>
      {mensaje && <p>{mensaje}</p>}
      {children && <div className="acciones">{children}</div>}
    </div>
  );
}
