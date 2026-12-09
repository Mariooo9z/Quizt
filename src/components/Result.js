import { correctList, isAnswerCorrect, percent } from '../lib/questions';
import { splitId } from '../lib/chapters';
import { breakdown } from '../lib/mixedQuiz';

function Result({ quiz, onRetry, onChange, onHome, onScores }) {
  const { chapter, items, answers } = quiz;
  const mixed = !chapter;
  const correct = answers.filter((answer, i) => isAnswerCorrect(items[i], answer)).length;
  const parts = mixed ? breakdown(items, answers, quiz.order) : [];

  return (
    <div className="narrow">
      <div className="result">
        <div className="result__panel">
          <h1 className="subtitle">
            {mixed ? 'Quiz su più argomenti completato' : `Quiz di ${splitId(chapter).chapter} completato`}
          </h1>
          <span className="result__score">{percent(correct, items.length)}%</span>
          <span className="muted">Risposte corrette: {correct} su {items.length}</span>
        </div>
      </div>
      <div className="row row--center">
        <button type="button" className="button" onClick={onRetry}>Ripeti il test</button>
        <button type="button" className="button button--outline" onClick={onChange}>
          {mixed ? 'Cambia argomenti o numero' : 'Cambia numero di domande'}
        </button>
      </div>
      <div className="row row--center">
        <button type="button" className="link" onClick={onHome}>{mixed ? 'Torna alle materie' : 'Cambia capitolo'}</button>
        <button type="button" className="link" onClick={onScores}>Vedi i punteggi</button>
      </div>
      {mixed && (
        <section className="card card--large stack" aria-label="Per argomento">
          <h2 className="subtitle">Per argomento</h2>
          {parts.map((part) => (
            <div key={part.chapter} className="stack stack--tight">
              <div className="row row--between">
                <strong>{splitId(part.chapter).chapter}</strong>
                <span className="muted small">{part.correct} su {part.total}</span>
              </div>
              <div className="progress" aria-hidden="true">
                <div style={{ width: `${percent(part.correct, part.total)}%` }} />
              </div>
            </div>
          ))}
        </section>
      )}
      <ul className="list">
        {items.map((item, i) => {
          const ok = isAnswerCorrect(item, answers[i]);
          return (
            <li key={`${i}-${item.question}`} className="card row row--between">
              <div className="grow">
                {mixed && <div className="caption">{splitId(item.chapter).chapter}</div>}
                <strong>{item.question}</strong>
                <div className="muted small">La tua risposta: {[].concat(answers[i]).join(' · ')}</div>
                {!ok && <div className="small">{correctList(item).length > 1 ? 'Risposte corrette' : 'Risposta corretta'}: {correctList(item).join(' · ')}</div>}
              </div>
              <span className={`pill ${ok ? 'pill--right' : ''}`}>{ok ? 'Corretta' : 'Da ripassare'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default Result;
