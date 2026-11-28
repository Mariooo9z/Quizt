import { percent } from '../lib/questions';
import { groupBySubject, splitId } from '../lib/chapters';

const date = (iso, mobile) => new Date(iso).toLocaleDateString(
  'it-IT',
  mobile ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' },
);

const chapterName = (id) => splitId(id).chapter;

// Materia e argomento di una voce della cronologia, di un capitolo o mista.
function describe(attempt) {
  if (!attempt.parts) {
    const { subject, chapter } = splitId(attempt.chapter);
    return { subject, title: chapter, detail: '' };
  }
  return {
    subject: [...new Set(attempt.parts.map((part) => splitId(part.chapter).subject))].join(', '),
    title: 'Quiz misto',
    detail: attempt.parts.map((part) => `${chapterName(part.chapter)} ${part.correct}/${part.total}`).join(', '),
  };
}

function Scores({ attempts, mobile }) {
  // I quiz misti contano nei totali, non nel punteggio dei singoli capitoli.
  const single = attempts.filter((attempt) => attempt.chapter);
  // I tentativi sono ordinati dal più recente: il primo di ogni capitolo è l'ultimo svolto.
  const ids = [...new Set(single.map((attempt) => attempt.chapter))];
  const perChapter = ids.map((id) => {
    const mine = single.filter((attempt) => attempt.chapter === id);
    return {
      id,
      ...splitId(id),
      last: percent(mine[0].correct, mine[0].total),
      best: Math.max(...mine.map((attempt) => percent(attempt.correct, attempt.total))),
      exact: mine[0].correct / mine[0].total,
    };
  });
  const average = perChapter.length
    ? `${Math.round((perChapter.reduce((sum, item) => sum + item.exact, 0) / perChapter.length) * 100)}%`
    : '—';
  const correct = attempts.reduce((sum, attempt) => sum + attempt.correct, 0);
  const total = attempts.reduce((sum, attempt) => sum + attempt.total, 0);

  return (
    <>
      <div className="page-title">
        <h1>I tuoi punteggi</h1>
        {!mobile && <p>La media considera l’ultimo tentativo di ogni capitolo, esclusi i quiz misti. I punteggi restano in questo browser.</p>}
      </div>
      {attempts.length === 0 ? (
        <div className="empty">Nessun punteggio: completa un quiz per vederlo qui.</div>
      ) : (
        <>
          <div className="stats">
            <div className="card stat"><span className="muted small">Media</span><span className="score score--accent">{average}</span></div>
            <div className="card stat"><span className="muted small">{mobile ? 'Quiz' : 'Quiz completati'}</span><span className="score">{attempts.length}</span></div>
            <div className="card stat"><span className="muted small">{mobile ? 'Corrette' : 'Risposte corrette'}</span><span className="score">{correct}/{total}</span></div>
          </div>
          {groupBySubject(perChapter).map((group) => (
            <section key={group.subject} className="card card--large stack">
              <h2 className="subtitle">{group.subject}</h2>
              {group.chapters.map((item) => (
                <div key={item.id} className="stack stack--tight">
                  <div className="row row--between">
                    <strong>{item.chapter}</strong>
                    <span className="muted small">Ultimo {item.last}% · Migliore {item.best}%</span>
                  </div>
                  <div className="progress" aria-hidden="true"><div style={{ width: `${item.last}%` }} /></div>
                </div>
              ))}
            </section>
          ))}
          <section className="card card--large stack">
            <h2 className="subtitle">Cronologia</h2>
            {mobile ? (
              <ul className="history">
                {attempts.map((attempt, i) => {
                  const entry = describe(attempt);
                  return (
                    <li key={`${attempt.date}-${i}`}>
                      <span className="muted">{date(attempt.date, true)}</span>
                      <span className="history__name">
                        {entry.title}
                        {entry.detail && <span className="caption history__detail">{entry.detail}</span>}
                      </span>
                      <span className="muted">{attempt.correct}/{attempt.total}</span>
                      <strong>{percent(attempt.correct, attempt.total)}%</strong>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr><th scope="col">Data</th><th scope="col">Materia</th><th scope="col">Capitolo</th><th scope="col">Corrette</th><th scope="col">Punteggio</th></tr>
                  </thead>
                  <tbody>
                    {attempts.map((attempt, i) => {
                      const entry = describe(attempt);
                      return (
                        <tr key={`${attempt.date}-${i}`}>
                          <td>{date(attempt.date)}</td>
                          <td>{entry.subject}</td>
                          <td>
                            {entry.title}
                            {entry.detail && <span className="caption history__detail">{entry.detail}</span>}
                          </td>
                          <td>{attempt.correct} su {attempt.total}</td>
                          <td>{percent(attempt.correct, attempt.total)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}

export default Scores;
