import { splitId } from './chapters';
import { exportContent, exportFileName } from './questions';

export const filePath = ({ subject, chapter }) => `src/data/${subject}/${exportFileName(chapter)}`;

// Che cosa c'è nel browser e non ancora nel repository.
export function pendingChanges(chapters, overrides, createdSubjects) {
  const changed = chapters.filter((item) => item.status === 'new' || item.status === 'local');
  // Modificati anche nel repository: esclusi dallo ZIP per non sovrascrivere senza controllo.
  const conflicts = chapters.filter((item) => item.status === 'conflict');
  const deleted = Object.keys(overrides)
    .filter((id) => overrides[id].deleted)
    .map((id) => ({ id, ...splitId(id) }));
  const emptySubjects = createdSubjects.filter((name) => !chapters.some((item) => item.subject === name));
  return { changed, conflicts, deleted, emptySubjects, count: changed.length + conflicts.length + deleted.length };
}

export const zipFiles = (changed) => changed.map((item) => ({
  path: filePath(item),
  content: exportContent(item.questions),
}));

// L'orario nel nome evita che il browser aggiunga "(1)" e si estragga un file vecchio.
export function zipName(date) {
  const two = (value) => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}`;
  const time = `${two(date.getHours())}${two(date.getMinutes())}${two(date.getSeconds())}`;
  return `ripasso-modifiche-${day}-${time}.zip`;
}
