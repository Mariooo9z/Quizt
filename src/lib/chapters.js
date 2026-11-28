// I capitoli nascono dai file in src/data/<Materia>/<Capitolo>.json (il
// repository). Le modifiche fatte nell'app restano nel browser come
// "sostituzioni" di un capitolo, finché il file esportato non viene caricato
// nel repository. Ogni capitolo è identificato da "Materia/Capitolo".

export const chapterId = (subject, chapter) => `${subject}/${chapter}`;

export function splitId(id) {
  const at = id.indexOf('/');
  return at < 0
    ? { subject: 'Altro', chapter: id }
    : { subject: id.slice(0, at), chapter: id.slice(at + 1) };
}

export function fingerprint(questions) {
  const text = JSON.stringify(questions);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}-${hash.toString(36)}`;
}

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

const compare = (a, b) => a.localeCompare(b, 'it');

// status: 'repo' (uguale al file), 'local' (modificato qui), 'new' (solo qui),
// 'conflict' (modificato qui e nel repository).
export function resolveChapters(repo, overrides) {
  const found = [];
  const kept = {};
  const add = (id, questions, status) => found.push({ id, ...splitId(id), questions, status });

  repo.forEach(({ id, questions }) => {
    const local = has(overrides, id) ? overrides[id] : null;
    const current = fingerprint(questions);

    if (!local) {
      add(id, questions, 'repo');
    } else if (local.deleted) {
      // L'eliminazione vale finché il file nel repository non cambia.
      if (local.base === current) kept[id] = local;
      else add(id, questions, 'repo');
    } else if (fingerprint(local.questions) === current) {
      // Le modifiche sono arrivate nel repository: la copia locale non serve più.
      add(id, questions, 'repo');
    } else {
      kept[id] = local;
      add(id, local.questions, local.base === current ? 'local' : 'conflict');
    }
  });

  const inRepo = new Set(repo.map((item) => item.id));
  Object.keys(overrides).forEach((id) => {
    const local = overrides[id];
    if (inRepo.has(id) || local.deleted) return;
    kept[id] = local;
    add(id, local.questions, 'new');
  });

  found.sort((a, b) => compare(a.subject, b.subject) || compare(a.chapter, b.chapter));
  return { chapters: found, overrides: kept };
}

export function groupBySubject(chapters) {
  const groups = new Map();
  chapters.forEach((item) => {
    if (!groups.has(item.subject)) groups.set(item.subject, []);
    groups.get(item.subject).push(item);
  });
  return [...groups].map(([subject, items]) => ({ subject, chapters: items }));
}

// Confronto per le ricerche: senza distinguere maiuscole e accenti.
const plain = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const matchesSearch = (name, query) => plain(name).includes(plain(query));

// Materie ricavate dai capitoli, più quelle create nell'app e ancora vuote.
export function subjectNames(chapters, created) {
  return [...new Set([...chapters.map((item) => item.subject), ...created])].sort(compare);
}

const repoFingerprint = (repo, id) => {
  const file = repo.find((item) => item.id === id);
  return file ? fingerprint(file.questions) : null;
};

export function saveQuestions(overrides, repo, id, questions) {
  const previous = has(overrides, id) ? overrides[id] : null;
  const base = previous && !previous.deleted ? previous.base : repoFingerprint(repo, id);
  return { ...overrides, [id]: { questions, base } };
}

export function removeChapter(overrides, repo, id) {
  const base = repoFingerprint(repo, id);
  if (base) return { ...overrides, [id]: { deleted: true, base } };
  return discardChanges(overrides, id);
}

export function discardChanges(overrides, id) {
  const next = { ...overrides };
  delete next[id];
  return next;
}
