export default function Header({ title, subtitle, actions, heroBg = false }) {
  return (
    <header className={`page-header ${heroBg ? 'page-header-hero' : ''}`}>
      {heroBg && <div className="page-header-bg" aria-hidden="true" />}
      <div className="page-header-text">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}
