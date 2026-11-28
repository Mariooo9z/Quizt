export const STORAGE_KEY = 'ripasso:v1';
export const BACKUP_KEY = `${STORAGE_KEY}:danneggiato`;

export const emptyData = () => ({ overrides: {}, attempts: [] });

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export function loadData() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { data: emptyData(), error: '' };
    const data = JSON.parse(raw);
    const overridesOk = isObject(data.overrides)
      && Object.values(data.overrides).every((item) => isObject(item) && (item.deleted || Array.isArray(item.questions)));
    if (!overridesOk || !Array.isArray(data.attempts)) throw new Error('formato');
    return { data, error: '' };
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
