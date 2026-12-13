// Panel azul de Login y Registro (boceto A2).
// Sin foto hasta tener permiso de la liga; el sol sobre el río es solo decoración.
export default function PanelAuth({ titulo, acento, puntos, texto }) {
  return (
    <section className="panel-auth">
      <svg className="panel-auth-sol" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="92" r="46" />
        <path d="M10 150 C 50 130, 80 170, 120 150 S 180 130, 200 145" />
        <path d="M0 172 C 45 152, 85 192, 125 172 S 185 152, 200 166" />
      </svg>
      <div className="panel-auth-encabezado">
        <h1 className="titulo-display">
          {titulo}
          <br />
          <span className="acento">{acento}</span>
        </h1>
        {texto && <p className="panel-auth-texto">{texto}</p>}
      </div>
      {puntos && (
        <ul className="panel-auth-puntos">
          {puntos.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
