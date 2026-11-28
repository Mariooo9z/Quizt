import { useState } from 'react';
import { exportFileName, questionProblem } from '../lib/questions';

function QuestionItem({ number, item, onEdit, onRemove }) {
  const [confirming, setConfirming] = useState(false);
  const problem = questionProblem(item);
  const options = Array.isArray(item?.options) ? item.options : [];

  return (
    <article className="card stack">
      <div className="row row--between">
        <div className="grow question-title">
          <span className="muted small">{number}</span>
          <h3>{String(item?.question || 'Domanda senza testo')}</h3>
        </div>
        {confirming ? (
          <div className="row">
            <span className="small">Eliminare la domanda?</span>
            <button type="button" className="button button--dark button--small" onClick={onRemove}>Sì, elimina</button>
            <button type="button" className="link" onClick={() => setConfirming(false)}>Annulla</button>
          </div>
        ) : (
          <div className="row">
            <button type="button" className="utility-button" onClick={onEdit}>Modifica</button>
            <button type="button" className="link link--muted" onClick={() => setConfirming(true)}>Elimina</button>
          </div>
        )}
      </div>
      <ul className="options" aria-label="Risposte">
        {options.map((option, i) => {
          const right = option === item.correctAnswer;
          return (
            <li key={`${i}-${option}`} className={`pill ${right ? 'pill--right' : ''}`}>
              {String(option)}{right && ' · corretta'}
            </li>
          );
        })}
      </ul>
      {problem && (
        <p className="warning">
          {problem} Non compare nei quiz finché non la correggi.
        </p>
      )}
    </article>
  );
}

function Questions({ subjects, selected, onSelect, onAdd, onEdit, onRemove, onExport, onDiscard }) {
  const [confirmingDiscard, setConfirmingDiscard] = useState('');
  const subject = subjects.find((item) => item.name === selected) || subjects[0];

  return (
    <>
      <div className="page-title">
        <h1>Le tue domande</h1>
        <p>Scegli una materia per controllare, modificare o cancellare le domande.</p>
      </div>
      {!subject ? (
        <div className="empty">Non hai ancora domande. Usa “Aggiungi domande” per iniziare.</div>
      ) : (
        <>
          <div className="row" role="group" aria-label="Materia">
            {subjects.map((item) => (
              <button
                key={item.name}
                type="button"
                className="chip"
                aria-pressed={item.name === subject.name}
                onClick={() => onSelect(item.name)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="row row--between">
            <h2 className="subtitle">{subject.name} · domande: {subject.questions.length}</h2>
            <div className="row">
              <button type="button" className="button button--small" onClick={() => onExport(subject.name)}>Esporta</button>
              <button type="button" className="button button--outline button--small" onClick={() => onAdd(subject.name)}>Nuova domanda</button>
            </div>
          </div>
          {(subject.status === 'local' || subject.status === 'new') && (
            <div className="banner" role="status">
              Le modifiche sono salvate solo in questo browser. Premi “Esporta” e carica
              {' '}<code>src/data/{exportFileName(subject.name)}</code> nel repository.
            </div>
          )}
          {subject.status === 'conflict' && (
            <div className="banner row row--between" role="status">
              <span className="grow">Il file nel repository è diverso dalla tua versione. Stai vedendo la tua.</span>
              {confirmingDiscard === subject.name ? (
                <div className="row">
                  <span className="small">Perderai le tue modifiche a questa materia.</span>
                  <button
                    type="button"
                    className="button button--dark button--small"
                    onClick={() => { setConfirmingDiscard(''); onDiscard(subject.name); }}
                  >
                    Sì, sostituisci
                  </button>
                  <button type="button" className="link" onClick={() => setConfirmingDiscard('')}>Annulla</button>
                </div>
              ) : (
                <button type="button" className="button button--outline button--small" onClick={() => setConfirmingDiscard(subject.name)}>
                  Usa la versione del repository
                </button>
              )}
            </div>
          )}
          {subject.questions.length === 0 && <div className="empty">Nessuna domanda in questa materia.</div>}
          <div className="list">
            {subject.questions.map((item, i) => (
              <QuestionItem
                // La chiave cambia con il contenuto, così una conferma aperta non passa a un'altra domanda.
                key={`${subject.name}-${i}-${subject.questions.length}-${item?.question}`}
                number={i + 1}
                item={item}
                onEdit={() => onEdit(subject.name, i)}
                onRemove={() => onRemove(subject.name, i)}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default Questions;
