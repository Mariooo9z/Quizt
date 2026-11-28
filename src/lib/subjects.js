// Le materie nascono dai file in src/data (il repository). Le modifiche fatte
// nell'app restano nel browser come "sostituzioni" di una materia, finché il
// file esportato non viene caricato nel repository.

export function fingerprint(questions) {
  const text = JSON.stringify(questions);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}-${hash.toString(36)}`;
}

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

// status: 'repo' (uguale al file), 'local' (modificata qui), 'new' (solo qui),
// 'conflict' (modificata qui e nel repository).
export function resolveSubjects(repo, overrides) {
  const subjects = [];
  const kept = {};

  repo.forEach(({ name, questions }) => {
    const local = has(overrides, name) ? overrides[name] : null;
    const current = fingerprint(questions);
    const fromRepo = { name, questions, status: 'repo' };

    if (!local) {
      subjects.push(fromRepo);
    } else if (local.deleted) {
      // L'eliminazione vale finché il file nel repository non cambia.
      if (local.base === current) kept[name] = local;
      else subjects.push(fromRepo);
    } else if (fingerprint(local.questions) === current) {
      // Le modifiche sono arrivate nel repository: la copia locale non serve più.
      subjects.push(fromRepo);
    } else {
      kept[name] = local;
      subjects.push({ name, questions: local.questions, status: local.base === current ? 'local' : 'conflict' });
    }
  });

  const inRepo = new Set(repo.map((subject) => subject.name));
  Object.keys(overrides).forEach((name) => {
    const local = overrides[name];
    if (inRepo.has(name) || local.deleted) return;
    kept[name] = local;
    subjects.push({ name, questions: local.questions, status: 'new' });
  });

  subjects.sort((a, b) => a.name.localeCompare(b.name, 'it'));
  return { subjects, overrides: kept };
}

const repoFingerprint = (repo, name) => {
  const file = repo.find((subject) => subject.name === name);
  return file ? fingerprint(file.questions) : null;
};

export function saveQuestions(overrides, repo, name, questions) {
  const previous = has(overrides, name) ? overrides[name] : null;
  const base = previous && !previous.deleted ? previous.base : repoFingerprint(repo, name);
  return { ...overrides, [name]: { questions, base } };
}

export function removeSubject(overrides, repo, name) {
  const base = repoFingerprint(repo, name);
  if (base) return { ...overrides, [name]: { deleted: true, base } };
  return discardChanges(overrides, name);
}

export function discardChanges(overrides, name) {
  const next = { ...overrides };
  delete next[name];
  return next;
}
