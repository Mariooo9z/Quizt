import { useState } from 'react';
import Modal from './Modal';
import { filePath, zipFiles, zipName } from '../lib/changes';
import { createZip } from '../lib/zip';
import { downloadFile } from '../lib/download';
import { splitId } from '../lib/chapters';

const KIND = { new: 'Nuovo', local: 'Modificato', conflict: 'In conflitto' };

function ExportChangesDialog({ changes, mobile, onClose }) {
  const { changed, conflicts, deleted, emptySubjects } = changes;
  // Il nome è fissato all'apertura, così coincide con quello del comando mostrato.
  const [fileName] = useState(() => zipName(new Date()));
  const [message, setMessage] = useState('');

  // Su telefono si mostra "Materia / Capitolo", su computer il percorso del file.
  const label = (item) => {
    const names = item.subject ? item : splitId(item.id);
    return mobile ? `${names.subject} / ${names.chapter}` : filePath(names);
  };

  const download = () => {
    try {
      downloadFile(createZip(zipFiles(changed)), fileName, 'application/zip');
      setMessage(`Download di ${fileName} avviato.`);
    } catch (e) {
      setMessage('Non riesco a creare lo ZIP: esporta i capitoli uno alla volta dalla sezione Domande.');
    }
  };

  const listed = [...changed, ...conflicts];

  return (
    <Modal title="Esporta modifiche" onClose={onClose}>
      <p className="muted small">Un solo file ZIP con le cartelle già pronte.</p>
      {listed.length > 0 && (
        <ul className="changes">
          {listed.map((item) => (
            <li key={item.id}>
              <strong className="changes__path">{label(item)}</strong>
              <span className="muted">Domande: {item.questions.length}</span>
              <span className="badge">{KIND[item.status]}</span>
            </li>
          ))}
        </ul>
      )}
      {conflicts.length > 0 && (
        <p className="warning">
          I capitoli “in conflitto” sono cambiati anche nel repository e non entrano nello ZIP.
          Controllali ed esportali uno alla volta dalla sezione Domande.
        </p>
      )}
      {deleted.length > 0 && (
        <div className="warning">
          Da cancellare a mano nel repository:
          <ul>
            {deleted.map((item) => <li key={item.id}>{label(item)}</li>)}
          </ul>
        </div>
      )}
      {emptySubjects.length > 0 && (
        <p className="muted small">Non incluse perché senza capitoli: {emptySubjects.join(', ')}</p>
      )}
      {changed.length > 0 ? (
        <div className="stack stack--tight small">
          <strong>
            {mobile ? 'Porta lo ZIP sul computer del progetto, poi nel terminale, dalla sua cartella:' : 'Poi, nel terminale, dalla cartella del progetto:'}
          </strong>
          <code className="command">unzip -o ~/Downloads/{fileName} -d .</code>
          <span className="muted">
            Evita di trascinare le cartelle dal Finder: “Sostituisci” cancellerebbe i capitoli non inclusi nello ZIP.
          </span>
        </div>
      ) : (
        <p className="muted small">Non ci sono file da mettere nello ZIP.</p>
      )}
      <p className="message" aria-live="polite">{message}</p>
      <div className="row row--end">
        <button type="button" className="button button--outline" onClick={onClose}>Chiudi</button>
        <button type="button" className="button" onClick={download} disabled={changed.length === 0}>Scarica ZIP</button>
      </div>
    </Modal>
  );
}

export default ExportChangesDialog;
