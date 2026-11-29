import { useState } from 'react';

const QUICK = [5, 10, 20, 40];

function Setup({ subject, chapter, total, initialCount, onStart, onCancel }) {
  const [value, setValue] = useState(String(Math.min(initialCount || total, total)));
  const count = Number(value);
  const valid = Number.isInteger(count) && count >= 1 && count <= total;
  const put = (next) => setValue(String(Math.max(1, Math.min(total, next))));

  return (
    <div className="narrow narrow--small">
      <form
        className="panel panel--centered"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onStart(count);
        }}
        noValidate
      >
        <div className="stack stack--tight">
          <span className="muted small">{subject} · {chapter} · domande disponibili: {total}</span>
          <h1>A quante domande vuoi rispondere?</h1>
        </div>
        <div className="stepper">
          <button type="button" className="icon-button" aria-label="Una domanda in meno" onClick={() => put((Math.floor(count) || 1) - 1)}>−</button>
          {/* Campo di testo: la tastiera resta numerica e non compaiono le frecce del browser. */}
          <input
            type="text"
            inputMode="numeric"
            className="stepper__input"
            aria-label="Numero di domande"
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/[^0-9]/g, ''))}
          />
          <button type="button" className="icon-button" aria-label="Una domanda in più" onClick={() => put((Math.floor(count) || 0) + 1)}>+</button>
        </div>
        <div className="row row--center" role="group" aria-label="Scelte rapide">
          {[...QUICK.filter((n) => n < total), total].map((n) => (
            <button key={n} type="button" className="chip" aria-pressed={count === n} onClick={() => put(n)}>
              {n === total ? `Tutte (${n})` : n}
            </button>
          ))}
        </div>
        <p className="message" aria-live="polite">{valid ? '' : `Scegli un numero da 1 a ${total}.`}</p>
        <p className="muted small">Le domande vengono scelte a caso.</p>
        <div className="row row--center">
          <button type="button" className="button button--outline" onClick={onCancel}>Annulla</button>
          <button type="submit" className="button" disabled={!valid}>Inizia il quiz</button>
        </div>
      </form>
    </div>
  );
}

export default Setup;
