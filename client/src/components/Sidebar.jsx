// src/components/Sidebar.jsx
// Props: filter, onFilterChange, counts
// No state here — Sidebar is pure display + callbacks up.
export function Sidebar({ filter, onFilterChange, counts }) {
  const items = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'done', label: 'Done', count: counts.done },
  ];
  return (
    <aside className="sidebar" aria-label="Filters and projects">
      <nav aria-label="Task filters">
        <h2 className="sidebar-title">Filters</h2>
        <ul className="filter-list">
          {items.map((it) => (
            <li key={it.key}>
              <a
                className={`filter-link ${filter === it.key ? 'is-active' : ''}`}
                href="#"
                aria-current={filter === it.key ? 'page' : undefined}
                onClick={(e) => { e.preventDefault(); onFilterChange(it.key); }}
              >
                {it.label} <span className="badge">{it.count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <section aria-labelledby="projects-heading">
        <h2 className="sidebar-title" id="projects-heading">Projects</h2>
        <ul className="project-list">
          <li><a className="project-link" href="#"><span className="dot dot-1" aria-hidden="true" />Website redesign</a></li>
          <li><a className="project-link" href="#"><span className="dot dot-2" aria-hidden="true" />Marketing launch</a></li>
          <li><a className="project-link" href="#"><span className="dot dot-3" aria-hidden="true" />Personal</a></li>
        </ul>
      </section>
    </aside>
  );
}