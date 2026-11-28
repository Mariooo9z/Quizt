import { percent } from '../lib/questions';

const date = (iso) => new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });

function Scores({ attempts }) {
  // I tentativi sono ordinati dal più recente: il primo di ogni materia è l'ultimo svolto.
  const names = [...new Set(attempts.map((attempt) => attempt.subject))];
  const perSubject = names.map((name) => {
    const mine = attempts.filter((attempt) => attempt.subject === name);
    return {
      name,
      last: percent(mine[0].correct, mine[0].total),
      best: Math.max(...mine.map((attempt) => percent(attempt.correct, attempt.total))),
      exact: mine[0].correct / mine[0].total,
    };
  });
  const average = perSubject.length
    ? Math.round((perSubject.reduce((sum, item) => sum + item.exact, 0) / perSubject.length) * 100)
    : 0;
  const correct = attempts.reduce((sum, attempt) => sum + attempt.correct, 0);
  const total = attempts.reduce((sum, attempt) => sum + attempt.total, 0);

  return (
    <>
      <div className="page-title">
        <h1>I tuoi punteggi</h1>
        <p>La media considera l’ultimo tentativo di ogni materia. I punteggi restano in questo browser.</p>
      </div>
      {attempts.length === 0 ? (
        <div className="empty">Nessun punteggio: completa un quiz per vederlo qui.</div>
      ) : (
        <>
          <div className="stats">
            <div className="card stat"><span className="muted small">Media</span><span className="score score--accent">{average}%</span></div>
            <div className="card stat"><span className="muted small">Quiz completati</span><span className="score">{attempts.length}</span></div>
            <div className="card stat"><span className="muted small">Risposte corrette</span><span className="score">{correct} su {total}</span></div>
          </div>
          <section className="card card--large stack">
            <h2 className="subtitle">Per materia</h2>
            {perSubject.map((item) => (
              <div key={item.name} className="stack stack--tight">
                <div className="row row--between">
                  <strong>{item.name}</strong>
                  <span className="muted small">Ultimo {item.last}% · Migliore {item.best}%</span>
                </div>
                <div className="progress" aria-hidden="true"><div style={{ width: `${item.last}%` }} /></div>
              </div>
            ))}
          </section>
          <section className="card card--large stack">
            <h2 className="subtitle">Cronologia</h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th scope="col">Data</th><th scope="col">Materia</th><th scope="col">Corrette</th><th scope="col">Punteggio</th></tr>
                </thead>
                <tbody>
                  {attempts.map((attempt, i) => (
                    <tr key={`${attempt.date}-${i}`}>
                      <td>{date(attempt.date)}</td>
                      <td>{attempt.subject}</td>
                      <td>{attempt.correct} su {attempt.total}</td>
                      <td>{percent(attempt.correct, attempt.total)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}

export default Scores;
