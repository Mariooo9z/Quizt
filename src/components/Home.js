import { useState } from 'react';
import ConfirmRemove from './ConfirmRemove';
import NameForm from './NameForm';
import { percent, validQuestions } from '../lib/questions';
import { matchesSearch } from '../lib/chapters';

const STATUS = {
  local: 'Modifiche da esportare',
  new: 'Solo su questo dispositivo',
  conflict: 'Diverso dal repository',
};

const summary = (item, last) => {
  const valid = validQuestions(item.questions).length;
  const broken = item.questions.length - valid;
  const text = [
    `Domande: ${valid}`,
    broken > 0 && `da correggere: ${broken}`,
    last && `ultimo ${percent(last.correct, last.total)}%`,
  ].filter(Boolean).join(' · ');
  return { valid, text };
};

// Computer e tablet.
function ChapterCard({ item, last, onStart, onAddQuestion, onList, onRemove }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { valid, text } = summary(item, last);

  return (
    <article className="feature chapter-card" aria-label={item.chapter}>
      <div className="chapter-card__panel">
        <div className="chapter-card__top">
          <div className="chapter-card__text">
            <h2>{item.chapter}</h2>
            <span className="caption">{text}</span>
            {STATUS[item.status] && <span className="badge">{STATUS[item.status]}</span>}
          </div>
          <button
            type="button"
            className="more-button"
            aria-label={`Opzioni per ${item.chapter}`}
            aria-expanded={open}
            onClick={() => { setOpen(!open); setConfirming(false); }}
          >
            ⋮
          </button>
        </div>
        <div className="row">
          {valid > 0 && <button type="button" className="button button--small" onClick={onStart}>Inizia</button>}
          <button
            type="button"
            className="button button--outline button--small"
            aria-label={`Aggiungi domanda a ${item.chapter}`}
            onClick={onAddQuestion}
          >
            + Aggiungi domanda
          </button>
        </div>
        {open && (confirming ? (
          <ConfirmRemove status={item.status} onRemove={onRemove} onCancel={() => setConfirming(false)} />
        ) : (
          <div className="row row--between">
            <button type="button" className="link link--strong" onClick={onList}>Vedi domande</button>
            <button type="button" className="link link--muted" onClick={() => setConfirming(true)}>Elimina</button>
          </div>
        ))}
      </div>
    </article>
  );
}

// Telefono: scheda bassa. "Vedi domande" ed "Elimina" sono nella sezione Domande.
function ChapterTile({ item, last, onStart, onAddQuestion }) {
  const { valid, text } = summary(item, last);
  const addLabel = `Aggiungi domanda a ${item.chapter}`;

  return (
    <article className="feature chapter-tile" aria-label={item.chapter}>
      <div className="chapter-tile__panel">
        <div className="chapter-tile__text">
          <h3>{item.chapter}</h3>
          <span className="caption">{text}</span>
          {STATUS[item.status] && <span className="badge">{STATUS[item.status]}</span>}
        </div>
        {valid > 0 ? (
          <>
            <button type="button" className="button button--small" onClick={onStart}>Inizia</button>
            <button type="button" className="icon-button" aria-label={addLabel} onClick={onAddQuestion}>+</button>
          </>
        ) : (
          <button type="button" className="button button--outline button--small" aria-label={addLabel} onClick={onAddQuestion}>
            + Domanda
          </button>
        )}
      </div>
    </article>
  );
}

function SearchField({ label, value, onChange }) {
  return (
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function Home({
  subjects, chapters, attempts, mobile, search, onSearch, selected, onSelect,
  onCreateSubject, onCreateChapter, onRemoveSubject, onStart, onAddQuestion, onList, onRemove,
  changeCount, onExport, onMixed,
}) {
  // `null`, { type: 'subject' } oppure { type: 'chapter', subject }.
  const [creating, setCreating] = useState(null);

  const shownSubjects = subjects.filter((name) => matchesSearch(name, search.subject));
  const chaptersOf = (name) => chapters.filter((item) => item.subject === name);
  const found = (name) => chaptersOf(name).filter((item) => matchesSearch(item.chapter, search.chapter));

  // Ogni aggiunta azzera le ricerche. La materia in vista resta quella scelta,
  // anche se era comparsa solo perché trovata dalla ricerca.
  const resetSearch = (subject) => {
    if (subject) onSelect(subject);
    onSearch({ subject: '', chapter: '' });
  };

  const openSubject = (shown) => {
    resetSearch(shown);
    setCreating({ type: 'subject' });
  };
  const openChapter = (subject) => {
    resetSearch(subject);
    setCreating({ type: 'chapter', subject });
  };
  const addQuestion = (item) => {
    resetSearch(item.subject);
    onAddQuestion(item.id);
  };
  const close = () => setCreating(null);
  const canQuiz = chapters.some((item) => validQuestions(item.questions).length > 0);

  // Chiude il modulo solo se il nome è stato accettato.
  const submit = (create) => (name) => {
    const problem = create(name);
    if (!problem) close();
    return problem;
  };

  const subjectForm = creating?.type === 'subject' && (
    <NameForm
      label="Nome della nuova materia"
      placeholder="Nome della materia"
      submitLabel="Crea materia"
      onSubmit={submit(onCreateSubject)}
      onCancel={close}
    />
  );

  const chapterForm = (subject) => creating?.type === 'chapter' && creating.subject === subject && (
    <NameForm
      key={subject}
      title={<>Nuovo capitolo in <strong>{subject}</strong></>}
      label="Nome del nuovo capitolo"
      placeholder="Nome del capitolo"
      submitLabel="Crea capitolo"
      onSubmit={submit((name) => onCreateChapter(subject, name))}
      onCancel={close}
    />
  );

  const items = (list, Item) => list.map((item) => (
    <Item
      key={item.id}
      item={item}
      last={attempts.find((attempt) => attempt.chapter === item.id)}
      onStart={() => onStart(item.id)}
      onAddQuestion={() => addQuestion(item)}
      onList={() => onList(item.id)}
      onRemove={() => onRemove(item.id)}
    />
  ));

  // Una materia senza capitoli esiste solo se creata nell'app: si può togliere subito.
  const emptySubject = (name) => (
    <div className="feature chapter-tile">
      <div className="empty empty--plain">
        <span>Questa materia non ha ancora capitoli.</span>
        {!mobile && (
          <button type="button" className="button button--outline button--small" onClick={() => openChapter(name)}>
            Crea il primo capitolo
          </button>
        )}
        <button type="button" className="link link--muted" onClick={() => onRemoveSubject(name)}>Elimina materia</button>
      </div>
    </div>
  );

  const noSubjects = (
    <div className="empty">
      <span>Non hai ancora materie.</span>
      <button type="button" className="button" onClick={() => openSubject()}>Crea la prima materia</button>
    </div>
  );

  if (mobile) {
    const sections = shownSubjects.filter((name) => !search.chapter.trim() || found(name).length > 0);
    return (
      <>
        <h1 className="visually-hidden">Cosa ripassi oggi?</h1>
        <div className="mobile-actions">
          <button type="button" className="button button--outline button--small" onClick={() => openSubject()}>+ Nuova materia</button>
          {changeCount > 0 && (
            <button type="button" className="button button--small" onClick={onExport}>Esporta ({changeCount})</button>
          )}
        </div>
        {canQuiz && (
          <button type="button" className="quiz-entry" onClick={() => onMixed()}>Quiz</button>
        )}
        {subjectForm}
        {subjects.length === 0 ? noSubjects : (
          <div className="search">
            <SearchField label="Cerca materia" value={search.subject} onChange={(value) => onSearch({ ...search, subject: value })} />
            <SearchField label="Cerca capitolo" value={search.chapter} onChange={(value) => onSearch({ ...search, chapter: value })} />
          </div>
        )}
        {subjects.length > 0 && sections.length === 0 && (
          <div className="empty" role="status">Nessun risultato per questa ricerca.</div>
        )}
        {sections.map((name) => (
          <section key={name} className="subject" aria-label={name}>
            <div className="subject__header">
              <div>
                <h2>{name}</h2>
                <span className="caption">Capitoli: {chaptersOf(name).length}</span>
              </div>
              <button
                type="button"
                className="button button--outline button--small"
                aria-label={`Nuovo capitolo in ${name}`}
                onClick={() => openChapter(name)}
              >
                + Capitolo
              </button>
            </div>
            {chapterForm(name)}
            {chaptersOf(name).length === 0 && emptySubject(name)}
            {items(found(name), ChapterTile)}
          </section>
        ))}
      </>
    );
  }

  // Se la ricerca nasconde la materia scelta, si mostra la prima trovata.
  const fallback = subjects.includes(selected) ? selected : subjects[0];
  const current = shownSubjects.includes(selected) ? selected : shownSubjects[0] ?? fallback;
  const all = current ? chaptersOf(current) : [];
  const shown = current ? found(current) : [];
  const total = all.reduce((sum, item) => sum + validQuestions(item.questions).length, 0);

  return (
    <div className="home">
      <aside className="sidebar" aria-label="Materie">
        <div className="row row--between">
          <h2>Materie</h2>
          <button type="button" className="button button--outline button--small" onClick={() => openSubject(current)}>+ Nuova materia</button>
        </div>
        {subjectForm}
        <SearchField label="Cerca materia" value={search.subject} onChange={(value) => onSearch({ ...search, subject: value })} />
        {shownSubjects.map((name) => (
          <button
            key={name}
            type="button"
            className="subject-item"
            aria-current={name === current ? 'true' : undefined}
            onClick={() => onSelect(name)}
          >
            <span>{name}</span>
            <span className="subject-item__count">{chaptersOf(name).length}</span>
          </button>
        ))}
        {subjects.length > 0 && shownSubjects.length === 0 && (
          <p className="muted small" role="status">Nessuna materia trovata.</p>
        )}
      </aside>
      <section className="content" aria-label="Capitoli">
        {!current ? noSubjects : (
          <>
            <div className="row row--between">
              <div>
                <h1>{current}</h1>
                <span className="muted small">Capitoli: {all.length} · domande: {total}</span>
              </div>
              <div className="row">
                {canQuiz && (
                  <button type="button" className="button button--outline button--small" onClick={() => onMixed(current)}>Quiz</button>
                )}
                <button type="button" className="button button--small" onClick={() => openChapter(current)}>+ Nuovo capitolo</button>
              </div>
            </div>
            {chapterForm(current)}
            <SearchField label="Cerca capitolo" value={search.chapter} onChange={(value) => onSearch({ ...search, chapter: value })} />
            {all.length === 0 && emptySubject(current)}
            {all.length > 0 && shown.length === 0 && <p className="muted" role="status">Nessun capitolo trovato.</p>}
            <div className="chapter-grid">{items(shown, ChapterCard)}</div>
          </>
        )}
      </section>
    </div>
  );
}

export default Home;
