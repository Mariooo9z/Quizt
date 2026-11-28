
import React from "react";

const Question = ({
  question,
  options,
  selectedAnswer,
  correctAnswer,
  onAnswerSelect
}) => {
  return (
    <div>
      <p className="quizP2">{question}</p>

      <div>
        {options.map((option, index) => {
          let backgroundColor = '';

          // Se l'utente ha risposto
          if (selectedAnswer !== null) {
            // Evidenzia la risposta corretta in verde
            if (option === correctAnswer) {
              backgroundColor = 'green';
            }
            // Evidenzia la risposta sbagliata in rosso
            else if (option === selectedAnswer) {
              backgroundColor = 'red';
            }
          }

          return (
            <button
              key={index}
              onClick={() => onAnswerSelect(option)}
              disabled={selectedAnswer !== null}
              style={{
                backgroundColor,
                color: backgroundColor ? 'white' : '',
                cursor: selectedAnswer !== null ? 'not-allowed' : 'pointer'
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Question;
