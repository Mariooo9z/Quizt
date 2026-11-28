import {
  discardChanges, matchesSearch, removeChapter, resolveChapters, saveQuestions, subjectNames,
} from './chapters';

const ID = 'Farmacologia/Storia';
const q = (question) => ({ question, options: ['a', 'b'], correctAnswer: 'a' });
const repo = [{ id: ID, questions: [q('uno')] }];
const updated = [{ id: ID, questions: [q('uno'), q('dal repository')] }];

test('senza modifiche valgono i file del repository', () => {
  expect(resolveChapters(repo, {}).chapters).toEqual([
    { id: ID, subject: 'Farmacologia', chapter: 'Storia', questions: [q('uno')], status: 'repo' },
  ]);
});

test('una modifica locale prevale ed è segnalata', () => {
  const overrides = saveQuestions({}, repo, ID, [q('uno'), q('mia')]);
  expect(resolveChapters(repo, overrides).chapters[0]).toMatchObject({ status: 'local' });
});

test('la copia locale sparisce quando il repository la contiene', () => {
  const overrides = saveQuestions({}, repo, ID, updated[0].questions);
  const result = resolveChapters(updated, overrides);
  expect(result.chapters[0].status).toBe('repo');
  expect(result.overrides).toEqual({});
});

test('se cambia anche il repository nessuna delle due versioni va persa', () => {
  const overrides = saveQuestions({}, repo, ID, [q('mia')]);
  const result = resolveChapters(updated, overrides);
  expect(result.chapters[0]).toMatchObject({ status: 'conflict', questions: [q('mia')] });
  const discarded = discardChanges(result.overrides, ID);
  expect(resolveChapters(updated, discarded).chapters[0].questions).toEqual(updated[0].questions);
});

test('un conflitto resta tale dopo un’altra modifica', () => {
  const first = saveQuestions({}, repo, ID, [q('mia')]);
  const second = saveQuestions(first, updated, ID, [q('mia'), q('altra')]);
  expect(resolveChapters(updated, second).chapters[0].status).toBe('conflict');
});

test('un capitolo nuovo resta solo nel browser finché non è nel repository', () => {
  const overrides = saveQuestions({}, repo, 'Anatomia/Ossa', [q('mia')]);
  expect(resolveChapters(repo, overrides).chapters[0])
    .toMatchObject({ subject: 'Anatomia', chapter: 'Ossa', status: 'new' });
});

test('un capitolo eliminato torna solo se il suo file cambia', () => {
  const overrides = removeChapter({}, repo, ID);
  expect(resolveChapters(repo, overrides).chapters).toEqual([]);
  expect(resolveChapters(updated, overrides).chapters[0].status).toBe('repo');
});

test('eliminare un capitolo solo locale lo cancella', () => {
  const overrides = saveQuestions({}, repo, 'Anatomia/Ossa', [q('mia')]);
  expect(removeChapter(overrides, repo, 'Anatomia/Ossa')).toEqual({});
});

test('le ricerche ignorano maiuscole e accenti', () => {
  expect(matchesSearch('Fisiologìa', 'FISIOLOGIA')).toBe(true);
  expect(matchesSearch('Fisiologìa', 'anatomia')).toBe(false);
});

test('le materie vuote create nell’app compaiono insieme alle altre', () => {
  expect(subjectNames([{ subject: 'Farmacologia' }], ['Anatomia', 'Farmacologia']))
    .toEqual(['Anatomia', 'Farmacologia']);
});
