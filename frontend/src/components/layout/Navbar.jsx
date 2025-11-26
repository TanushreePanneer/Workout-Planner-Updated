import { Link, NavLink } from 'react-router-dom';
import { useLogout } from '../../hooks/useLogout';
import { useAuthContext } from '../../hooks/useAuthContext';

const Navbar = () => {
  const { logout } = useLogout();
  const { user } = useAuthContext();

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="brand">
          <div className="brand__logo" aria-hidden="true">
            WP
          </div>
          <div className="brand__copy">
            <p className="brand__title">Workout Planner</p>
            <p className="brand__subtitle">Weekly training overview</p>
          </div>
        </Link>

        <nav className="app-nav">
          {user ? (
            <div className="app-nav__auth">
              <span className="app-nav__user">{user.email}</span>
              <button type="button" className="ghost-button" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="app-nav__links">
              <NavLink to="/login" className="ghost-link">
                Login
              </NavLink>
              <NavLink to="/signup" className="primary-button">
                Sign up
              </NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;