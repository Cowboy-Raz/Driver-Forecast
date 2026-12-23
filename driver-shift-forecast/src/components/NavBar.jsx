import { Link, NavLink } from "react-router-dom";

function NavBar() {
  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand" aria-label="ShiftCast home">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <span>ShiftCast</span>
        </Link>
        <nav aria-label="Main">
          <ul className="navbar__links">
            <li>
              <NavLink to="/" end>
                Search
              </NavLink>
            </li>
            <li>
              <NavLink to="/about">How scoring works</NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
