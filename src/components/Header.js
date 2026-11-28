const SECTIONS = [
  { id: 'subjects', label: 'Materie' },
  { id: 'questions', label: 'Domande' },
  { id: 'scores', label: 'Punteggi' },
];

function Header({ view, onNavigate, onAdd }) {
  const active = SECTIONS.some((section) => section.id === view) ? view : 'subjects';
  const canAdd = SECTIONS.some((section) => section.id === view);

  return (
    <header className="header">
      <div className="header__inner">
        <div className="logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="7" width="14" height="13" rx="2" />
            <path d="M7 7V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          </svg>
          <span>Ripasso</span>
        </div>
        <nav className="nav" aria-label="Sezioni">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              className="nav__item"
              aria-current={active === section.id ? 'page' : undefined}
              onClick={() => onNavigate(section.id)}
            >
              {section.label}
            </button>
          ))}
        </nav>
        {canAdd && (
          <button type="button" className="button button--small" onClick={onAdd}>
            Aggiungi domande
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
