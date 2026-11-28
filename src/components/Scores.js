import { percent } from '../lib/questions';
import { groupBySubject, splitId } from '../lib/chapters';

const date = (iso, mobile) => new Date(iso).toLocaleDateString(
  'it-IT',
  mobile ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' },
);

function Scores({ attempts, mobile }) {
  // I tentativi sono ordinati dal più recente: il primo di ogni capitolo è l'ultimo svolto.
  const ids = [...new Set(attempts.map((attempt) => attempt.chapter))];
  const perChapter = ids.map((id) => {
    const mine = attempts.filter((attempt) => attempt.chapter === id);
    return {
      id,
      ...splitId(id),
      last: percent(mine[0].correct, mine[0].total),
      best: Math.max(...mine.map((attempt) => percent(attempt.correct, attempt.total))),
      exact: mine[0].correct / mine[0].total,
    };
  });
  const average = perChapter.length
    ? Math.round((perChapter.reduce((sum, item) => sum + item.exact, 0) / perChapter.length) * 100)
    : 0;
  const correct = attempts.reduce((sum, attempt) => sum + attempt.correct, 0);
  const total = attempts.reduce((sum, attempt) => sum + attempt.total, 0);

  return (
    <>
      <div className="page-title">
        <h1>I tuoi punteggi</h1>
        {!mobile && <p>La media considera l’ultimo tentativo di ogni capitolo. I punteggi restano in questo browser.</p>}
      </div>
      {attempts.length === 0 ? (
        <div className="empty">Nessun punteggio: completa un quiz per vederlo qui.</div>
      ) : (
        <>
          <div className="stats">
            <div className="card stat"><span className="muted small">Media</span><span className="score score--accent">{average}%</span></div>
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
                {attempts.map((attempt, i) => (
                  <li key={`${attempt.date}-${i}`}>
                    <span className="muted">{date(attempt.date, true)}</span>
                    <span className="history__name">{splitId(attempt.chapter).chapter}</span>
                    <span className="muted">{attempt.correct}/{attempt.total}</span>
                    <strong>{percent(attempt.correct, attempt.total)}%</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr><th scope="col">Data</th><th scope="col">Materia</th><th scope="col">Capitolo</th><th scope="col">Corrette</th><th scope="col">Punteggio</th></tr>
                  </thead>
                  <tbody>
                    {attempts.map((attempt, i) => (
                      <tr key={`${attempt.date}-${i}`}>
                        <td>{date(attempt.date)}</td>
                        <td>{splitId(attempt.chapter).subject}</td>
                        <td>{splitId(attempt.chapter).chapter}</td>
                        <td>{attempt.correct} su {attempt.total}</td>
                        <td>{percent(attempt.correct, attempt.total)}%</td>
                      </tr>
                    ))}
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
