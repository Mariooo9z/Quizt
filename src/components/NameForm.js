import { useState } from 'react';

// Modulo in linea per creare una materia o un capitolo.
// `onSubmit` restituisce il motivo del rifiuto, oppure null.
function NameForm({ title, label, placeholder, submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  return (
    <form
      className="name-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setMessage(onSubmit(name) || '');
      }}
      onKeyDown={(event) => { if (event.key === 'Escape') onCancel(); }}
    >
      {title && <span className="small">{title}</span>}
      <input
        type="text"
        aria-label={label}
        placeholder={placeholder}
        maxLength={80}
        // Il modulo si apre su richiesta: il cursore va subito nel campo.
        autoFocus
        value={name}
        onChange={(event) => { setName(event.target.value); setMessage(''); }}
      />
      <p className="name-form__message small" aria-live="polite">{message}</p>
      <div className="row row--end">
        <button type="button" className="link" onClick={onCancel}>Annulla</button>
        <button type="submit" className="button button--small">{submitLabel}</button>
      </div>
    </form>
  );
}

export default NameForm;
