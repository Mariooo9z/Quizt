import { percent } from '../lib/questions';
import { splitId } from '../lib/chapters';

function Result({ quiz, onRetry, onChangeCount, onHome, onScores }) {
  const { chapter, items, answers } = quiz;
  const correct = answers.filter((answer, i) => answer === items[i].correctAnswer).length;

  return (
    <div className="narrow">
      <div className="result">
        <div className="result__panel">
          <h1 className="subtitle">Quiz di {splitId(chapter).chapter} completato</h1>
          <span className="result__score">{percent(correct, items.length)}%</span>
          <span className="muted">Risposte corrette: {correct} su {items.length}</span>
        </div>
      </div>
      <div className="row row--center">
        <button type="button" className="button" onClick={onRetry}>Ripeti il test</button>
        <button type="button" className="button button--outline" onClick={onChangeCount}>Cambia numero di domande</button>
      </div>
      <div className="row row--center">
        <button type="button" className="link" onClick={onHome}>Cambia capitolo</button>
        <button type="button" className="link" onClick={onScores}>Vedi i punteggi</button>
      </div>
      <ul className="list">
        {items.map((item, i) => {
          const ok = answers[i] === item.correctAnswer;
          return (
            <li key={`${i}-${item.question}`} className="card row row--between">
              <div className="grow">
                <strong>{item.question}</strong>
                <div className="muted small">La tua risposta: {answers[i]}</div>
                {!ok && <div className="small">Risposta corretta: {item.correctAnswer}</div>}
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
