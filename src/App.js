import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Header from './components/Header';
import Subjects from './components/Subjects';
import Setup from './components/Setup';
import Quiz from './components/Quiz';
import Result from './components/Result';
import Questions from './components/Questions';
import Scores from './components/Scores';
import QuestionDialog from './components/QuestionDialog';
import ExportDialog from './components/ExportDialog';
import { STORAGE_KEY, loadData, saveData } from './lib/storage';
import { discardChanges, removeSubject, resolveSubjects, saveQuestions } from './lib/subjects';
import { drawQuiz, validQuestions } from './lib/questions';

function App({ repo }) {
  const [initial] = useState(loadData);
  const [data, setData] = useState(initial.data);
  const [saveFailed, setSaveFailed] = useState(false);
  const [view, setView] = useState('subjects');
  const [setup, setSetup] = useState({ subject: '', count: null });
  const [quiz, setQuiz] = useState(null);
  const [listSubject, setListSubject] = useState('');
  const [dialog, setDialog] = useState(null);

  const resolved = useMemo(() => resolveSubjects(repo, data.overrides), [repo, data.overrides]);
  const { subjects } = resolved;
  const find = (name) => subjects.find((subject) => subject.name === name);
  // I punteggi di materie non più presenti non vengono mostrati.
  const attempts = data.attempts.filter((attempt) => find(attempt.subject));

  useEffect(() => {
    setSaveFailed(!saveData({ overrides: resolved.overrides, attempts: data.attempts }));
  }, [resolved.overrides, data.attempts]);

  // Se l'app è aperta in due schede, ognuna riprende i dati salvati dall'altra.
  useEffect(() => {
    const sync = (event) => {
      if (event.key === STORAGE_KEY) setData(loadData().data);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  // Chiede al browser di non cancellare i dati quando libera spazio.
  useEffect(() => {
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  useEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [view]);

  const openSetup = (name, count = null) => {
    setSetup({ subject: name, count });
    setView('setup');
  };

  const startQuiz = (name, count) => {
    const subject = find(name);
    const items = subject ? drawQuiz(subject.questions, count) : [];
    if (!items.length) {
      setView('subjects');
      return;
    }
    setQuiz({ subject: name, items, index: 0, picked: null, answers: [] });
    setView('quiz');
  };

  const pick = (option) => {
    setQuiz((current) => (current.picked === null ? { ...current, picked: option } : current));
  };

  const next = () => {
    const answers = [...quiz.answers, quiz.picked];
    if (answers.length < quiz.items.length) {
      setQuiz({ ...quiz, answers, index: quiz.index + 1, picked: null });
      return;
    }
    const attempt = {
      subject: quiz.subject,
      date: new Date().toISOString(),
      correct: answers.filter((answer, i) => answer === quiz.items[i].correctAnswer).length,
      total: quiz.items.length,
    };
    setData((current) => ({ ...current, attempts: [attempt, ...current.attempts] }));
    setQuiz({ ...quiz, answers, picked: null });
    setView('result');
  };

  const store = (name, questions) => {
    setData((current) => ({ ...current, overrides: saveQuestions(current.overrides, repo, name, questions) }));
  };

  const saveQuestion = (typedName, question) => {
    if (dialog.index !== undefined) {
      const subject = find(dialog.subject);
      if (subject) {
        store(subject.name, subject.questions.map((item, i) => (i === dialog.index ? question : item)));
      }
      setDialog(null);
      return null;
    }
    const existing = subjects.find((item) => item.name.toLowerCase() === typedName.toLowerCase());
    const name = existing ? existing.name : typedName.normalize('NFC');
    const questions = [...(existing ? existing.questions : []), question];
    store(name, questions);
    setListSubject(name);
    return { name, count: questions.length };
  };

  const removeQuestion = (name, index) => {
    store(name, find(name).questions.filter((_, i) => i !== index));
  };

  const remove = (name) => {
    setData((current) => ({
      overrides: removeSubject(current.overrides, repo, name),
      attempts: current.attempts.filter((attempt) => attempt.subject !== name),
    }));
  };

  const discard = (name) => {
    setData((current) => ({ ...current, overrides: discardChanges(current.overrides, name) }));
  };

  const openAdd = (name = '') => setDialog({ type: 'question', subject: name });

  let screen = view;
  if (screen === 'setup' && !(find(setup.subject) && validQuestions(find(setup.subject).questions).length)) {
    screen = 'subjects';
  }

  const edited = dialog && dialog.index !== undefined ? find(dialog.subject)?.questions[dialog.index] : undefined;

  return (
    <div className="app">
      <Header view={screen} onNavigate={setView} onAdd={() => openAdd(screen === 'questions' ? (find(listSubject) || subjects[0])?.name : '')} />
      <main className="main">
        {initial.error && <div className="banner banner--error" role="alert">{initial.error}</div>}
        {saveFailed && (
          <div className="banner banner--error" role="alert">
            Il browser non permette di salvare: esporta le domande prima di chiudere la pagina.
          </div>
        )}
        {screen === 'subjects' && (
          <Subjects
            subjects={subjects}
            attempts={attempts}
            onStart={openSetup}
            onAdd={openAdd}
            onList={(name) => { setListSubject(name); setView('questions'); }}
            onRemove={remove}
          />
        )}
        {screen === 'setup' && (
          <Setup
            name={setup.subject}
            total={validQuestions(find(setup.subject).questions).length}
            initialCount={setup.count}
            onStart={(count) => startQuiz(setup.subject, count)}
            onCancel={() => setView('subjects')}
          />
        )}
        {screen === 'quiz' && <Quiz quiz={quiz} onPick={pick} onNext={next} onExit={() => setView('subjects')} />}
        {screen === 'result' && (
          <Result
            quiz={quiz}
            onRetry={() => startQuiz(quiz.subject, quiz.items.length)}
            onChangeCount={() => openSetup(quiz.subject, quiz.items.length)}
            onSubjects={() => setView('subjects')}
            onScores={() => setView('scores')}
          />
        )}
        {screen === 'questions' && (
          <Questions
            subjects={subjects}
            selected={listSubject}
            onSelect={setListSubject}
            onAdd={openAdd}
            onEdit={(name, index) => setDialog({ type: 'question', subject: name, index })}
            onRemove={removeQuestion}
            onExport={(name) => setDialog({ type: 'export', subject: name })}
            onDiscard={discard}
          />
        )}
        {screen === 'scores' && <Scores attempts={attempts} />}
      </main>
      {dialog?.type === 'question' && (dialog.index === undefined || edited !== undefined) && (
        <QuestionDialog
          question={edited}
          initialSubject={dialog.subject || ''}
          subjectNames={subjects.map((subject) => subject.name)}
          onSave={saveQuestion}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'export' && find(dialog.subject) && (
        <ExportDialog subject={find(dialog.subject)} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}

export default App;
