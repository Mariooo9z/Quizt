import React, { useState } from 'react';

import './App.css';
import Quiz from './components/Quiz';

const App = () => {
  const [selectedQuestions, setSelectedQuestions] = useState({
    domandeFisioApp: 5,
    domandeLibro: 5
  });

  const [quizStarted, setQuizStarted] = useState(false);

  // Funzione per aumentare o diminuire il numero di domande
  const changeNumberOfQuestions = (subject, operation) => {
    setSelectedQuestions((prevState) => {
      const updatedValue =
        operation === '+'
          ? prevState[subject] + 1
          : prevState[subject] - 1;

      return {
        ...prevState,
        [subject]: Math.max(1, Math.min(updatedValue, 20))
      };
    });
  };

  // Avvia il quiz
  const startQuiz = () => {
    setQuizStarted(true);
  };

  // Torna alla selezione delle domande
  const resetQuiz = () => {
    setQuizStarted(false);
  };

  return (
    <div className="container">
      <h1>Quiz Farmacologia</h1>

      {!quizStarted ? (
        <div>
          <form>

            {/* Domande appunti FisioApp */}
            <div className="form-group">
              <label>Domande appunti</label>

              <div className="input-group">
                <button
                  type="button"
                  className="button-small"
                  onClick={() =>
                    changeNumberOfQuestions('domandeFisioApp', '-')
                  }
               
                >
                  -
                </button>

                <input
                  type="number"
                  value={selectedQuestions.domandeFisioApp}
                  readOnly
                />

                <button
                  type="button"
                  className="button-small"
                  onClick={() =>
                    changeNumberOfQuestions('domandeFisioApp', '+')
                  }
               
                >
                  +
                </button>
              </div>
            </div>

            {/* Domande libro */}
            <div className="form-group">
              <label>Domande libro</label>

              <div className="input-group">
                <button
                  type="button"
                  className="button-small"
                  onClick={() =>
                    changeNumberOfQuestions('domandeLibro', '-')
                  }
               
                >
                  -
                </button>

                <input
                  type="number"
                  value={selectedQuestions.domandeLibro}
                  readOnly
                />

                <button
                  type="button"
                  className="button-small"
                  onClick={() =>
                    changeNumberOfQuestions('domandeLibro', '+')
                  }
                  
                >
                  +
                </button>
              </div>
            </div>

            {/* Avvio quiz */}
            <button type="button" onClick={startQuiz}>
              Avvia il Quiz
            </button>

          </form>
        </div>
      ) : (
        <Quiz
          selectedQuestions={selectedQuestions}
          resetQuiz={resetQuiz}
        />
      )}
    </div>
  );
};

export default App;