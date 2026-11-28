import { breakdown, distribute, drawMixedQuiz, summarize } from './mixedQuiz';

const q = (question) => ({ question, options: ['a', 'b'], correctAnswer: 'a' });
const chapter = (id, size) => ({
  id,
  available: size,
  questions: Array.from({ length: size }, (_, i) => q(`${id}-${i}`)),
});

test('divide il totale in parti uguali', () => {
  expect(distribute(9, [chapter('a', 10), chapter('b', 10)])).toEqual({ a: 5, b: 4 });
});

test('quello che un capitolo non può dare va agli altri', () => {
  expect(distribute(10, [chapter('a', 2), chapter('b', 20)])).toEqual({ a: 2, b: 8 });
  expect(distribute(99, [chapter('a', 2), chapter('b', 3)])).toEqual({ a: 2, b: 3 });
});

test('estrae il numero richiesto da ogni capitolo, senza doppioni', () => {
  const items = drawMixedQuiz([chapter('a', 5), chapter('b', 5)], { a: 2, b: '3' });
  expect(items.filter((item) => item.chapter === 'a')).toHaveLength(2);
  expect(items.filter((item) => item.chapter === 'b')).toHaveLength(3);
  expect(new Set(items.map((item) => item.question)).size).toBe(5);
});

test('calcola le risposte corrette per capitolo nell’ordine scelto', () => {
  const items = [{ ...q('1'), chapter: 'b' }, { ...q('2'), chapter: 'a' }, { ...q('3'), chapter: 'b' }];
  expect(breakdown(items, ['a', 'b', 'a'], ['a', 'b', 'c'])).toEqual([
    { chapter: 'a', correct: 0, total: 1 },
    { chapter: 'b', correct: 2, total: 2 },
  ]);
});

test('spiega perché il quiz non può partire', () => {
  const list = [chapter('a', 3)];
  expect(summarize(list, {}, null).problem).toBe('Scegli almeno un capitolo.');
  expect(summarize(list, { a: '4' }, null).problem).toContain('entro quelle disponibili');
  expect(summarize(list, { a: 3 }, '7').problem).toBe('Scegli un totale da 1 a 3.');
  expect(summarize(list, { a: 3 }, null)).toMatchObject({ problem: '', sum: 3 });
});
