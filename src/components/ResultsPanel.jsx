import React from 'react';
import PropTypes from 'prop-types';
import '../styles/resultsPanel.css';
import { stationSupportsProfile } from './evProfiles';

function ResultsPanel({
  chargeSites,
  activePlugType,
  lastSearch,
  sortMode,
  setSortMode,
  favorites,
  toggleFavorite,
  showFavoritesOnly,
  setShowFavoritesOnly,
  selectedStationId,
  setSelectedStationId,
  activeVehicleProfile,
}) {
  return (
    <aside className="results-panel">
      <div className="results-panel__header">
        <p className="results-panel__eyebrow">Route View</p>
        <h3>Charging Stops</h3>
        <p className="results-panel__summary">
          {chargeSites.length} results
          {lastSearch?.city ? ` near ${lastSearch.city}` : ''}
          {activePlugType ? ` for ${activePlugType}` : ''}
        </p>
      </div>

      <div className="results-toolbar">
        <label className="results-toolbar__label" htmlFor="sort-mode">
          Sort
        </label>
        <select
          id="sort-mode"
          className="results-toolbar__select"
          value={sortMode}
          onChange={(event) => setSortMode(event.target.value)}
        >
          <option value="status">Live First</option>
          <option value="free">Free First</option>
          <option value="name">Name</option>
          <option value="distance">Nearest</option>
        </select>
        <button
          className={
            showFavoritesOnly
              ? 'results-toolbar__toggle results-toolbar__toggle--active'
              : 'results-toolbar__toggle'
          }
          onClick={() => setShowFavoritesOnly((value) => !value)}
        >
          Favorites
        </button>
      </div>

      <div className="results-panel__list">
        {chargeSites.length === 0 ? (
          <div className="results-card results-card--empty">
            <strong>No stations yet</strong>
            <p>Run a search to populate nearby chargers.</p>
          </div>
        ) : (
          chargeSites.map((charger, index) => {
            const address = charger?.ChargeDeviceLocation?.Address || {};
            const connectors =
              charger?.Connector?.map((item) => item.ConnectorType)
                .filter(Boolean)
                .slice(0, 3)
                .join(', ') || 'Unknown connector';
            const favoriteId = String(charger?.ChargeDeviceId || '');
            const isFavorite = favorites.includes(favoriteId);
            const isSelected = selectedStationId === favoriteId;
            const isCompatible = stationSupportsProfile(charger, activeVehicleProfile);
            const directionLink = `https://www.google.com/maps/search/?api=1&query=${charger?.ChargeDeviceLocation?.Latitude},${charger?.ChargeDeviceLocation?.Longitude}`;
            const peakPower =
              charger?.Connector?.map((item) => Number(item?.PowerKW) || 0).sort(
                (left, right) => right - left
              )[0] || 0;

            return (
              <article
                className={isSelected ? 'results-card results-card--selected' : 'results-card'}
                key={charger?.ChargeDeviceId || `${address.PostCode}-${index}`}
                style={{ animationDelay: `${index * 60}ms` }}
                onClick={() => setSelectedStationId(favoriteId)}
              >
                <div className="results-card__top">
                  <div>
                    <h4>{address.BuildingName || 'EV Station'}</h4>
                    <p>{address.Street || 'Street unavailable'}</p>
                  </div>
                  <div className="results-card__actions">
                    <span
                      className={
                        charger?.ChargeDeviceStatus
                          ? 'results-badge results-badge--live'
                          : 'results-badge'
                      }
                    >
                      {charger?.ChargeDeviceStatus ? 'Live' : 'Offline'}
                    </span>
                    <button
                      className={
                        isFavorite
                          ? 'results-favorite results-favorite--active'
                          : 'results-favorite'
                      }
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleFavorite(favoriteId);
                      }}
                      title={isFavorite ? 'Remove favorite' : 'Save favorite'}
                    >
                      {isFavorite ? '★' : '☆'}
                    </button>
                  </div>
                </div>
                <p className="results-card__meta">
                  {[address.PostCode || 'No postcode', charger?.OperatorName]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
                <p className="results-card__connectors">{connectors}</p>
                <div className="results-card__flags">
                  <span>{charger?.PaymentRequiredFlag ? 'Paid' : 'Free'}</span>
                  <span>{charger?.Accessible24Hours ? '24/7' : 'Limited'}</span>
                  <span>
                    {charger?.DistanceKm
                      ? `${Number(charger.DistanceKm).toFixed(1)} km`
                      : 'Distance n/a'}
                  </span>
                  <span>{peakPower ? `${peakPower} kW max` : 'Power n/a'}</span>
                  <span>{charger?.NumberOfPoints || 0} points</span>
                  <span
                    className={
                      isCompatible
                        ? 'results-compatibility results-compatibility--ok'
                        : 'results-compatibility'
                    }
                  >
                    {isCompatible ? 'Profile match' : 'Plug mismatch'}
                  </span>
                </div>
                <div className="results-card__links">
                  <a
                    className="results-card__link"
                    href={directionLink}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(event) => event.stopPropagation()}
                  >
                    Directions
                  </a>
                  <button
                    className="results-card__link results-card__link--button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedStationId(favoriteId);
                    }}
                  >
                    Focus on map
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}

ResultsPanel.propTypes = {
  activePlugType: PropTypes.string,
  activeVehicleProfile: PropTypes.shape({
    connectorTypes: PropTypes.arrayOf(PropTypes.string),
  }),
  chargeSites: PropTypes.arrayOf(PropTypes.object),
  favorites: PropTypes.arrayOf(PropTypes.string),
  lastSearch: PropTypes.shape({
    city: PropTypes.string,
    distance: PropTypes.string,
  }),
  selectedStationId: PropTypes.string,
  setSelectedStationId: PropTypes.func,
  setShowFavoritesOnly: PropTypes.func,
  setSortMode: PropTypes.func,
  showFavoritesOnly: PropTypes.bool,
  sortMode: PropTypes.string,
  toggleFavorite: PropTypes.func,
};

ResultsPanel.defaultProps = {
  activePlugType: '',
  activeVehicleProfile: null,
  chargeSites: [],
  favorites: [],
  lastSearch: null,
  selectedStationId: '',
  setSelectedStationId: () => {},
  setShowFavoritesOnly: () => {},
  setSortMode: () => {},
  showFavoritesOnly: false,
  sortMode: 'status',
  toggleFavorite: () => {},
};

export default ResultsPanel;
