import { TextEncoder } from 'util';
import { filePath, pendingChanges, zipFiles, zipName } from './changes';
import { crc32, createZip } from './zip';

// jsdom non fornisce TextEncoder, i browser sì.
global.TextEncoder = TextEncoder;

const question = { question: 'q', options: ['a', 'b'], correctAnswer: 'a' };
const item = (id, status) => {
  const [subject, chapter] = id.split('/');
  return { id, subject, chapter, status, questions: [question] };
};

test('raccoglie capitoli nuovi, modificati, eliminati e materie vuote', () => {
  const chapters = [item('A/nuovo', 'new'), item('A/modificato', 'local'), item('A/invariato', 'repo'), item('A/conflitto', 'conflict')];
  const changes = pendingChanges(chapters, { 'A/tolto': { deleted: true } }, ['A', 'Vuota']);
  expect(changes.changed.map((c) => c.chapter)).toEqual(['nuovo', 'modificato']);
  expect(changes.conflicts.map((c) => c.chapter)).toEqual(['conflitto']);
  expect(changes.deleted.map(filePath)).toEqual(['src/data/A/tolto.json']);
  expect(changes.emptySubjects).toEqual(['Vuota']);
  expect(changes.count).toBe(4);
});

test('i file dello ZIP stanno nella cartella della materia', () => {
  const [file] = zipFiles([item('Anatomia/Ossa', 'new')]);
  expect(file.path).toBe('src/data/Anatomia/Ossa.json');
  expect(JSON.parse(file.content)).toEqual([question]);
});

test('il nome dello ZIP contiene data e ora', () => {
  expect(zipName(new Date(2026, 10, 28, 9, 5, 7))).toBe('ripasso-modifiche-20261128-090507.zip');
});

test('crea un archivio con indice e controllo di integrità', () => {
  expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  const zip = createZip([{ path: 'a.json', content: '[]' }, { path: 'b.json', content: '[]' }]);
  const view = new DataView(zip.buffer);
  expect(view.getUint32(0, true)).toBe(0x04034b50);
  const end = zip.length - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  expect(view.getUint16(end + 10, true)).toBe(2);
  expect(view.getUint32(view.getUint32(end + 16, true), true)).toBe(0x02014b50);
});
