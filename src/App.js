import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Header from './components/Header';
import Home from './components/Home';
import Setup from './components/Setup';
import Quiz from './components/Quiz';
import Result from './components/Result';
import Questions from './components/Questions';
import Scores from './components/Scores';
import QuestionDialog from './components/QuestionDialog';
import ExportDialog from './components/ExportDialog';
import ExportChangesDialog from './components/ExportChangesDialog';
import MixedSetup from './components/MixedSetup';
import useQuizSelection from './lib/useQuizSelection';
import { breakdown, drawMixedQuiz } from './lib/mixedQuiz';
import { pendingChanges } from './lib/changes';
import useMobile from './lib/useMobile';
import { STORAGE_KEY, loadData, saveData } from './lib/storage';
import { chapterId, discardChanges, removeChapter, resolveChapters, saveQuestions, subjectNames } from './lib/chapters';
import { correctList, drawQuiz, isAnswerCorrect, nameProblem, validQuestions } from './lib/questions';

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();

function App({ repo }) {
  const [initial] = useState(loadData);
  const [data, setData] = useState(initial.data);
  const [saveFailed, setSaveFailed] = useState(false);
  const [view, setView] = useState('home');
  const [search, setSearch] = useState({ subject: '', chapter: '' });
  const [selectedSubject, setSelectedSubject] = useState('');
  const [setup, setSetup] = useState({ chapter: '', count: null });
  const [quiz, setQuiz] = useState(null);
  const [listChapter, setListChapter] = useState('');
  const [dialog, setDialog] = useState(null);
  const mobile = useMobile();

  const resolved = useMemo(() => resolveChapters(repo, data.overrides), [repo, data.overrides]);
  const { chapters } = resolved;
  const find = (id) => chapters.find((item) => item.id === id);
  const subjects = subjectNames(chapters, data.subjects);
  const changes = pendingChanges(chapters, resolved.overrides, data.subjects);
  const openChanges = () => setDialog({ type: 'changes' });
  // I punteggi di capitoli non più presenti non vengono mostrati.
  // I quiz su più argomenti (con `parts`) restano nella cronologia.
  const attempts = data.attempts.filter((attempt) => attempt.parts || find(attempt.chapter));
  // Capitoli utilizzabili nel quiz su più argomenti.
  const topics = useMemo(
    () => chapters
      .map((item) => ({ ...item, available: validQuestions(item.questions).length }))
      .filter((item) => item.available > 0),
    [chapters],
  );
  const selection = useQuizSelection(topics);

  useEffect(() => {
    setSaveFailed(!saveData({ overrides: resolved.overrides, attempts: data.attempts, subjects: data.subjects }));
  }, [resolved.overrides, data.attempts, data.subjects]);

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

  const openSetup = (id, count = null) => {
    setSetup({ chapter: id, count });
    setView('setup');
  };

  const startQuiz = (id, count) => {
    const chapter = find(id);
    const items = chapter ? drawQuiz(chapter.questions, count) : [];
    if (!items.length) {
      setView('home');
      return;
    }
    setQuiz({ chapter: id, items, index: 0, picked: null, selection: [], answers: [] });
    setView('quiz');
  };

  const openMixed = (subject) => {
    if (subject) selection.setOpen(subject, true);
    selection.search('');
    setView('mixed');
  };

  const startMixed = (counts) => {
    const picked = topics.filter((item) => counts[item.id] !== undefined);
    // Con un solo capitolo è un normale quiz di capitolo, che ne aggiorna il punteggio.
    if (picked.length === 1) {
      startQuiz(picked[0].id, Number(counts[picked[0].id]));
      return;
    }
    const items = drawMixedQuiz(picked, counts);
    if (!items.length) {
      setView('home');
      return;
    }
    setQuiz({ counts, order: picked.map((item) => item.id), items, index: 0, picked: null, selection: [], answers: [] });
    setView('quiz');
  };

  // Con due risposte corrette la domanda si chiude solo dopo la seconda scelta.
  const pick = (option) => {
    setQuiz((current) => {
      if (current.picked !== null) return current;
      const needed = correctList(current.items[current.index]).length;
      if (needed === 1) return { ...current, picked: option };
      const chosen = current.selection || [];
      const selection = chosen.includes(option) ? chosen.filter((value) => value !== option) : [...chosen, option];
      return selection.length === needed
        ? { ...current, selection: [], picked: selection }
        : { ...current, selection };
    });
  };

  const next = () => {
    const answers = [...quiz.answers, quiz.picked];
    if (answers.length < quiz.items.length) {
      setQuiz({ ...quiz, answers, index: quiz.index + 1, picked: null, selection: [] });
      document.documentElement.scrollTop = 0;
      return;
    }
    const attempt = {
      ...(quiz.chapter ? { chapter: quiz.chapter } : { parts: breakdown(quiz.items, answers, quiz.order) }),
      date: new Date().toISOString(),
      correct: answers.filter((answer, i) => isAnswerCorrect(quiz.items[i], answer)).length,
      total: quiz.items.length,
    };
    setData((current) => ({ ...current, attempts: [attempt, ...current.attempts] }));
    setQuiz({ ...quiz, answers, picked: null });
    setView('result');
  };

  const store = (id, questions) => {
    setData((current) => ({ ...current, overrides: saveQuestions(current.overrides, repo, id, questions) }));
  };

  const saveQuestion = (question) => {
    const chapter = find(dialog.chapter);
    if (!chapter) return 0;
    if (dialog.index !== undefined) {
      store(chapter.id, chapter.questions.map((item, i) => (i === dialog.index ? question : item)));
      setDialog(null);
      return chapter.questions.length;
    }
    store(chapter.id, [...chapter.questions, question]);
    return chapter.questions.length + 1;
  };

  const selectSubject = (name) => {
    setSelectedSubject(name);
    setSearch((current) => ({ ...current, chapter: '' }));
  };

  // Le due funzioni restituiscono il motivo del rifiuto, oppure null.
  const createSubject = (typed) => {
    const problem = nameProblem(typed, 'Scrivi il nome della materia.');
    if (problem) return problem;
    const name = typed.trim().normalize('NFC');
    if (subjects.some((item) => sameName(item, name))) return 'Questa materia esiste già.';
    setData((current) => ({ ...current, subjects: [...current.subjects, name] }));
    setSelectedSubject(name);
    setSearch({ subject: '', chapter: '' });
    return null;
  };

  const createChapter = (subject, typed) => {
    const problem = nameProblem(typed, 'Scrivi il nome del capitolo.');
    if (problem) return problem;
    const name = typed.trim().normalize('NFC');
    if (chapters.some((item) => item.subject === subject && sameName(item.chapter, name))) {
      return 'Questo capitolo esiste già.';
    }
    store(chapterId(subject, name), []);
    selectSubject(subject);
    return null;
  };

  const removeSubject = (name) => {
    setData((current) => ({ ...current, subjects: current.subjects.filter((item) => item !== name) }));
  };

  const removeQuestion = (id, index) => {
    store(id, find(id).questions.filter((_, i) => i !== index));
  };

  const remove = (id) => {
    setData((current) => ({
      ...current,
      overrides: removeChapter(current.overrides, repo, id),
      attempts: current.attempts.filter((attempt) => attempt.chapter !== id),
    }));
  };

  const discard = (id) => {
    setData((current) => ({ ...current, overrides: discardChanges(current.overrides, id) }));
  };

  const openAdd = (id) => setDialog({ type: 'question', chapter: id });

  let screen = view;
  if (screen === 'setup' && !(find(setup.chapter) && validQuestions(find(setup.chapter).questions).length)) {
    screen = 'home';
  }
  if (screen === 'mixed' && !topics.length) screen = 'home';

  const edited = dialog && dialog.index !== undefined ? find(dialog.chapter)?.questions[dialog.index] : undefined;

  return (
    <div className={`app app--${screen}`}>
      <Header view={screen} mobile={mobile} changeCount={changes.count} onExport={openChanges} onNavigate={setView} />
      <main className="main">
        {initial.error && <div className="banner banner--error" role="alert">{initial.error}</div>}
        {saveFailed && (
          <div className="banner banner--error" role="alert">
            Il browser non permette di salvare: esporta le domande prima di chiudere la pagina.
          </div>
        )}
        {screen === 'home' && (
          <Home
            subjects={subjects}
            chapters={chapters}
            attempts={attempts}
            mobile={mobile}
            search={search}
            onSearch={setSearch}
            selected={selectedSubject}
            onSelect={selectSubject}
            onCreateSubject={createSubject}
            onCreateChapter={createChapter}
            onRemoveSubject={removeSubject}
            onStart={openSetup}
            onAddQuestion={openAdd}
            onMixed={openMixed}
            changeCount={changes.count}
            onExport={openChanges}
            onList={(id) => { setListChapter(id); setView('questions'); }}
            onRemove={remove}
          />
        )}
        {screen === 'setup' && (
          <Setup
            subject={find(setup.chapter).subject}
            chapter={find(setup.chapter).chapter}
            total={validQuestions(find(setup.chapter).questions).length}
            initialCount={setup.count}
            onStart={(count) => startQuiz(setup.chapter, count)}
            onCancel={() => setView('home')}
          />
        )}
        {screen === 'mixed' && (
          <MixedSetup
            chapters={topics}
            selection={selection}
            selected={selectedSubject}
            mobile={mobile}
            onStart={() => startMixed(selection.counts)}
            onCancel={() => setView('home')}
          />
        )}
        {screen === 'quiz' && <Quiz quiz={quiz} mobile={mobile} onPick={pick} onNext={next} onExit={() => setView('home')} />}
        {screen === 'result' && (
          <Result
            quiz={quiz}
            onRetry={() => (quiz.chapter ? startQuiz(quiz.chapter, quiz.items.length) : startMixed(quiz.counts))}
            onChange={() => (quiz.chapter ? openSetup(quiz.chapter, quiz.items.length) : openMixed())}
            onHome={() => setView('home')}
            onScores={() => setView('scores')}
          />
        )}
        {screen === 'questions' && (
          <Questions
            chapters={chapters}
            selected={listChapter}
            mobile={mobile}
            onSelect={setListChapter}
            onAdd={openAdd}
            onEdit={(id, index) => setDialog({ type: 'question', chapter: id, index })}
            onRemove={removeQuestion}
            onRemoveChapter={remove}
            onExport={(id) => setDialog({ type: 'export', chapter: id })}
            onDiscard={discard}
          />
        )}
        {screen === 'scores' && <Scores attempts={attempts} mobile={mobile} />}
      </main>
      {dialog?.type === 'question' && find(dialog.chapter) && (dialog.index === undefined || edited !== undefined) && (
        <QuestionDialog
          chapter={find(dialog.chapter)}
          question={edited}
          onSave={saveQuestion}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'changes' && (
        <ExportChangesDialog changes={changes} mobile={mobile} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === 'export' && find(dialog.chapter) && (
        <ExportDialog chapter={find(dialog.chapter)} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}

export default App;
