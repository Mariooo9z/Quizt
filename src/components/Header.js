const SECTIONS = [
  { id: 'home', label: 'Materie', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { id: 'questions', label: 'Domande', icon: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01' },
  { id: 'scores', label: 'Punteggi', icon: 'M5 20v-6M12 20V4M19 20V10' },
];

function Icon({ path }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Logo() {
  return (
    <div className="logo">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="14" height="13" rx="2" />
        <path d="M7 7V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      </svg>
      <span>Ripasso</span>
    </div>
  );
}

function Header({ view, mobile, changeCount, onExport, onNavigate }) {
  const inSection = SECTIONS.some((section) => section.id === view);
  const active = inSection ? view : 'home';

  const link = (section, className) => (
    <button
      key={section.id}
      type="button"
      className={className}
      aria-current={active === section.id ? 'page' : undefined}
      onClick={() => onNavigate(section.id)}
    >
      {mobile && <Icon path={section.icon} />}
      {section.label}
    </button>
  );

  // Telefono: in alto solo il logo, il menu sta in basso, a portata di pollice.
  if (mobile) {
    return (
      <>
        <header className="header">
          <div className="header__inner"><Logo /></div>
        </header>
        {view !== 'quiz' && view !== 'mixed' && (
          <nav className="tabbar" aria-label="Sezioni">
            {SECTIONS.map((section) => link(section, 'tabbar__item'))}
          </nav>
        )}
      </>
    );
  }

  return (
    <header className="header">
      <div className="header__inner">
        <Logo />
        <nav className="nav" aria-label="Sezioni">
          {SECTIONS.map((section) => link(section, 'nav__item'))}
        </nav>
        {/* Vale per tutte le materie, quindi sta nell'intestazione. */}
        {inSection && changeCount > 0 && (
          <button type="button" className="button button--outline button--small" onClick={onExport}>
            Esporta modifiche ({changeCount})
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
