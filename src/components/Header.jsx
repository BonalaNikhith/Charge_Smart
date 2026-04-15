import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import '../styles/header.css';
import useToken from '../customhooks/useToken';

function Header({
  resultCount,
  activePlugType,
  lastSearch,
  themeMode,
  toggleTheme,
  favoriteCount,
}) {
  const { removeToken } = useToken();

  const navigate = useNavigate();

  const handleClick = (event) => {
    event.preventDefault();
    removeToken();
    navigate('/');
  };

  const handleUserAccount = (event) => {
    event.preventDefault();
    navigate('/userAccount');
  };

  return (
    <div className="header__outer">
      <div className="header__account">
        <h2>ChargeSmart</h2>
        <div className="header__meta">
          <span className="header__pill">{resultCount} stations</span>
          <span className="header__pill">{favoriteCount} favorites</span>
          <span className="header__pill">{activePlugType || 'All plugs'}</span>
          <span className="header__pill">
            {lastSearch?.city
              ? `${lastSearch.city} • ${lastSearch.distance} km`
              : 'Ready to search'}
          </span>
        </div>
      </div>
      <div className="header__logout">
        <button onClick={toggleTheme} className="header__btn header__btn--ghost">
          {themeMode === 'night' ? 'Day Mode' : 'Night Mode'}
        </button>
        <button onClick={handleUserAccount} className="header__btn">
          Account
        </button>
        <button onClick={handleClick} className="header__btn">
          Log Out
        </button>
      </div>
    </div>
  );
}

Header.propTypes = {
  activePlugType: PropTypes.string,
  favoriteCount: PropTypes.number,
  lastSearch: PropTypes.shape({
    city: PropTypes.string,
    distance: PropTypes.string,
  }),
  resultCount: PropTypes.number,
  themeMode: PropTypes.string,
  toggleTheme: PropTypes.func,
};

Header.defaultProps = {
  activePlugType: '',
  favoriteCount: 0,
  lastSearch: null,
  resultCount: 0,
  themeMode: 'day',
  toggleTheme: () => {},
};

export default Header;
