export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 10;
export const LETTERS = 'ABCDEFGHIJ';

// Almeno una risposta deve restare sbagliata: il massimo dipende da quante opzioni ci sono.
export const maxCorrect = (optionCount) => Math.max(1, optionCount - 1);

// Le risposte corrette di una domanda: una (`correctAnswer`) o più (`correctAnswers`).
export const correctList = (item) => (
  Array.isArray(item?.correctAnswers) ? item.correctAnswers : [item?.correctAnswer]
);

// `answer` è un testo (risposta singola) o un elenco di testi (più corrette).
// Con più risposte corrette vanno scelte tutte, e nessun'altra.
export function isAnswerCorrect(item, answer) {
  const correct = correctList(item);
  const given = Array.isArray(answer) ? answer : [answer];
  return given.length === correct.length && correct.every((value) => given.includes(value));
}

// I nomi di materia e capitolo diventano cartella e file nel repository.
const FORBIDDEN_IN_NAME = /[/\\:*?"<>|]/;

const isText = (value) => typeof value === 'string' && value.trim() !== '';

// Restituisce il motivo per cui una domanda non è utilizzabile, oppure null.
export function questionProblem(item) {
  if (!item || !isText(item.question)) return 'Manca il testo della domanda.';
  const { options } = item;
  const correct = correctList(item);
  if (!Array.isArray(options) || !options.every(isText)) return 'Le risposte devono essere testi non vuoti.';
  if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) {
    return `Servono da ${MIN_OPTIONS} a ${MAX_OPTIONS} risposte.`;
  }
  if (new Set(options).size !== options.length) return 'Ci sono risposte ripetute.';
  if (correct.length > maxCorrect(options.length)) return 'Almeno una risposta deve essere sbagliata.';
  if (new Set(correct).size !== correct.length) return 'Le risposte corrette sono ripetute.';
  if (!correct.every((value) => options.includes(value))) return 'La risposta corretta non coincide con nessuna opzione.';
  return null;
}

export const validQuestions = (questions) => questions.filter((item) => !questionProblem(item));

// Costruisce una domanda dai campi del modulo. `correct` è l'elenco delle posizioni scelte (almeno 1).
export function buildQuestion({ text, options, correct }) {
  const question = text.trim();
  if (!question) throw new Error('Scrivi il testo della domanda.');
  const trimmed = options.map((option) => option.trim());
  const filled = trimmed.filter(Boolean);
  if (filled.length < MIN_OPTIONS) throw new Error('Servono almeno 2 risposte compilate.');
  if (new Set(filled).size !== filled.length) throw new Error('Ci sono risposte ripetute.');
  const answers = correct.map((index) => trimmed[index]).filter(Boolean);
  if (!answers.length) throw new Error('Seleziona la risposta corretta.');
  if (answers.length < correct.length) throw new Error('Una risposta corretta è vuota.');
  if (answers.length > maxCorrect(filled.length)) throw new Error('Almeno una risposta deve essere sbagliata.');
  if (answers.length === 1) return { question, options: filled, correctAnswer: answers[0] };
  return { question, options: filled, correctAnswer: answers[0], correctAnswers: answers };
}

export function nameProblem(name, missing) {
  const trimmed = name.trim();
  if (!trimmed) return missing;
  if (FORBIDDEN_IN_NAME.test(trimmed) || trimmed.startsWith('.')) {
    return 'I nomi non possono contenere / \\ : * ? " < > | né iniziare con un punto.';
  }
  return null;
}

export const exportFileName = (name) => `${name}.json`;

export const exportContent = (questions) => `${JSON.stringify(questions, null, 2)}\n`;

export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Estrae a caso `count` domande valide e mescola le risposte di ciascuna.
export function drawQuiz(questions, count, random = Math.random) {
  return shuffle(validQuestions(questions), random)
    .slice(0, count)
    .map((item) => ({ ...item, options: shuffle(item.options, random) }));
}

export const percent = (correct, total) => (total ? Math.round((correct / total) * 100) : 0);
