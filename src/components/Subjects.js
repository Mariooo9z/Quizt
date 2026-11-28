import { useState } from 'react';
import { percent, validQuestions } from '../lib/questions';

const STATUS = {
  local: 'Modifiche da esportare',
  new: 'Solo su questo dispositivo',
  conflict: 'Diversa dal repository',
};

const shortDate = (iso) => new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });

function SubjectCard({ subject, tone, last, onStart, onAdd, onList, onRemove }) {
  const [confirming, setConfirming] = useState(false);
  const valid = validQuestions(subject.questions).length;
  const broken = subject.questions.length - valid;

  return (
    <article className={`feature feature--${tone}`} aria-label={subject.name}>
      <div className="feature__panel">
        <div className="stack stack--tight">
          <h2 className="feature__title">{subject.name}</h2>
          <span className="caption">
            Domande: {valid}
            {broken > 0 && ` · da correggere: ${broken}`}
          </span>
          {STATUS[subject.status] && <span className="badge">{STATUS[subject.status]}</span>}
        </div>
        <div className="feature__score">
          <span className="score">{last ? `${percent(last.correct, last.total)}%` : '—'}</span>
          <span className="muted small">{last ? `ultimo punteggio, ${shortDate(last.date)}` : 'nessun tentativo'}</span>
        </div>
        {valid > 0 ? (
          <button type="button" className="button" onClick={onStart}>Inizia il quiz</button>
        ) : (
          <button type="button" className="button button--outline" onClick={onAdd}>Aggiungi domande</button>
        )}
        {confirming ? (
          <div className="row">
            <span className="small row__full">
              Eliminare materia, domande e punteggi da questo browser?
              {subject.status !== 'new' && ' Per eliminarla ovunque cancella anche il suo file dal repository.'}
            </span>
            <button type="button" className="button button--dark button--small" onClick={onRemove}>Sì, elimina</button>
            <button type="button" className="link" onClick={() => setConfirming(false)}>Annulla</button>
          </div>
        ) : (
          <div className="row row--between">
            <button type="button" className="link link--strong" onClick={onList}>Vedi domande</button>
            <button type="button" className="link link--muted" onClick={() => setConfirming(true)}>Elimina</button>
          </div>
        )}
      </div>
    </article>
  );
}

const TONES = ['cyan', 'magenta', 'violet', 'peach'];

function Subjects({ subjects, attempts, onStart, onAdd, onList, onRemove }) {
  return (
    <>
      <div className="page-title">
        <h1>Cosa ripassi oggi?</h1>
        <p>Scegli una materia e rispondi alle domande a risposta multipla.</p>
      </div>
      {subjects.length === 0 ? (
        <div className="empty empty--tinted">
          <h2>Non hai ancora domande</h2>
          <p>Scrivi la prima domanda con le sue risposte per iniziare.</p>
          <button type="button" className="button" onClick={() => onAdd('')}>Aggiungi le prime domande</button>
        </div>
      ) : (
        <div className="grid">
          {subjects.map((subject, i) => (
            <SubjectCard
              key={subject.name}
              subject={subject}
              tone={TONES[i % TONES.length]}
              last={attempts.find((attempt) => attempt.subject === subject.name)}
              onStart={() => onStart(subject.name)}
              onAdd={() => onAdd(subject.name)}
              onList={() => onList(subject.name)}
              onRemove={() => onRemove(subject.name)}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default Subjects;
