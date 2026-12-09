// Logica del quiz su più argomenti. `counts` è { idCapitolo: numeroDiDomande }.
import { drawQuiz, isAnswerCorrect, shuffle } from './questions';

export const DEFAULT_COUNT = 5;

// Divide il totale in parti uguali, senza superare le domande disponibili.
export function distribute(total, chapters) {
  const counts = Object.fromEntries(chapters.map((item) => [item.id, 0]));
  let left = Math.min(total, chapters.reduce((sum, item) => sum + item.available, 0));
  while (left > 0) {
    for (const item of chapters) {
      if (left > 0 && counts[item.id] < item.available) {
        counts[item.id] += 1;
        left -= 1;
      }
    }
  }
  return counts;
}

export function isValidCount(value, available) {
  const count = Number(value);
  return Number.isInteger(count) && count >= 1 && count <= available;
}

// Tutto ciò che si ricava dalla selezione: non viene salvato nello stato.
export function summarize(chapters, counts, typedTotal) {
  const chosen = chapters.filter((item) => counts[item.id] !== undefined);
  const sum = chosen.reduce((total, item) => total + (Number(counts[item.id]) || 0), 0);
  const min = chosen.length;
  const max = chosen.reduce((total, item) => total + item.available, 0);
  const typed = Number(typedTotal);

  let problem = '';
  if (!chosen.length) problem = 'Scegli almeno un capitolo.';
  else if (typedTotal !== null && !(Number.isInteger(typed) && typed >= min && typed <= max)) {
    problem = `Scegli un totale da ${min} a ${max}.`;
  } else if (!chosen.every((item) => isValidCount(counts[item.id], item.available))) {
    problem = 'Ogni capitolo deve avere almeno 1 domanda, entro quelle disponibili.';
  }
  return { chosen, sum, min, max, problem };
}

// Estrae le domande di ogni capitolo, le mescola insieme e ricorda da dove vengono.
export function drawMixedQuiz(chapters, counts, random = Math.random) {
  const items = chapters.flatMap((chapter) => (
    drawQuiz(chapter.questions, Number(counts[chapter.id]) || 0, random)
      .map((item) => ({ ...item, chapter: chapter.id }))
  ));
  return shuffle(items, random);
}

// Risposte corrette per capitolo, nell'ordine in cui i capitoli compaiono nella scelta.
export function breakdown(items, answers, order) {
  return order
    .map((chapter) => {
      const mine = items.map((item, i) => ({ item, i })).filter(({ item }) => item.chapter === chapter);
      return {
        chapter,
        correct: mine.filter(({ item, i }) => isAnswerCorrect(item, answers[i])).length,
        total: mine.length,
      };
    })
    .filter((part) => part.total > 0);
}
