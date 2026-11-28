import { act } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BACKUP_KEY, STORAGE_KEY } from './lib/storage';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const repo = [
  {
    name: 'Storia',
    questions: [
      { question: 'Primo imperatore?', options: ['Augusto', 'Nerone'], correctAnswer: 'Augusto' },
      { question: 'Caduta del Muro?', options: ['1985', '1989', '1991'], correctAnswer: '1989' },
      { question: 'Domanda rotta', options: ['A', 'B'], correctAnswer: 'C' },
    ],
  },
];

let container;
let root;

const mount = () => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOM.createRoot(container);
  act(() => root.render(<App repo={repo} />));
};

const unmount = () => {
  act(() => root.unmount());
  container.remove();
};

const buttons = () => [...container.querySelectorAll('button')];

const click = (label) => {
  const button = buttons().find((item) => (item.getAttribute('aria-label') || item.textContent).trim() === label);
  if (!button) throw new Error(`Pulsante non trovato: ${label}`);
  act(() => button.click());
};

// React legge il valore solo se impostato con il setter nativo.
const type = (selector, value) => {
  const field = container.querySelector(selector);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set;
  act(() => {
    setter.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

const text = () => container.textContent;
const stored = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));

const CORRECT = { 'Primo imperatore?': 'Augusto', 'Caduta del Muro?': '1989' };

const answerCurrent = () => {
  const question = container.querySelector('.question-panel p').textContent;
  const option = [...container.querySelectorAll('.answer')]
    .find((item) => item.querySelector('.answer__text').textContent === CORRECT[question]);
  act(() => option.click());
};

beforeEach(() => {
  window.localStorage.clear();
  mount();
});

afterEach(unmount);

test('un quiz esclude le domande non valide, mostra il risultato e salva il punteggio', () => {
  expect(text()).toContain('Domande: 2 · da correggere: 1');
  click('Inizia il quiz');
  click('Inizia il quiz');
  expect(text()).toContain('Domanda 1 di 2');
  answerCurrent();
  click('Prossima domanda');
  answerCurrent();
  click('Vedi il risultato');

  expect(text()).toContain('100%');
  expect(stored().attempts).toHaveLength(1);
  expect(stored().attempts[0]).toMatchObject({ subject: 'Storia', correct: 2, total: 2 });
});

test('a fine test si può ripetere o cambiare il numero di domande', () => {
  click('Inizia il quiz');
  click('Una domanda in meno');
  click('Inizia il quiz');
  answerCurrent();
  click('Vedi il risultato');

  click('Ripeti il test');
  expect(text()).toContain('Domanda 1 di 1');
  answerCurrent();
  click('Vedi il risultato');

  click('Cambia numero di domande');
  expect(container.querySelector('input[type="number"]').value).toBe('1');
});

test('una domanda nuova resta salvata dopo la ricarica', () => {
  click('Aggiungi domande');
  type('#materia', 'storia');
  type('#domanda', 'Scoperta dell’America?');
  type('input[aria-label="Risposta A"]', '1492');
  type('input[aria-label="Risposta B"]', '1500');
  click('Salva domanda');
  expect(text()).toContain('Salvata. Domande in Storia: 4.');

  unmount();
  mount();
  expect(text()).toContain('Domande: 3 · da correggere: 1');
  expect(text()).toContain('Modifiche da esportare');
  expect(stored().overrides.Storia.questions[3]).toEqual({
    question: 'Scoperta dell’America?',
    options: ['1492', '1500'],
    correctAnswer: '1492',
  });
});

test('modificando una domanda non valida bisogna scegliere la risposta corretta', () => {
  click('Domande');
  const edit = buttons().filter((item) => item.textContent === 'Modifica')[2];
  act(() => edit.click());
  click('Salva modifiche');
  expect(text()).toContain('Seleziona la risposta corretta.');

  act(() => container.querySelector('input[aria-label="La risposta B è quella corretta"]').click());
  click('Salva modifiche');
  expect(stored().overrides.Storia.questions[2].correctAnswer).toBe('B');
  expect(text()).not.toContain('Non compare nei quiz');
});

test('l’esportazione contiene tutte le domande, anche quelle da correggere', () => {
  click('Domande');
  click('Esporta');
  const content = JSON.parse(container.querySelector('textarea.code').value);
  expect(content).toEqual(repo[0].questions);
});

test('dati salvati illeggibili vengono conservati in una copia', () => {
  unmount();
  window.localStorage.setItem(STORAGE_KEY, '{rotto');
  mount();
  expect(text()).toContain('Non riesco a leggere i dati salvati');
  expect(window.localStorage.getItem(BACKUP_KEY)).toBe('{rotto');
});
