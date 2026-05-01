import { React, useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import Footer from './Footer';
import Map from '../components/Map';
import ResultsPanel from './ResultsPanel';
import '../styles/dashboard.css';
import Search from './Search';
import {
  ACTIVE_EV_PROFILE_STORAGE_KEY,
  readStoredProfiles,
  stationSupportsProfile,
} from './evProfiles';

const FAVORITES_STORAGE_KEY = 'chargeup-favorites';
const THEME_STORAGE_KEY = 'chargeup-theme';
const SEARCH_HISTORY_STORAGE_KEY = 'chargeup-history';

function Dashboard() {
  const [chargeSites, setchargeSites] = useState([]);
  const [coordinates, setCoordinates] = useState({});
  const [openSearchBar, setOpenSearchBar] = useState(true);
  const [returnedPlugType, setReturnedPlugType] = useState('');
  const [showList, setShowList] = useState(true);
  const [lastSearch, setLastSearch] = useState(null);
  const [currentCity, setCurrentCity] = useState('');
  const [sortMode, setSortMode] = useState('status');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showCompatibleOnly, setShowCompatibleOnly] = useState(true);
  const [selectedStationId, setSelectedStationId] = useState('');
  const [vehicleProfiles, setVehicleProfiles] = useState(() => readStoredProfiles());
  const [activeVehicleProfileId, setActiveVehicleProfileId] = useState(() => {
    return (
      sessionStorage.getItem(ACTIVE_EV_PROFILE_STORAGE_KEY) ||
      readStoredProfiles()[0]?.id ||
      ''
    );
  });
  const [favoriteIds, setFavoriteIds] = useState(() => {
    const storedFavorites = sessionStorage.getItem(FAVORITES_STORAGE_KEY);
    return storedFavorites ? JSON.parse(storedFavorites) : [];
  });
  const [themeMode, setThemeMode] = useState(() => {
    return sessionStorage.getItem(THEME_STORAGE_KEY) || 'day';
  });
  const [searchHistory, setSearchHistory] = useState(() => {
    const storedHistory = sessionStorage.getItem(SEARCH_HISTORY_STORAGE_KEY);
    return storedHistory ? JSON.parse(storedHistory) : [];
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
    const syncProfiles = () => {
      const profiles = readStoredProfiles();
      setVehicleProfiles(profiles);
      if (!profiles.some((profile) => profile.id === activeVehicleProfileId)) {
        setActiveVehicleProfileId(profiles[0]?.id || '');
      }
    };

    window.addEventListener('storage', syncProfiles);
    window.addEventListener('focus', syncProfiles);

    return () => {
      window.removeEventListener('storage', syncProfiles);
      window.removeEventListener('focus', syncProfiles);
    };
  }, [activeVehicleProfileId]);

  useEffect(() => {
    sessionStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    sessionStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [themeMode]);

  useEffect(() => {
    sessionStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    sessionStorage.setItem(ACTIVE_EV_PROFILE_STORAGE_KEY, activeVehicleProfileId);
  }, [activeVehicleProfileId]);

  const activeVehicleProfile =
    vehicleProfiles.find((profile) => profile.id === activeVehicleProfileId) || null;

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

  const compatibilityFilteredSites =
    showCompatibleOnly && activeVehicleProfile
      ? filteredChargeSites.filter((site) =>
          stationSupportsProfile(site, activeVehicleProfile)
        )
      : filteredChargeSites;

  const sortedChargeSites = [...compatibilityFilteredSites].sort((left, right) => {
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

    if (sortMode === 'distance') {
      return Number(left.DistanceKm || 9999) - Number(right.DistanceKm || 9999);
    }

    return Number(right.ChargeDeviceStatus) - Number(left.ChargeDeviceStatus);
  });

  const visibleChargeSites = showFavoritesOnly
    ? sortedChargeSites.filter((site) =>
        favoriteIds.includes(String(site?.ChargeDeviceId || ''))
      )
    : sortedChargeSites;

  const compatibleCount = useMemo(
    () =>
      chargeSites.filter((site) =>
        stationSupportsProfile(site, activeVehicleProfile)
      ).length,
    [activeVehicleProfile, chargeSites]
  );

  const selectedStation = useMemo(
    () =>
      visibleChargeSites.find(
        (site) => String(site?.ChargeDeviceId || '') === selectedStationId
      ) || null,
    [selectedStationId, visibleChargeSites]
  );

  const stationMetrics = useMemo(() => {
    const operationalCount = visibleChargeSites.filter(
      (site) => site?.ChargeDeviceStatus
    ).length;
    const freeCount = visibleChargeSites.filter(
      (site) => !site?.PaymentRequiredFlag
    ).length;
    const allConnectorTypes = new Set(
      visibleChargeSites.flatMap((site) =>
        (site?.Connector || []).map((connector) => connector?.ConnectorType).filter(Boolean)
      )
    );

    return {
      operationalCount,
      freeCount,
      connectorVariety: allConnectorTypes.size,
      compatibleCount,
    };
  }, [compatibleCount, visibleChargeSites]);

  useEffect(() => {
    if (!selectedStationId && visibleChargeSites.length > 0) {
      setSelectedStationId(String(visibleChargeSites[0]?.ChargeDeviceId || ''));
      return;
    }

    if (
      selectedStationId &&
      !visibleChargeSites.some(
        (site) => String(site?.ChargeDeviceId || '') === selectedStationId
      )
    ) {
      setSelectedStationId(String(visibleChargeSites[0]?.ChargeDeviceId || ''));
    }
  }, [selectedStationId, visibleChargeSites]);

  const handleSearchComplete = (searchData) => {
    setLastSearch(searchData);
    setSearchHistory((current) =>
      [
        searchData,
        ...current.filter(
          (entry) =>
            !(entry.city === searchData.city && entry.distance === searchData.distance)
        ),
      ].slice(0, 5)
    );
  };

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
        stationMetrics={stationMetrics}
        selectedStation={selectedStation}
        activeVehicleProfile={activeVehicleProfile}
      />
      <div className="dashboard_map-box">
        {openSearchBar === true && (
          <Search
            className="dashboard_search"
            setchargeSites={setchargeSites}
            setReturnedPlugType={setReturnedPlugType}
            onSearchComplete={handleSearchComplete}
            currentCity={currentCity}
            searchHistory={searchHistory}
            vehicleProfiles={vehicleProfiles}
            activeVehicleProfileId={activeVehicleProfileId}
            setActiveVehicleProfileId={setActiveVehicleProfileId}
            showCompatibleOnly={showCompatibleOnly}
            setShowCompatibleOnly={setShowCompatibleOnly}
            activeVehicleProfile={activeVehicleProfile}
          />
        )}
        <Map
          className="dashboard_map"
          userCoords={coordinates}
          chargeSites={visibleChargeSites}
          selectedStation={selectedStation}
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
            selectedStationId={selectedStationId}
            setSelectedStationId={setSelectedStationId}
            activeVehicleProfile={activeVehicleProfile}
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
          setShowCompatibleOnly(true);
          setSortMode('status');
        }}
      />
    </div>
  );
}

export default Dashboard;
