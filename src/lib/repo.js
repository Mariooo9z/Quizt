// Ogni file .json in src/data è una materia: il nome del file è il nome mostrato.
// Per aggiungerne una basta copiare qui il file esportato dall'app.
const files = require.context('../data', false, /\.json$/);

const repoSubjects = files.keys().map((key) => {
  const content = files(key);
  return {
    name: key.replace(/^\.\//, '').replace(/\.json$/, '').normalize('NFC'),
    questions: Array.isArray(content) ? content : [],
  };
});

export default repoSubjects;
