import { LETTERS, correctList, isAnswerCorrect } from '../lib/questions';
import { splitId } from '../lib/chapters';

const SPOKEN = { right: 'risposta corretta', wrong: 'la tua risposta, sbagliata' };
const MARKS = { right: 'M5 13l4 4L19 7', wrong: 'M6 6l12 12M18 6L6 18' };

// `quiz.chapter` è assente nel quiz su più argomenti: ogni domanda indica il suo.
function Quiz({ quiz, mobile, onPick, onNext, onExit }) {
  const { chapter, items, index, picked, answers, selection = [] } = quiz;
  const current = items[index];
  const names = splitId(chapter ?? current.chapter);
  const answered = picked !== null;
  const rightOnes = correctList(current);
  const given = answered ? [].concat(picked) : [];
  const isCorrect = answered && isAnswerCorrect(current, picked);
  const correct = answers.filter((answer, i) => isAnswerCorrect(items[i], answer)).length + (isCorrect ? 1 : 0);
  const progress = ((index + (answered ? 1 : 0)) / items.length) * 100;

  return (
    <div className="narrow quiz">
      <div className="quiz__header">
        <div className="quiz__title">
          <h1 className="subtitle">{names.chapter}</h1>
          <span className="muted small">
            {!chapter && 'Quiz misto · '}{names.subject} · domanda {index + 1} di {items.length} · corrette: {correct}
          </span>
        </div>
        <button
          type="button"
          className={mobile ? 'icon-button quiz__exit' : 'button button--outline button--small'}
          aria-label="Esci dal quiz"
          onClick={onExit}
        >
          {mobile ? '×' : 'Esci dal quiz'}
        </button>
      </div>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${progress}%` }} />
      </div>
      <div className="feature">
        <div className="feature__panel question-panel">
          <p>{current.question}</p>
          {rightOnes.length > 1 && <p className="muted small">Seleziona {rightOnes.length} risposte</p>}
        </div>
      </div>
      <div className="answers" role="group" aria-label="Risposte">
        {current.options.map((option, i) => {
          let state = '';
          if (answered && rightOnes.includes(option)) state = 'right';
          else if (answered && given.includes(option)) state = 'wrong';
          return (
            <button
              key={`${index}-${option}`}
              type="button"
              className={`answer ${state && `answer--${state}`} ${selection.includes(option) ? 'answer--selected' : ''}`}
              aria-label={state ? `${option}, ${SPOKEN[state]}` : undefined}
              aria-disabled={answered}
              aria-pressed={rightOnes.length > 1 && !answered ? selection.includes(option) : undefined}
              onClick={() => onPick(option)}
            >
              <span className="answer__letter" aria-hidden="true">{LETTERS[i]}</span>
              <span className="answer__text">{option}</span>
              {state && (
                <svg className="answer__mark" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={MARKS[state]} />
                </svg>
              )}
            </button>
          );
        })}
      </div>
      {/* L'esito si vede dai bordi: la frase serve solo ai lettori di schermo. */}
      <p className="visually-hidden" aria-live="polite">
        {answered && (isCorrect ? 'Risposta esatta!' : `Non è corretta. ${rightOnes.length > 1 ? 'Le risposte giuste sono' : 'La risposta giusta è'}: ${rightOnes.join(', ')}`)}
      </p>
      {answered && (
        <div className="quiz__next">
          <button type="button" className="button" onClick={onNext}>
            {index + 1 >= items.length ? 'Vedi il risultato' : 'Prossima domanda'}
          </button>
        </div>
      )}
    </div>
  );
}

export default Quiz;
