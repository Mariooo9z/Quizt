// Archivio ZIP senza compressione: bastano pochi file di testo, quindi non serve
// una libreria esterna.

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Campi in ordine, come coppie [valore, numero di byte], in little-endian.
function record(fields, ...tail) {
  const head = [];
  fields.forEach(([value, size]) => {
    for (let i = 0; i < size; i++) head.push((value >>> (8 * i)) & 0xff);
  });
  return join([Uint8Array.from(head), ...tail]);
}

function join(parts) {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  parts.forEach((part) => {
    result.set(part, offset);
    offset += part.length;
  });
  return result;
}

// `files`: [{ path, content }] con contenuto testuale.
export function createZip(files, date = new Date()) {
  const encoder = new TextEncoder();
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const UTF8_NAMES = 0x0800;

  const entries = [];
  const directory = [];
  let offset = 0;

  files.forEach(({ path, content }) => {
    const name = encoder.encode(path);
    const data = encoder.encode(content);
    // Campi comuni all'intestazione del file e alla voce dell'indice.
    const shared = [
      [20, 2], [UTF8_NAMES, 2], [0, 2], [time, 2], [day, 2],
      [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2],
    ];
    const entry = record([[0x04034b50, 4], ...shared], name, data);
    directory.push(record([
      [0x02014b50, 4],
      [0x031e, 2], // creato su Unix: i permessi qui sotto vengono rispettati
      ...shared,
      [0, 2], [0, 2], [0, 2],
      [(0o100644 << 16) >>> 0, 4],
      [offset, 4],
    ], name));
    entries.push(entry);
    offset += entry.length;
  });

  const index = join(directory);
  const end = record([
    [0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2],
    [index.length, 4], [offset, 4], [0, 2],
  ]);
  return join([...entries, index, end]);
}
