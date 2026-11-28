import { LETTERS } from '../lib/questions';

function Quiz({ quiz, onPick, onNext, onExit }) {
  const { subject, items, index, picked, answers } = quiz;
  const current = items[index];
  const answered = picked !== null;
  const isCorrect = picked === current.correctAnswer;
  const correct = answers.filter((answer, i) => answer === items[i].correctAnswer).length + (isCorrect ? 1 : 0);
  const progress = ((index + (answered ? 1 : 0)) / items.length) * 100;

  return (
    <div className="narrow">
      <div className="row row--between">
        <div>
          <h1 className="subtitle">{subject}</h1>
          <span className="muted small">Domanda {index + 1} di {items.length} · Corrette: {correct}</span>
        </div>
        <button type="button" className="button button--outline button--small" onClick={onExit}>Esci dal quiz</button>
      </div>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${progress}%` }} />
      </div>
      <div className="feature feature--violet">
        <div className="feature__panel question-panel">
          <p>{current.question}</p>
        </div>
      </div>
      <div className="answers" role="group" aria-label="Risposte">
        {current.options.map((option, i) => {
          let state = '';
          if (answered && option === current.correctAnswer) state = 'right';
          else if (answered && option === picked) state = 'wrong';
          return (
            <button
              key={`${index}-${option}`}
              type="button"
              className={`answer ${state && `answer--${state}`}`}
              aria-disabled={answered}
              onClick={() => onPick(option)}
            >
              <span className="answer__letter" aria-hidden="true">{LETTERS[i]}</span>
              <span className="answer__text">{option}</span>
              {state && <span className="answer__tag">{state === 'right' ? 'Corretta' : 'Sbagliata'}</span>}
            </button>
          );
        })}
      </div>
      <p className="message message--center" aria-live="polite">
        {answered && (isCorrect ? 'Risposta esatta!' : `Non è corretta. La risposta giusta è: ${current.correctAnswer}`)}
      </p>
      {answered && (
        <button type="button" className="button button--center" onClick={onNext}>
          {index + 1 >= items.length ? 'Vedi il risultato' : 'Prossima domanda'}
        </button>
      )}
    </div>
  );
}

export default Quiz;
