import React, { useState } from 'react';
import PropTypes from 'prop-types';
import '../styles/search.css';
import PlugType from '../components/PlugType';

const DISTANCE_PRESETS = ['5', '10', '25', '50'];

const Search = ({
  setchargeSites,
  setReturnedPlugType,
  onSearchComplete,
  currentCity,
  searchHistory,
  vehicleProfiles,
  activeVehicleProfileId,
  setActiveVehicleProfileId,
  showCompatibleOnly,
  setShowCompatibleOnly,
  activeVehicleProfile,
}) => {
  const [distanceValue, setDistanceValue] = useState('');
  const [postTown, setPostTown] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await getData();
  };

  const transformOCMData = (items) => {
    return items.map((item) => ({
      ChargeDeviceId: item.ID,
      PaymentRequiredFlag: Boolean(item.UsageCost),
      Accessible24Hours: !item?.UsageType?.IsAccessKeyRequired,
      ChargeDeviceStatus: item?.StatusType?.IsOperational ?? true,
      ChargeDeviceLocation: {
        Latitude: item?.AddressInfo?.Latitude,
        Longitude: item?.AddressInfo?.Longitude,
        Address: {
          Street: item?.AddressInfo?.AddressLine1 || '',
          PostCode: item?.AddressInfo?.Postcode || '',
          BuildingName: item?.AddressInfo?.Title || 'EV Station',
        },
      },
      Connector:
        item?.Connections?.map((conn) => ({
          ConnectorType: conn?.ConnectionType?.Title || 'Unknown',
          PowerKW: conn?.PowerKW || null,
        })) || [],
      DistanceKm: item?.AddressInfo?.Distance || null,
      NumberOfPoints: item?.NumberOfPoints || 0,
      OperatorName: item?.OperatorInfo?.Title || 'Independent operator',
    }));
  };

  const getTownCoordinates = async (town) => {
    const geoUrl = `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(
      town
    )}&country=India&format=json&limit=1`;

    const response = await fetch(geoUrl, {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Could not fetch city coordinates');
    }

    const data = await response.json();

    if (!data || data.length === 0) {
      throw new Error('City not found');
    }

    return {
      lat: data[0].lat,
      lng: data[0].lon,
    };
  };

  const getData = async () => {
    if (!postTown.trim()) {
      alert('Please enter a city name');
      return;
    }

    if (!distanceValue.trim()) {
      alert('Please enter distance in km');
      return;
    }

    try {
      setIsLoading(true);

      const { lat, lng } = await getTownCoordinates(postTown.trim());
      const apiKey = process.env.REACT_APP_OCM_API_KEY;

      const ocmUrl = `https://api.openchargemap.io/v3/poi/?output=json&countrycode=IN&latitude=${lat}&longitude=${lng}&distance=${distanceValue}&distanceunit=KM&maxresults=50&key=${apiKey}`;

      const response = await fetch(ocmUrl, {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Could not fetch EV charger data');
      }

      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) {
        alert('No charging stations found');
        setchargeSites([]);
        onSearchComplete({
          city: postTown.trim(),
          distance: distanceValue.trim(),
          count: 0,
        });
        return;
      }

      const transformedData = transformOCMData(data);
      setchargeSites(transformedData);
      onSearchComplete({
        city: postTown.trim(),
        distance: distanceValue.trim(),
        count: transformedData.length,
      });
    } catch (err) {
      console.log(err);
      alert(`Error fetching data: ${err.message}`);
      setchargeSites([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="search">
      <div className="search-form__inner-div">
        <div className="search__title">Charge Scan</div>
        <p className="search__subtitle">
          Search Indian cities, compare connector availability, and keep your latest
          route lookups ready for one-tap reuse.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <div>
            <div className="search__profile-box">
              <div>
                <p className="search__history-title">Active EV profile</p>
                <select
                  className="search-select"
                  value={activeVehicleProfileId}
                  onChange={(event) => setActiveVehicleProfileId(event.target.value)}
                >
                  {vehicleProfiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.nickname} - {profile.make} {profile.model}
                    </option>
                  ))}
                </select>
                {activeVehicleProfile ? (
                  <p className="search__profile-copy">
                    Connectors: {activeVehicleProfile.connectorTypes.join(', ')}. Range:{' '}
                    {activeVehicleProfile.rangeKm || 'n/a'} km.
                  </p>
                ) : null}
              </div>
              <button
                className={
                  showCompatibleOnly
                    ? 'search-filter-toggle search-filter-toggle--active'
                    : 'search-filter-toggle'
                }
                type="button"
                onClick={() => setShowCompatibleOnly((current) => !current)}
              >
                {showCompatibleOnly ? 'Compatible only' : 'Show all stations'}
              </button>
            </div>

            <div className="search__preset-row">
              {DISTANCE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  className={
                    distanceValue === preset
                      ? 'search-chip search-chip--active'
                      : 'search-chip'
                  }
                  type="button"
                  onClick={() => setDistanceValue(preset)}
                >
                  {preset} km
                </button>
              ))}
            </div>

            <input
              className="search-input"
              type="text"
              placeholder="Distance in km"
              value={distanceValue}
              onChange={(e) => setDistanceValue(e.target.value)}
            />

            <input
              className="search-input"
              type="text"
              placeholder="City in India"
              value={postTown}
              onChange={(e) => setPostTown(e.target.value)}
            />

            <div className="search__hint-row">
              <span className="search__hint">
                {currentCity
                  ? `Map centered near ${currentCity}`
                  : 'Tip: search by city to load chargers'}
              </span>
              <button
                className="search-link"
                type="button"
                onClick={() => setPostTown(currentCity || 'Bengaluru')}
              >
                Use current area
              </button>
            </div>

            <PlugType setReturnedPlugType={setReturnedPlugType} />

            {searchHistory?.length ? (
              <div className="search__history">
                <p className="search__history-title">Recent searches</p>
                <div className="search__history-list">
                  {searchHistory.map((entry) => (
                    <button
                      key={`${entry.city}-${entry.distance}`}
                      className="search-history-chip"
                      type="button"
                      onClick={() => {
                        setPostTown(entry.city);
                        setDistanceValue(entry.distance);
                      }}
                    >
                      {entry.city} • {entry.distance} km
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <button className="search-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Searching...' : 'Find chargers'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Search;

Search.propTypes = {
  activeVehicleProfile: PropTypes.shape({
    connectorTypes: PropTypes.arrayOf(PropTypes.string),
    make: PropTypes.string,
    model: PropTypes.string,
    nickname: PropTypes.string,
    rangeKm: PropTypes.string,
  }),
  activeVehicleProfileId: PropTypes.string,
  currentCity: PropTypes.string,
  onSearchComplete: PropTypes.func,
  searchHistory: PropTypes.arrayOf(
    PropTypes.shape({
      city: PropTypes.string,
      distance: PropTypes.string,
    })
  ),
  setActiveVehicleProfileId: PropTypes.func.isRequired,
  setShowCompatibleOnly: PropTypes.func.isRequired,
  setchargeSites: PropTypes.func.isRequired,
  setReturnedPlugType: PropTypes.func.isRequired,
  showCompatibleOnly: PropTypes.bool,
  vehicleProfiles: PropTypes.arrayOf(PropTypes.object),
};

Search.defaultProps = {
  activeVehicleProfile: null,
  activeVehicleProfileId: '',
  currentCity: '',
  onSearchComplete: () => {},
  searchHistory: [],
  showCompatibleOnly: true,
  vehicleProfiles: [],
};
