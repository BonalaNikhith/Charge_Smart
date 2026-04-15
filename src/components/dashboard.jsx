import { React, useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from './Footer';
import Map from '../components/Map';
import ResultsPanel from './ResultsPanel';
import '../styles/dashboard.css';
import Search from './Search';

const FAVORITES_STORAGE_KEY = 'chargeup-favorites';
const THEME_STORAGE_KEY = 'chargeup-theme';

function Dashboard() {
  const [chargeSites, setchargeSites] = useState([]);
  const [coordinates, setCoordinates] = useState({});
  const [openSearchBar, setOpenSearchBar] = useState(true);
  const [returnedPlugType, setReturnedPlugType] = useState('');
  const [showList, setShowList] = useState(false);
  const [lastSearch, setLastSearch] = useState(null);
  const [currentCity, setCurrentCity] = useState('');
  const [sortMode, setSortMode] = useState('status');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(() => {
    const storedFavorites = sessionStorage.getItem(FAVORITES_STORAGE_KEY);
    return storedFavorites ? JSON.parse(storedFavorites) : [];
  });
  const [themeMode, setThemeMode] = useState(() => {
    return sessionStorage.getItem(THEME_STORAGE_KEY) || 'day';
  });

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        setCoordinates({ lat: latitude, lng: longitude });
        setCurrentCity('your location');
      },
      () => {
        setCoordinates({ lat: 12.9716, lng: 77.5946 });
        setCurrentCity('Bengaluru');
      }
    );
  }, []);

  useEffect(() => {
    sessionStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    sessionStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [themeMode]);

  const toggleFavorite = (stationId) => {
    setFavoriteIds((current) =>
      current.includes(stationId)
        ? current.filter((id) => id !== stationId)
        : [...current, stationId]
    );
  };

  const filteredChargeSites = returnedPlugType
    ? chargeSites.filter((site) =>
        site.Connector.some(
          (connector) => connector.ConnectorType === returnedPlugType.ConnectorType
        )
      )
    : chargeSites;

  const sortedChargeSites = [...filteredChargeSites].sort((left, right) => {
    if (sortMode === 'free') {
      return Number(left.PaymentRequiredFlag) - Number(right.PaymentRequiredFlag);
    }

    if (sortMode === 'name') {
      const leftName =
        left?.ChargeDeviceLocation?.Address?.BuildingName || 'EV Station';
      const rightName =
        right?.ChargeDeviceLocation?.Address?.BuildingName || 'EV Station';
      return leftName.localeCompare(rightName);
    }

    return Number(right.ChargeDeviceStatus) - Number(left.ChargeDeviceStatus);
  });

  const visibleChargeSites = showFavoritesOnly
    ? sortedChargeSites.filter((site) =>
        favoriteIds.includes(String(site?.ChargeDeviceId || ''))
      )
    : sortedChargeSites;

  return (
    <div className={`dashboard-wrapper dashboard-wrapper--${themeMode}`}>
      <Header
        resultCount={visibleChargeSites.length}
        favoriteCount={favoriteIds.length}
        activePlugType={returnedPlugType?.ConnectorType || ''}
        lastSearch={lastSearch}
        themeMode={themeMode}
        toggleTheme={() =>
          setThemeMode((current) => (current === 'night' ? 'day' : 'night'))
        }
      />
      <div className="dashboard_map-box">
        {openSearchBar === true && (
          <Search
            className="dashboard_search"
            setchargeSites={setchargeSites}
            setReturnedPlugType={setReturnedPlugType}
            onSearchComplete={setLastSearch}
            currentCity={currentCity}
          />
        )}
        <Map
          className="dashboard_map"
          userCoords={coordinates}
          chargeSites={visibleChargeSites}
        />
        {showList ? (
          <ResultsPanel
            chargeSites={visibleChargeSites}
            activePlugType={returnedPlugType?.ConnectorType || ''}
            lastSearch={lastSearch}
            sortMode={sortMode}
            setSortMode={setSortMode}
            favorites={favoriteIds}
            toggleFavorite={toggleFavorite}
            showFavoritesOnly={showFavoritesOnly}
            setShowFavoritesOnly={setShowFavoritesOnly}
          />
        ) : null}
      </div>
      <Footer
        className="dashboard__footer"
        setOpenSearchBar={setOpenSearchBar}
        showList={showList}
        setShowList={setShowList}
        clearPlugFilter={() => {
          setReturnedPlugType('');
          setShowFavoritesOnly(false);
        }}
      />
    </div>
  );
}

export default Dashboard;
