import { groupBySubject, matchesSearch } from '../lib/chapters';

const QUICK = [10, 20, 40];

function Stepper({ item, value, onStep, onType }) {
  return (
    <div className="qty">
      <button type="button" className="icon-button" aria-label={`Una domanda in meno per ${item.chapter}`} onClick={() => onStep(-1)}>−</button>
      {/* Campo di testo: la tastiera resta numerica e non compaiono le frecce del browser. */}
      <input
        type="text"
        inputMode="numeric"
        aria-label={`Domande per ${item.chapter}`}
        value={value}
        onChange={(event) => onType(event.target.value)}
      />
      <button type="button" className="icon-button" aria-label={`Una domanda in più per ${item.chapter}`} onClick={() => onStep(1)}>+</button>
    </div>
  );
}

// Materia comprimibile, con il riepilogo di ciò che è selezionato.
function SubjectGroup({ subject, items, shown, open, mobile, selection }) {
  const picked = items.filter((item) => selection.counts[item.id] !== undefined);
  const questions = picked.reduce((sum, item) => sum + (Number(selection.counts[item.id]) || 0), 0);
  const every = picked.length === items.length;
  const partial = picked.length > 0 && !every;

  let text = `Capitoli: ${items.length} · nessuno selezionato`;
  if (picked.length) {
    text = mobile
      ? `${picked.length} di ${items.length} capitoli selezionati`
      : `${picked.length} di ${items.length} capitoli: ${picked.map((item) => `${item.chapter} ${selection.counts[item.id]}`).join(', ')}`;
  }

  return (
    <section className="feature chapter-card" aria-label={subject}>
      <div className="group">
        <div className="group__header">
          <label className="check">
            <input
              type="checkbox"
              aria-label={`Seleziona tutta la materia ${subject}`}
              checked={every}
              ref={(element) => { if (element) element.indeterminate = partial; }}
              onChange={() => selection.toggleSubject(items)}
            />
          </label>
          <button type="button" className="group__toggle" aria-expanded={open} onClick={() => selection.setOpen(subject, !open)}>
            <span className="group__text">
              <strong>{subject}</strong>
              <span className="caption">{text}</span>
            </span>
            {picked.length > 0 && <span className="pill pill--right">{mobile ? questions : `Domande: ${questions}`}</span>}
            <span aria-hidden="true">{open ? '▴' : '▾'}</span>
          </button>
        </div>
        {open && shown.map((item) => {
          const on = selection.counts[item.id] !== undefined;
          return (
            <div key={item.id} className="group__row">
              <label className="group__choice">
                <input type="checkbox" checked={on} onChange={() => selection.toggleChapter(item)} />
                <span className="group__text">
                  <span>{item.chapter}</span>
                  <span className="caption">{item.available} disponibili</span>
                </span>
              </label>
              {on && (
                <Stepper
                  item={item}
                  value={selection.counts[item.id]}
                  onStep={(delta) => selection.step(item, delta)}
                  onType={(value) => selection.setCount(item, value)}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function QuickCounts({ selection, withAll }) {
  const { min, max, sum } = selection;
  const values = QUICK.filter((n) => n >= min && n < max);
  if (withAll && max > 0) values.push(max);
  return values.map((n) => (
    <button key={n} type="button" className="chip" aria-pressed={sum === n} onClick={() => selection.spread(n)}>
      {n === max ? `Tutte (${n})` : n}
    </button>
  ));
}

function TotalInput({ selection }) {
  return (
    <input
      id="totale"
      type="text"
      inputMode="numeric"
      className="total-input"
      value={selection.total}
      disabled={!selection.chosen.length}
      onChange={(event) => selection.typeTotal(event.target.value)}
    />
  );
}

function MixedSetup({ chapters, selection, selected, mobile, onStart, onCancel }) {
  const searching = Boolean(selection.query.trim());
  const groups = groupBySubject(chapters)
    .map(({ subject, chapters: items }) => ({
      subject,
      items,
      shown: items.filter((item) => matchesSearch(item.chapter, selection.query)),
    }));
  const visible = groups.filter((group) => group.shown.length > 0);
  // All'inizio è aperta la materia da cui si arriva, altrimenti la prima.
  const first = groups.some((group) => group.subject === selected) ? selected : groups[0]?.subject;
  const { chosen, sum, problem } = selection;
  const start = (event) => {
    event.preventDefault();
    if (!problem) onStart();
  };

  return (
    <form className="mixed" onSubmit={start} noValidate>
      <div className="mixed__topics">
        <div className="mixed__title">
          <div>
            <h1>Quiz su più argomenti</h1>
            {!mobile && <span className="muted small">Scegli i capitoli e quante domande fare per ciascuno.</span>}
          </div>
          <button type="button" className="link" onClick={onCancel}>Torna alle materie</button>
        </div>
        <input
          type="search"
          aria-label="Cerca capitolo"
          placeholder="Cerca capitolo"
          value={selection.query}
          onChange={(event) => selection.search(event.target.value)}
          // Invio nella ricerca non deve avviare il quiz.
          onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }}
        />
        {visible.length === 0 && <p className="muted" role="status">Nessun capitolo trovato.</p>}
        {visible.map((group) => (
          <SubjectGroup
            key={group.subject}
            {...group}
            open={searching || (selection.open[group.subject] ?? group.subject === first)}
            mobile={mobile}
            selection={selection}
          />
        ))}
      </div>

      {mobile ? (
        <div className="mixed__bar">
          <div className="mixed__bar-row">
            <label htmlFor="totale">Totale</label>
            <TotalInput selection={selection} />
            <QuickCounts selection={selection} />
          </div>
          <p className="small message" aria-live="polite">{problem}</p>
          <button type="submit" className="button" disabled={Boolean(problem)}>
            {problem ? 'Inizia il quiz' : `Inizia il quiz (${sum} ${sum === 1 ? 'domanda' : 'domande'})`}
          </button>
        </div>
      ) : (
        <aside className="mixed__summary" aria-label="Il tuo quiz">
          <h2>Il tuo quiz</h2>
          <label htmlFor="totale">Domande in totale</label>
          <TotalInput selection={selection} />
          <div className="row" role="group" aria-label="Scelte rapide">
            <QuickCounts selection={selection} withAll />
          </div>
          <span className="caption">Il totale viene diviso in parti uguali. Poi puoi ritoccare ogni numero.</span>
          {chosen.length > 0 && (
            <ul className="mixed__list">
              {chosen.map((item) => (
                <li key={item.id}>
                  <span>{item.chapter}</span>
                  <strong>{selection.counts[item.id]}</strong>
                </li>
              ))}
            </ul>
          )}
          <p className="small message" aria-live="polite">{problem}</p>
          <button type="submit" className="button" disabled={Boolean(problem)}>Inizia il quiz</button>
        </aside>
      )}
    </form>
  );
}

export default MixedSetup;
