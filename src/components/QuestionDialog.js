import { useState } from 'react';
import Modal from './Modal';
import { LETTERS, MAX_OPTIONS, MIN_OPTIONS, buildQuestion, correctList, maxCorrect } from '../lib/questions';

const blank = () => ({ text: '', options: ['', '', '', ''], correct: [0] });

const fromQuestion = (item) => {
  const options = Array.isArray(item?.options) ? item.options.map(String) : [];
  while (options.length < MIN_OPTIONS) options.push('');
  return {
    text: String(item?.question || ''),
    options,
    // Le risposte corrette che non coincidono con nessuna opzione vanno scelte di nuovo.
    correct: correctList(item).map((answer) => options.indexOf(answer)).filter((i) => i >= 0),
  };
};

// La domanda appartiene sempre al capitolo da cui si apre la finestra.
// `question` presente: modifica. Assente: nuove domande, una dopo l'altra.
function QuestionDialog({ chapter, question, onSave, onClose }) {
  const editing = question !== undefined;
  const [form, setForm] = useState(() => (editing ? fromQuestion(question) : blank()));
  const [message, setMessage] = useState('');

  const change = (patch) => {
    setForm((current) => ({ ...current, ...patch }));
    setMessage('');
  };

  const removeOption = (index) => {
    const correct = form.correct.filter((i) => i !== index).map((i) => (i > index ? i - 1 : i));
    change({ options: form.options.filter((_, i) => i !== index), correct });
  };

  const toggleCorrect = (index) => {
    const { correct } = form;
    change({ correct: correct.includes(index) ? correct.filter((i) => i !== index) : [...correct, index] });
  };

  const submit = (event) => {
    event.preventDefault();
    let built;
    try {
      built = buildQuestion(form);
    } catch (e) {
      setMessage(e.message);
      return;
    }
    const count = onSave(built);
    if (!editing) {
      setForm(blank());
      setMessage(`Salvata. Domande nel capitolo: ${count}.`);
    }
  };

  return (
    <Modal title={editing ? 'Modifica domanda' : 'Nuova domanda'} onClose={onClose}>
      <p className="context">{chapter.subject} › {chapter.chapter}</p>
      <form className="stack" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="domanda">Domanda</label>
          <textarea id="domanda" rows="2" placeholder="Scrivi la domanda" value={form.text} onChange={(event) => change({ text: event.target.value })} />
        </div>
        <fieldset className="stack stack--tight">
          <legend>Risposte (da {MIN_OPTIONS} a {MAX_OPTIONS}): spunta tutte le risposte corrette</legend>
          {form.options.map((option, i) => (
            <div key={i} className="option-row">
              <label className="option-row__radio">
                <input
                  type="checkbox"
                  aria-label={`La risposta ${LETTERS[i] || i + 1} è corretta`}
                  checked={form.correct.includes(i)}
                  disabled={!form.correct.includes(i) && form.correct.length >= maxCorrect(form.options.length)}
                  onChange={() => toggleCorrect(i)}
                />
              </label>
              <input
                type="text"
                aria-label={`Risposta ${LETTERS[i] || i + 1}`}
                placeholder={`Risposta ${LETTERS[i] || i + 1}`}
                value={option}
                onChange={(event) => change({ options: form.options.map((value, n) => (n === i ? event.target.value : value)) })}
              />
              {form.options.length > MIN_OPTIONS && (
                <button type="button" className="icon-button" aria-label={`Rimuovi la risposta ${LETTERS[i] || i + 1}`} onClick={() => removeOption(i)}>×</button>
              )}
            </div>
          ))}
          {form.options.length < MAX_OPTIONS && (
            <button type="button" className="add-option" onClick={() => change({ options: [...form.options, ''] })}>Aggiungi risposta</button>
          )}
        </fieldset>
        <p className="message" aria-live="polite">{message}</p>
        <div className="row row--end">
          <button type="button" className="button button--outline" onClick={onClose}>{editing ? 'Annulla' : 'Fine'}</button>
          <button type="submit" className="button">{editing ? 'Salva modifiche' : 'Salva domanda'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default QuestionDialog;
