// Página provisional mientras se programa la tarea indicada.
export default function Pendiente({ titulo, acento, tarea }) {
  return (
    <>
      <section className="franja">
        <div className="contenedor">
          <h1 className="titulo-display">
            {titulo} {acento && <span className="acento">{acento}</span>}
          </h1>
        </div>
      </section>
      <section className="contenedor seccion">
        <p className="texto-secundario">Esta página se programa en {tarea}.</p>
      </section>
    </>
  );
}
