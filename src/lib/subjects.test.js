import { discardChanges, removeSubject, resolveSubjects, saveQuestions } from './subjects';

const q = (question) => ({ question, options: ['a', 'b'], correctAnswer: 'a' });
const repo = [{ name: 'Storia', questions: [q('uno')] }];
const updated = [{ name: 'Storia', questions: [q('uno'), q('dal repository')] }];

test('senza modifiche valgono i file del repository', () => {
  expect(resolveSubjects(repo, {}).subjects).toEqual([{ ...repo[0], status: 'repo' }]);
});

test('una modifica locale prevale ed è segnalata', () => {
  const overrides = saveQuestions({}, repo, 'Storia', [q('uno'), q('mia')]);
  expect(resolveSubjects(repo, overrides).subjects[0]).toMatchObject({ status: 'local' });
});

test('la copia locale sparisce quando il repository la contiene', () => {
  const overrides = saveQuestions({}, repo, 'Storia', updated[0].questions);
  const result = resolveSubjects(updated, overrides);
  expect(result.subjects[0].status).toBe('repo');
  expect(result.overrides).toEqual({});
});

test('se cambia anche il repository nessuna delle due versioni va persa', () => {
  const overrides = saveQuestions({}, repo, 'Storia', [q('mia')]);
  const result = resolveSubjects(updated, overrides);
  expect(result.subjects[0]).toMatchObject({ status: 'conflict', questions: [q('mia')] });
  const discarded = discardChanges(result.overrides, 'Storia');
  expect(resolveSubjects(updated, discarded).subjects[0].questions).toEqual(updated[0].questions);
});

test('un conflitto resta tale dopo un’altra modifica', () => {
  const first = saveQuestions({}, repo, 'Storia', [q('mia')]);
  const second = saveQuestions(first, updated, 'Storia', [q('mia'), q('altra')]);
  expect(resolveSubjects(updated, second).subjects[0].status).toBe('conflict');
});

test('una materia nuova resta solo nel browser finché non è nel repository', () => {
  const overrides = saveQuestions({}, repo, 'Geografia', [q('mia')]);
  expect(resolveSubjects(repo, overrides).subjects[0]).toMatchObject({ name: 'Geografia', status: 'new' });
});

test('una materia eliminata torna solo se il suo file cambia', () => {
  const overrides = removeSubject({}, repo, 'Storia');
  expect(resolveSubjects(repo, overrides).subjects).toEqual([]);
  expect(resolveSubjects(updated, overrides).subjects[0].status).toBe('repo');
});

test('eliminare una materia solo locale la cancella', () => {
  const overrides = saveQuestions({}, repo, 'Geografia', [q('mia')]);
  expect(removeSubject(overrides, repo, 'Geografia')).toEqual({});
});
