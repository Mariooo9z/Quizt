import { useState } from 'react';
import Modal from './Modal';
import { exportContent, exportFileName } from '../lib/questions';
import { downloadFile } from '../lib/download';

function ExportDialog({ chapter, onClose }) {
  const [message, setMessage] = useState('');
  const content = exportContent(chapter.questions);
  const fileName = exportFileName(chapter.chapter);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setMessage('Testo copiato.');
    } catch (e) {
      setMessage('Copia non riuscita: seleziona il testo e copialo a mano.');
    }
  };

  const download = () => {
    downloadFile(content, fileName, 'application/json');
    setMessage(`Download di ${fileName} avviato.`);
  };

  return (
    <Modal title="Esporta domande" onClose={onClose}>
      <p className="muted">
        {chapter.subject} · {chapter.chapter} · domande: {chapter.questions.length} · file <strong>{fileName}</strong>
      </p>
      <textarea className="code" rows="14" readOnly spellCheck="false" aria-label="Contenuto del file" value={content} />
      <p className="muted small">
        Metti il file in <code>src/data/{chapter.subject}</code> nel repository, sostituendo quello con lo stesso nome.
        Controlla che il browser non lo abbia rinominato con “(1)”.
      </p>
      <p className="message" aria-live="polite">{message}</p>
      <div className="row row--end">
        <button type="button" className="button button--outline" onClick={copy}>Copia</button>
        <button type="button" className="button" onClick={download}>Scarica file</button>
      </div>
    </Modal>
  );
}

export default ExportDialog;
