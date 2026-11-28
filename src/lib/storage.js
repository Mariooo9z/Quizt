import { chapterId } from './chapters';

export const STORAGE_KEY = 'ripasso:v3';
// Formati precedenti: si leggono una volta e restano com'erano, per le versioni
// dell'app che li usano ancora.
export const PREVIOUS_STORAGE_KEY = 'ripasso:v2'; // senza quiz su più argomenti
export const OLD_STORAGE_KEY = 'ripasso:v1'; // senza materie
export const BACKUP_KEY = `${STORAGE_KEY}:danneggiato`;

// `subjects`: materie create nell'app, che esistono anche senza capitoli.
export const emptyData = () => ({ overrides: {}, attempts: [], subjects: [] });

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// Un tentativo riguarda un capitolo oppure, se misto, ha un risultato per ognuno.
const isAttempt = (item) => isObject(item) && (
  typeof item.chapter === 'string'
  || (Array.isArray(item.parts) && item.parts.every((part) => isObject(part) && typeof part.chapter === 'string'))
);

const isOldAttempt = (item) => isObject(item) && typeof item.subject === 'string';

function parse(raw, validAttempt) {
  const data = JSON.parse(raw);
  const overridesOk = isObject(data.overrides)
    && Object.values(data.overrides).every((item) => isObject(item) && (item.deleted || Array.isArray(item.questions)));
  const attemptsOk = Array.isArray(data.attempts) && data.attempts.every(validAttempt);
  const { subjects = [] } = data;
  const subjectsOk = Array.isArray(subjects) && subjects.every((name) => typeof name === 'string');
  if (!overridesOk || !attemptsOk || !subjectsOk) throw new Error('formato');
  return { ...data, subjects };
}

const RENAMED = { 'Farmacologia - appunti': 'Appunti', 'Farmacologia - libro': 'Libro' };

// Le vecchie "materie" diventano capitoli di Farmacologia.
function migrate({ overrides, attempts }) {
  const toId = (name) => chapterId('Farmacologia', RENAMED[name] || name);
  return {
    overrides: Object.fromEntries(Object.entries(overrides).map(([name, item]) => [toId(name), item])),
    attempts: attempts.map(({ subject, ...attempt }) => ({ chapter: toId(subject), ...attempt })),
    subjects: [],
  };
}

export function loadData() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) raw = window.localStorage.getItem(PREVIOUS_STORAGE_KEY);
    if (raw !== null) return { data: parse(raw, isAttempt), error: '' };
    raw = window.localStorage.getItem(OLD_STORAGE_KEY);
    if (raw !== null) return { data: migrate(parse(raw, isOldAttempt)), error: '' };
    return { data: emptyData(), error: '' };
  } catch (e) {
    // Conserva una copia prima che venga sovrascritta.
    if (raw !== null) {
      try {
        window.localStorage.setItem(BACKUP_KEY, raw);
      } catch (ignored) {
        // Lo spazio non è disponibile: resta il messaggio di errore.
      }
    }
    return { data: emptyData(), error: 'Non riesco a leggere i dati salvati in questo browser.' };
  }
}

export function saveData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}
