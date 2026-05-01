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
  stationMetrics,
  selectedStation,
  activeVehicleProfile,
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
        <p className="header__eyebrow">EV Trip Intelligence</p>
        <h2>ChargeSmart</h2>
        <p className="header__subcopy">
          Discover reliable charging stops faster, compare availability, and move
          from search to route decision with less friction.
        </p>
        <div className="header__meta">
          <span className="header__pill">{resultCount} stations</span>
          <span className="header__pill">{favoriteCount} favorites</span>
          <span className="header__pill">{activePlugType || 'All plugs'}</span>
          <span className="header__pill">
            {activeVehicleProfile?.nickname || 'No EV profile'}
          </span>
          <span className="header__pill">
            {lastSearch?.city
              ? `${lastSearch.city} • ${lastSearch.distance} km`
              : 'Ready to search'}
          </span>
        </div>
      </div>
      <div className="header__insights">
        <div className="header__stat-card">
          <span className="header__stat-label">Live now</span>
          <strong>{stationMetrics?.operationalCount || 0}</strong>
        </div>
        <div className="header__stat-card">
          <span className="header__stat-label">Free options</span>
          <strong>{stationMetrics?.freeCount || 0}</strong>
        </div>
        <div className="header__stat-card">
          <span className="header__stat-label">Connector mix</span>
          <strong>{stationMetrics?.connectorVariety || 0}</strong>
        </div>
        <div className="header__stat-card">
          <span className="header__stat-label">Profile matches</span>
          <strong>{stationMetrics?.compatibleCount || 0}</strong>
        </div>
        <div className="header__stat-card header__stat-card--focus">
          <span className="header__stat-label">Focused station</span>
          <strong>
            {selectedStation?.ChargeDeviceLocation?.Address?.BuildingName || 'None'}
          </strong>
        </div>
      </div>
      <div className="header__logout">
        <button onClick={toggleTheme} className="header__btn header__btn--ghost">
          {themeMode === 'night' ? 'Day Mode' : 'Night Mode'}
        </button>
        <button onClick={handleUserAccount} className="header__btn">
          Vehicle Profile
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
  activeVehicleProfile: PropTypes.shape({
    nickname: PropTypes.string,
  }),
  favoriteCount: PropTypes.number,
  lastSearch: PropTypes.shape({
    city: PropTypes.string,
    distance: PropTypes.string,
  }),
  resultCount: PropTypes.number,
  selectedStation: PropTypes.shape({
    ChargeDeviceLocation: PropTypes.shape({
      Address: PropTypes.shape({
        BuildingName: PropTypes.string,
      }),
    }),
  }),
  stationMetrics: PropTypes.shape({
    compatibleCount: PropTypes.number,
    connectorVariety: PropTypes.number,
    freeCount: PropTypes.number,
    operationalCount: PropTypes.number,
  }),
  themeMode: PropTypes.string,
  toggleTheme: PropTypes.func,
};

Header.defaultProps = {
  activePlugType: '',
  activeVehicleProfile: null,
  favoriteCount: 0,
  lastSearch: null,
  resultCount: 0,
  selectedStation: null,
  stationMetrics: null,
  themeMode: 'day',
  toggleTheme: () => {},
};

export default Header;
