import { useState } from 'react';
import ConfirmRemove from './ConfirmRemove';
import { correctList, exportFileName, questionProblem } from '../lib/questions';

function QuestionItem({ number, item, mobile, onEdit, onRemove }) {
  const [confirming, setConfirming] = useState(false);
  const [open, setOpen] = useState(false);
  const problem = questionProblem(item);
  const options = Array.isArray(item?.options) ? item.options : [];
  const title = String(item?.question || 'Domanda senza testo');
  // Su telefono la domanda è chiusa finché non la si tocca.
  const expanded = !mobile || open;

  const actions = confirming ? (
    <div className="row">
      <span className="small">Eliminare la domanda?</span>
      <button type="button" className="button button--dark button--small" onClick={onRemove}>Sì, elimina</button>
      <button type="button" className="link" onClick={() => setConfirming(false)}>Annulla</button>
    </div>
  ) : (
    <div className="row row--end">
      <button type="button" className="utility-button" onClick={onEdit}>Modifica</button>
      <button type="button" className="link link--muted" onClick={() => setConfirming(true)}>Elimina</button>
    </div>
  );

  return (
    <article className="card question">
      {mobile ? (
        <button type="button" className="question__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="muted small">{number}</span>
          <span className="question__text">{title}</span>
          {problem && <span className="badge badge--outline">Da correggere</span>}
          <span aria-hidden="true">{open ? '▴' : '▾'}</span>
        </button>
      ) : (
        <div className="row row--between">
          <div className="grow question-title">
            <span className="muted small">{number}</span>
            <h3>{title}</h3>
          </div>
          {actions}
        </div>
      )}
      {expanded && (
        <>
          <ul className="options" aria-label="Risposte">
            {options.map((option, i) => {
              const right = correctList(item).includes(option);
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
          {mobile && actions}
        </>
      )}
    </article>
  );
}

function Questions({ chapters, selected, mobile, onSelect, onAdd, onEdit, onRemove, onRemoveChapter, onExport, onDiscard }) {
  const [confirmingDiscard, setConfirmingDiscard] = useState('');
  const [confirmingChapter, setConfirmingChapter] = useState('');
  const current = chapters.find((item) => item.id === selected) || chapters[0];
  const subjects = [...new Set(chapters.map((item) => item.subject))];
  const status = current?.status;

  return (
    <>
      <div className="page-title">
        <h1>Le tue domande</h1>
        {!mobile && <p>Scegli materia e capitolo per controllare, modificare o cancellare le domande.</p>}
      </div>
      {!current ? (
        <div className="empty">Non hai ancora capitoli. Creane uno dalla sezione Materie.</div>
      ) : (
        <>
          <div className="selectors">
            <label>
              Materia
              <select
                value={current.subject}
                onChange={(event) => onSelect(chapters.find((item) => item.subject === event.target.value).id)}
              >
                {subjects.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label>
              Capitolo
              <select value={current.id} onChange={(event) => onSelect(event.target.value)}>
                {chapters
                  .filter((item) => item.subject === current.subject)
                  .map((item) => <option key={item.id} value={item.id}>{item.chapter}</option>)}
              </select>
            </label>
          </div>
          <div className="row row--between">
            <h2 className="subtitle">Domande: {current.questions.length}</h2>
            <div className="row">
              <button type="button" className="button button--small" onClick={() => onExport(current.id)}>Esporta</button>
              <button type="button" className="button button--outline button--small" onClick={() => onAdd(current.id)}>Nuova domanda</button>
            </div>
          </div>
          {(status === 'local' || status === 'new') && (
            <div className="banner" role="status">
              Le modifiche sono salvate solo in questo browser. Premi “Esporta” e carica
              {' '}<code>src/data/{current.subject}/{exportFileName(current.chapter)}</code> nel repository.
            </div>
          )}
          {status === 'conflict' && (
            <div className="banner row row--between" role="status">
              <span className="grow">Il file nel repository è diverso dalla tua versione. Stai vedendo la tua.</span>
              {confirmingDiscard === current.id ? (
                <div className="row">
                  <span className="small">Perderai le tue modifiche a questo capitolo.</span>
                  <button
                    type="button"
                    className="button button--dark button--small"
                    onClick={() => { setConfirmingDiscard(''); onDiscard(current.id); }}
                  >
                    Sì, sostituisci
                  </button>
                  <button type="button" className="link" onClick={() => setConfirmingDiscard('')}>Annulla</button>
                </div>
              ) : (
                <button type="button" className="button button--outline button--small" onClick={() => setConfirmingDiscard(current.id)}>
                  Usa la versione del repository
                </button>
              )}
            </div>
          )}
          {current.questions.length === 0 && <div className="empty">Nessuna domanda in questo capitolo.</div>}
          <div className="list">
            {current.questions.map((item, i) => (
              <QuestionItem
                // La chiave cambia con il contenuto, così una conferma aperta non passa a un'altra domanda.
                key={`${current.id}-${i}-${current.questions.length}-${item?.question}`}
                number={i + 1}
                item={item}
                mobile={mobile}
                onEdit={() => onEdit(current.id, i)}
                onRemove={() => onRemove(current.id, i)}
              />
            ))}
          </div>
          {/* Su computer il capitolo si elimina dalla sua scheda. */}
          {mobile && (confirmingChapter === current.id ? (
            <ConfirmRemove
              status={current.status}
              onRemove={() => { setConfirmingChapter(''); onRemoveChapter(current.id); }}
              onCancel={() => setConfirmingChapter('')}
            />
          ) : (
            <button type="button" className="link link--muted" onClick={() => setConfirmingChapter(current.id)}>
              Elimina capitolo
            </button>
          ))}
        </>
      )}
    </>
  );
}

export default Questions;
