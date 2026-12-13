// Campo de contraseña con botón Mostrar / Ocultar.
import { useId, useState } from 'react';

export default function CampoPassword({ etiqueta, name, value, onChange, error, ayuda, autoComplete }) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const idMensaje = `${id}-mensaje`;

  return (
    <div className={`campo ${error ? 'campo-error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      <div className="password-con-boton">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error || ayuda ? idMensaje : undefined}
        />
        <button
          type="button"
          className="boton-ver"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {error ? (
        <span className="mensaje-error" id={idMensaje}>
          {error}
        </span>
      ) : (
        ayuda && (
          <span className="ayuda" id={idMensaje}>
            {ayuda}
          </span>
        )
      )}
    </div>
  );
}
