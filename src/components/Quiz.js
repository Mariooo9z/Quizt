
import React, { useState, useEffect } from 'react';

import domandeAcidiNucleici from './domandeAcidiNucleici';
import domandeFlussoDiInformazioni from './domandeFlussoDiInformazioni';
import domandeMacromolecole from './domandeMacromolecole';
import domandetrasportoMembrane from './domandeTrasportoMembrane';
import domandeMembrane from './domandeMembrane';
import domandeOrganismiViventi from './domandeOrganismiViventi';
import domandeFisioApp from './domandeappuntiFisio';
import domandeLibro from './domandeLibroFisio';

import Question from './Question';

const Quiz = ({ selectedQuestions, resetQuiz }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [incorrectAnswers, setIncorrectAnswers] = useState(0);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [quizFinished, setQuizFinished] = useState(false);

  // Funzione per mescolare un array senza modificare quello originale
  const shuffleArray = (array) => {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  };

  // Funzione per caricare le domande in base alla selezione dell'utente
  const loadQuizQuestions = () => {
    const selectedAcidiNucleici = shuffleArray(domandeAcidiNucleici)
      .slice(0, selectedQuestions.acidiNucleici || 0);

    const selectedFlussoDiInformazioni = shuffleArray(domandeFlussoDiInformazioni)
      .slice(0, selectedQuestions.flussoDiInformazioni || 0);

    const selectedMacromolecole = shuffleArray(domandeMacromolecole)
      .slice(0, selectedQuestions.macromolecole || 0);

    const selectedtrasportoMembrane = shuffleArray(domandetrasportoMembrane)
      .slice(0, selectedQuestions.trasportoMembrane || 0);

    const selectedMembrane = shuffleArray(domandeMembrane)
      .slice(0, selectedQuestions.membrane || 0);

    const selectedOrganismiViventi = shuffleArray(domandeOrganismiViventi)
      .slice(0, selectedQuestions.organismiViventi || 0);

    // Selezione delle domande FisioApp
    const selecteddomandeFisioApp = shuffleArray(domandeFisioApp)
      .slice(0, selectedQuestions.domandeFisioApp || 0);

    // Selezione delle domande del libro
   const selectedDomandeLibro = shuffleArray(domandeLibro.flat())
  .slice(0, selectedQuestions.domandeLibro || 0);

    // Combina tutte le domande selezionate
    const allQuestions = [
      ...selectedAcidiNucleici,
      ...selectedFlussoDiInformazioni,
      ...selectedMacromolecole,
      ...selectedtrasportoMembrane,
      ...selectedMembrane,
      ...selectedOrganismiViventi,
      ...selecteddomandeFisioApp,
      ...selectedDomandeLibro,
    ];

    // Mescola tutte le domande
    const shuffledQuestions = shuffleArray(allQuestions);

    setQuizQuestions(shuffledQuestions);
  };

  // Carica le domande quando cambia la selezione
  useEffect(() => {
    loadQuizQuestions();
  }, [selectedQuestions]);

  // Carica le opzioni della domanda corrente
  const loadNewQuestion = () => {
    if (quizQuestions.length > 0 && currentQuestionIndex < quizQuestions.length) {
      const currentQuestion = quizQuestions[currentQuestionIndex];

      setShuffledOptions(shuffleArray([...currentQuestion.options]));
      setSelectedAnswer(null);
    }
  };

  // Carica le opzioni quando le domande vengono aggiornate
  useEffect(() => {
    if (quizQuestions.length > 0) {
      loadNewQuestion();
    }
  }, [quizQuestions]);

  // Carica le opzioni quando cambia l'indice della domanda
  useEffect(() => {
    if (quizQuestions.length > 0 && currentQuestionIndex < quizQuestions.length) {
      loadNewQuestion();
    }
  }, [currentQuestionIndex]);

  // Gestisce la risposta dell'utente
  const handleAnswer = (answer) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);

    const currentQuestion = quizQuestions[currentQuestionIndex];

    if (answer === currentQuestion.correctAnswer) {
      setScore(prevScore => prevScore + 1);
    } else {
      setIncorrectAnswers(prevIncorrect => prevIncorrect + 1);
    }

    // Passa alla domanda successiva dopo 1 secondo
    setTimeout(() => {
      if (currentQuestionIndex < quizQuestions.length - 1) {
        setCurrentQuestionIndex(prevIndex => prevIndex + 1);
      } else {
        setQuizFinished(true);
      }
    }, 1000);
  };

  // Ripete il quiz
  const restartQuiz = () => {
    setQuizFinished(false);
    setScore(0);
    setIncorrectAnswers(0);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);

    loadQuizQuestions();
  };

  return (
    <div>
      {quizFinished ? (
        <div>
          <p>
            Quiz finito! Hai ottenuto <b>{score}</b> risposte corrette su{' '}
            <b>{quizQuestions.length}</b>.
          </p>

          <p className="quizP2">
            Risposte sbagliate: {incorrectAnswers}
          </p>

          <button onClick={restartQuiz}>
            Ripeti il quiz
          </button>

          <button onClick={resetQuiz}>
            Cambia numero di domande
          </button>
        </div>
      ) : (
        <div>
          {quizQuestions.length === 0 ? (
            <p>Caricamento quiz...</p>
          ) : (
            <div>
              <p className="quizP1">
                Domanda {currentQuestionIndex + 1} su {quizQuestions.length}
              </p>

              <Question
                question={quizQuestions[currentQuestionIndex].question}
                options={shuffledOptions}
                selectedAnswer={selectedAnswer}
                correctAnswer={quizQuestions[currentQuestionIndex].correctAnswer}
                onAnswerSelect={handleAnswer}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Quiz;
