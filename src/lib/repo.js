import { chapterId } from './chapters';

// Le cartelle di src/data sono le materie, i file .json al loro interno i
// capitoli. Per aggiungerne uno basta copiare lì il file esportato dall'app.
const files = require.context('../data', true, /\.json$/);

const repoChapters = files.keys().map((key) => {
  const parts = key.replace(/^\.\//, '').replace(/\.json$/, '').normalize('NFC').split('/');
  const chapter = parts.pop();
  const content = files(key);
  return {
    id: chapterId(parts.join(' - ') || 'Altro', chapter),
    questions: Array.isArray(content) ? content : [],
  };
});

export default repoChapters;
