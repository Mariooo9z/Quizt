import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { TextEncoder } from 'util';
import App from './App';
import { BACKUP_KEY, OLD_STORAGE_KEY, STORAGE_KEY } from './lib/storage';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// jsdom non fornisce TextEncoder, i browser sì.
global.TextEncoder = TextEncoder;

const repo = [
  {
    id: 'Farmacologia/Storia',
    questions: [
      { question: 'Primo imperatore?', options: ['Augusto', 'Nerone'], correctAnswer: 'Augusto' },
      { question: 'Caduta del Muro?', options: ['1985', '1989', '1991'], correctAnswer: '1989' },
      { question: 'Domanda rotta', options: ['A', 'B'], correctAnswer: 'C' },
    ],
  },
  {
    id: 'Anatomia/Ossa',
    questions: [{ question: 'Osso del braccio?', options: ['Omero', 'Femore'], correctAnswer: 'Omero' }],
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

const remount = () => {
  unmount();
  mount();
};

// jsdom non ha matchMedia: lo si simula per provare il layout da telefono.
const asPhone = () => {
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  remount();
};

const buttons = (scope = container) => [...scope.querySelectorAll('button')];

const click = (label, scope) => {
  const button = buttons(scope).find((item) => (item.getAttribute('aria-label') || item.textContent).trim() === label);
  if (!button) throw new Error(`Pulsante non trovato: ${label}`);
  act(() => button.click());
};

const area = (label) => container.querySelector(`[aria-label="${label}"]`);

const subjectButtons = () => [...container.querySelectorAll('.subject-item')];

const choose = (name) => {
  act(() => subjectButtons().find((item) => item.firstChild.textContent === name).click());
};

// React legge il valore solo se impostato con il setter nativo.
const type = (selector, value) => {
  const field = container.querySelector(selector);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set;
  act(() => {
    setter.call(field, value);
    field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
};

const text = () => container.textContent;
const stored = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));
const chapterTitles = () => [...container.querySelectorAll('article h2, article h3')].map((item) => item.textContent);

const createSubject = (name) => {
  click('+ Nuova materia');
  type('input[aria-label="Nome della nuova materia"]', name);
  click('Crea materia');
};

const writeQuestion = (question, first, second) => {
  type('#domanda', question);
  type('input[aria-label="Risposta A"]', first);
  type('input[aria-label="Risposta B"]', second);
  click('Salva domanda');
};

const CORRECT = { 'Primo imperatore?': 'Augusto', 'Caduta del Muro?': '1989' };

const answerCurrent = () => {
  const question = container.querySelector('.question-panel p').textContent;
  const option = [...container.querySelectorAll('.answer')]
    .find((item) => item.querySelector('.answer__text').textContent === CORRECT[question]);
  act(() => option.click());
};

beforeEach(() => {
  window.localStorage.clear();
  delete window.matchMedia;
  mount();
});

afterEach(unmount);

test('le materie stanno a lato e mostrano i capitoli di quella scelta', () => {
  expect(subjectButtons().map((item) => item.firstChild.textContent)).toEqual(['Anatomia', 'Farmacologia']);
  expect(chapterTitles()).toEqual(['Ossa']);
  choose('Farmacologia');
  expect(chapterTitles()).toEqual(['Storia']);
});

test('si può cercare per materia e per capitolo', () => {
  type('input[aria-label="Cerca materia"]', 'farma');
  expect(chapterTitles()).toEqual(['Storia']);
  type('input[aria-label="Cerca capitolo"]', 'oss');
  expect(text()).toContain('Nessun capitolo trovato.');
  type('input[aria-label="Cerca materia"]', 'zzz');
  expect(text()).toContain('Nessuna materia trovata.');
});

test('materia, capitolo e domanda si creano ognuno nel proprio contesto', () => {
  createSubject('Chimica');
  expect(text()).toContain('Questa materia non ha ancora capitoli.');

  click('+ Nuovo capitolo');
  type('input[aria-label="Nome del nuovo capitolo"]', 'Legami');
  click('Crea capitolo');
  expect(chapterTitles()).toEqual(['Legami']);
  expect(area('Legami').textContent).toContain('Domande: 0');

  click('Aggiungi domanda a Legami');
  expect(container.querySelector('.context').textContent).toBe('Chimica › Legami');
  writeQuestion('Legame dell’acqua?', 'Covalente', 'Ionico');
  expect(text()).toContain('Salvata. Domande nel capitolo: 1.');

  remount();
  choose('Chimica');
  expect(area('Legami').textContent).toContain('Domande: 1');
  expect(stored().overrides['Chimica/Legami'].questions).toHaveLength(1);
});

test('una materia vuota resta dopo la ricarica e si può eliminare', () => {
  createSubject('Chimica');
  remount();
  choose('Chimica');
  click('Elimina materia');
  expect(stored().subjects).toEqual([]);
  expect(text()).not.toContain('Chimica');
});

test('i nomi doppi o non validi vengono rifiutati', () => {
  createSubject('anatomia');
  expect(text()).toContain('Questa materia esiste già.');
  type('input[aria-label="Nome della nuova materia"]', 'a/b');
  click('Crea materia');
  expect(text()).toContain('I nomi non possono contenere');
  click('Annulla');

  click('+ Nuovo capitolo');
  type('input[aria-label="Nome del nuovo capitolo"]', 'OSSA');
  click('Crea capitolo');
  expect(text()).toContain('Questo capitolo esiste già.');
});

test('eliminare un capitolo non cancella le materie create', () => {
  createSubject('Chimica');
  choose('Anatomia');
  click('Opzioni per Ossa');
  click('Elimina');
  click('Sì, elimina');
  expect(stored().subjects).toEqual(['Chimica']);
  expect(stored().overrides['Anatomia/Ossa'].deleted).toBe(true);
});

test('un quiz esclude le domande non valide, mostra il risultato e salva il punteggio', () => {
  choose('Farmacologia');
  expect(text()).toContain('Domande: 2 · da correggere: 1');
  click('Inizia', area('Storia'));
  click('Inizia il quiz');
  expect(text()).toContain('domanda 1 di 2');
  answerCurrent();
  click('Prossima domanda');
  answerCurrent();
  click('Vedi il risultato');

  expect(text()).toContain('100%');
  expect(stored().attempts).toHaveLength(1);
  expect(stored().attempts[0]).toMatchObject({ chapter: 'Farmacologia/Storia', correct: 2, total: 2 });
});

test('l’esito di una risposta si vede dal bordo, senza etichette', () => {
  choose('Farmacologia');
  click('Inizia', area('Storia'));
  click('Inizia il quiz');
  const question = container.querySelector('.question-panel p').textContent;
  const wrong = [...container.querySelectorAll('.answer')]
    .find((item) => item.querySelector('.answer__text').textContent !== CORRECT[question]);
  act(() => wrong.click());

  expect(container.querySelectorAll('.answer--right')).toHaveLength(1);
  expect(container.querySelectorAll('.answer--wrong')).toHaveLength(1);
  expect(container.querySelectorAll('.answer__mark')).toHaveLength(2);
  expect(container.querySelector('.answers').textContent).not.toMatch(/Corretta|Sbagliata/);
  expect(wrong.getAttribute('aria-label')).toContain('sbagliata');
});

test('a fine test si può ripetere o cambiare il numero di domande', () => {
  choose('Farmacologia');
  click('Inizia', area('Storia'));
  click('Una domanda in meno');
  click('Inizia il quiz');
  answerCurrent();
  click('Vedi il risultato');

  click('Ripeti il test');
  expect(text()).toContain('domanda 1 di 1');
  answerCurrent();
  click('Vedi il risultato');

  click('Cambia numero di domande');
  expect(container.querySelector('input[type="number"]').value).toBe('1');
});

test('modificando una domanda non valida bisogna scegliere la risposta corretta', () => {
  choose('Farmacologia');
  click('Opzioni per Storia');
  click('Vedi domande');
  const edit = buttons().filter((item) => item.textContent === 'Modifica')[2];
  act(() => edit.click());
  click('Salva modifiche');
  expect(text()).toContain('Seleziona la risposta corretta.');

  act(() => container.querySelector('input[aria-label="La risposta B è quella corretta"]').click());
  click('Salva modifiche');
  expect(stored().overrides['Farmacologia/Storia'].questions[2].correctAnswer).toBe('B');
  expect(text()).not.toContain('Non compare nei quiz');
});

test('l’esportazione contiene tutte le domande, anche quelle da correggere', () => {
  choose('Farmacologia');
  click('Opzioni per Storia');
  click('Vedi domande');
  click('Esporta');
  const content = JSON.parse(container.querySelector('textarea.code').value);
  expect(content).toEqual(repo[0].questions);
  expect(text()).toContain('src/data/Farmacologia');
});

test('su telefono si aggiunge dal punto interessato e il menu ha tre voci', () => {
  asPhone();
  expect(container.querySelectorAll('.tabbar__item')).toHaveLength(3);

  click('Aggiungi domanda a Ossa');
  expect(container.querySelector('.context').textContent).toBe('Anatomia › Ossa');
  click('Fine');

  createSubject('Chimica');
  click('Nuovo capitolo in Chimica');
  type('input[aria-label="Nome del nuovo capitolo"]', 'Legami');
  click('Crea capitolo');
  expect(area('Chimica').textContent).toContain('Legami');
});

test('su telefono si avvia il quiz dalla scheda', () => {
  asPhone();
  click('Inizia', area('Storia'));
  expect(text()).toContain('A quante domande vuoi rispondere?');
  click('Inizia il quiz');
  expect(container.querySelector('.tabbar')).toBeNull();
  click('Esci dal quiz');

  click('Domande', container.querySelector('.tabbar'));
  type('select', 'Anatomia');
  act(() => container.querySelector('.question__toggle').click());
  expect(text()).toContain('Omero');
});

test('su telefono un capitolo si elimina dalla sezione Domande', () => {
  asPhone();
  click('Domande', container.querySelector('.tabbar'));
  click('Elimina capitolo');
  click('Sì, elimina');
  expect(stored().overrides['Anatomia/Ossa'].deleted).toBe(true);
});

const findButton = (start) => buttons().find((item) => item.textContent.startsWith(start));

const addChapter = (opener = '+ Nuovo capitolo') => {
  createSubject('Chimica');
  click(opener);
  type('input[aria-label="Nome del nuovo capitolo"]', 'Legami');
  click('Crea capitolo');
};

test('le modifiche si esportano tutte insieme in uno ZIP', () => {
  expect(findButton('Esporta modifiche')).toBeUndefined();
  addChapter();
  createSubject('Vuota');
  choose('Farmacologia');
  click('Opzioni per Storia');
  click('Elimina');
  click('Sì, elimina');

  click('Esporta modifiche (2)');
  expect(text()).toContain('src/data/Chimica/Legami.json');
  expect(text()).toContain('src/data/Farmacologia/Storia.json');
  expect(text()).toContain('Non incluse perché senza capitoli: Vuota');
  expect(container.querySelector('.command').textContent).toMatch(/^unzip -o ~\/Downloads\/ripasso-modifiche-\d{8}-\d{6}\.zip -d \.$/);

  const create = jest.fn(() => 'blob:prova');
  URL.createObjectURL = create;
  URL.revokeObjectURL = jest.fn();
  const open = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  click('Scarica ZIP');
  expect(create.mock.calls[0][0].type).toBe('application/zip');
  expect(open).toHaveBeenCalled();
  open.mockRestore();
});

test('su telefono il pulsante di esportazione sta nella schermata Materie', () => {
  asPhone();
  expect(findButton('Esporta (')).toBeUndefined();
  addChapter('Nuovo capitolo in Chimica');
  click('Esporta (1)');
  expect(text()).toContain('Chimica / Legami');
});

test('i dati salvati prima delle materie vengono recuperati', () => {
  unmount();
  window.localStorage.clear();
  const old = JSON.stringify({
    overrides: { Genetica: { base: null, questions: repo[1].questions } },
    attempts: [{ subject: 'Genetica', date: '2026-11-28T10:00:00.000Z', correct: 1, total: 1 }],
  });
  window.localStorage.setItem(OLD_STORAGE_KEY, old);
  mount();
  choose('Farmacologia');
  expect(area('Genetica').textContent).toContain('100%');
  expect(stored().attempts[0].chapter).toBe('Farmacologia/Genetica');
  expect(window.localStorage.getItem(OLD_STORAGE_KEY)).toBe(old);
});

test('i dati salvati senza l’elenco delle materie restano leggibili', () => {
  unmount();
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ overrides: {}, attempts: [] }));
  mount();
  expect(text()).not.toContain('Non riesco a leggere');
  expect(stored().subjects).toEqual([]);
});

test('dati salvati illeggibili vengono conservati in una copia', () => {
  unmount();
  window.localStorage.setItem(STORAGE_KEY, '{rotto');
  mount();
  expect(text()).toContain('Non riesco a leggere i dati salvati');
  expect(window.localStorage.getItem(BACKUP_KEY)).toBe('{rotto');
});
