// src/components/Header.jsx
// Props: search, onSearchChange
// Controlled input: value comes from App, change goes up to App.
export function Header({ search, onSearchChange }) {
  return (
    <header className="site-header">
      <a className="logo" href="#" aria-label="TaskFlow home">TaskFlow</a>
      <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="sr-only" htmlFor="search-input">Search tasks</label>
        <input
          id="search-input"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks…"
          autoComplete="off"
        />
      </form>
      <button className="avatar" type="button" aria-label="Open profile menu">A</button>
    </header>
  );
}