import { buildQuestion, correctList, isAnswerCorrect, questionProblem } from './questions';

const single = { question: 'q', options: ['a', 'b', 'c'], correctAnswer: 'a' };
const double = { question: 'q', options: ['a', 'b', 'c'], correctAnswer: 'a', correctAnswers: ['a', 'b'] };

test('correctList gestisce una o due risposte corrette', () => {
  expect(correctList(single)).toEqual(['a']);
  expect(correctList(double)).toEqual(['a', 'b']);
});

test('con due risposte corrette vanno scelte entrambe', () => {
  expect(isAnswerCorrect(single, 'a')).toBe(true);
  expect(isAnswerCorrect(single, 'b')).toBe(false);
  expect(isAnswerCorrect(double, ['b', 'a'])).toBe(true);
  expect(isAnswerCorrect(double, ['a', 'c'])).toBe(false);
  expect(isAnswerCorrect(double, 'a')).toBe(false);
});

test('questionProblem valida le risposte corrette multiple', () => {
  expect(questionProblem(double)).toBeNull();
  expect(questionProblem({ ...double, correctAnswers: ['a', 'x'] })).toMatch(/nessuna opzione/);
  expect(questionProblem({ ...double, correctAnswers: ['a', 'a'] })).toMatch(/ripetute/);
  expect(questionProblem({ ...double, correctAnswers: ['a', 'b', 'c'] })).toMatch(/sbagliata/);
});

test('buildQuestion produce il formato giusto', () => {
  const base = { text: 'q', options: ['a', 'b', 'c'] };
  expect(buildQuestion({ ...base, correct: [1] })).toEqual({ question: 'q', options: ['a', 'b', 'c'], correctAnswer: 'b' });
  expect(buildQuestion({ ...base, correct: [0, 2] })).toEqual({
    question: 'q', options: ['a', 'b', 'c'], correctAnswer: 'a', correctAnswers: ['a', 'c'],
  });
  expect(buildQuestion({ ...base, options: ['a', 'b', 'c', 'd'], correct: [0, 1, 2] }).correctAnswers).toEqual(['a', 'b', 'c']);
  expect(() => buildQuestion({ ...base, correct: [0, 1, 2] })).toThrow(/sbagliata/);
  expect(() => buildQuestion({ ...base, correct: [] })).toThrow(/Seleziona/);
});
