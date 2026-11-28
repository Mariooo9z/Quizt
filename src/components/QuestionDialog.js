import { useState } from 'react';
import Modal from './Modal';
import { LETTERS, MAX_OPTIONS, MIN_OPTIONS, buildQuestion, subjectNameProblem } from '../lib/questions';

const blank = () => ({ text: '', options: ['', '', '', ''], correct: 0 });

const fromQuestion = (item) => {
  const options = Array.isArray(item?.options) ? item.options.map(String) : [];
  while (options.length < MIN_OPTIONS) options.push('');
  return {
    text: String(item?.question || ''),
    options,
    // -1 se la risposta corretta non coincide con nessuna: va scelta di nuovo.
    correct: options.indexOf(item?.correctAnswer),
  };
};

// `question` presente: modifica. Assente: nuove domande, una dopo l'altra.
function QuestionDialog({ question, initialSubject, subjectNames, onSave, onClose }) {
  const editing = question !== undefined;
  const [subject, setSubject] = useState(initialSubject);
  const [form, setForm] = useState(() => (editing ? fromQuestion(question) : blank()));
  const [message, setMessage] = useState('');

  const change = (patch) => {
    setForm((current) => ({ ...current, ...patch }));
    setMessage('');
  };

  const removeOption = (index) => {
    let { correct } = form;
    if (correct === index) correct = -1;
    else if (correct > index) correct -= 1;
    change({ options: form.options.filter((_, i) => i !== index), correct });
  };

  const submit = (event) => {
    event.preventDefault();
    const nameProblem = editing ? null : subjectNameProblem(subject);
    if (nameProblem) {
      setMessage(nameProblem);
      return;
    }
    let built;
    try {
      built = buildQuestion(form);
    } catch (e) {
      setMessage(e.message);
      return;
    }
    const saved = onSave(subject.trim(), built);
    if (!editing) {
      setSubject(saved.name);
      setForm(blank());
      setMessage(`Salvata. Domande in ${saved.name}: ${saved.count}.`);
    }
  };

  return (
    <Modal title={editing ? 'Modifica domanda' : 'Aggiungi domande'} onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        {!editing && (
          <div className="field">
            <label htmlFor="materia">Materia</label>
            <input id="materia" type="text" maxLength={80} placeholder="Per esempio: Geografia" value={subject} onChange={(event) => { setSubject(event.target.value); setMessage(''); }} />
            <div className="row">
              {subjectNames.map((name) => (
                <button key={name} type="button" className="utility-button" onClick={() => { setSubject(name); setMessage(''); }}>{name}</button>
              ))}
            </div>
          </div>
        )}
        <div className="field">
          <label htmlFor="domanda">Domanda</label>
          <textarea id="domanda" rows="2" placeholder="Scrivi la domanda" value={form.text} onChange={(event) => change({ text: event.target.value })} />
        </div>
        <fieldset className="stack stack--tight">
          <legend>Risposte (da {MIN_OPTIONS} a {MAX_OPTIONS}): seleziona quella corretta</legend>
          {form.options.map((option, i) => (
            <div key={i} className="option-row">
              <label className="option-row__radio">
                <input
                  type="radio"
                  name="corretta"
                  aria-label={`La risposta ${LETTERS[i] || i + 1} è quella corretta`}
                  checked={form.correct === i}
                  onChange={() => change({ correct: i })}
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
