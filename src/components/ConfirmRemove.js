function ConfirmRemove({ status, onRemove, onCancel }) {
  return (
    <div className="row">
      <span className="small row__full">
        Eliminare capitolo, domande e punteggi da questo browser?
        {status !== 'new' && ' Per eliminarlo ovunque cancella anche il suo file dal repository.'}
      </span>
      <button type="button" className="button button--dark button--small" onClick={onRemove}>Sì, elimina</button>
      <button type="button" className="link" onClick={onCancel}>Annulla</button>
    </div>
  );
}

export default ConfirmRemove;
