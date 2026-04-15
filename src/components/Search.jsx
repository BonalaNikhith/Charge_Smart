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
        })) || [],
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
        <div className="search__title">Search</div>
        <p className="search__subtitle">
          Track nearby charging stations with a faster search flow.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <div>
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
          </div>

          <button className="search-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Searching...' : 'Find!'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Search;

Search.propTypes = {
  currentCity: PropTypes.string,
  onSearchComplete: PropTypes.func,
  setchargeSites: PropTypes.func.isRequired,
  setReturnedPlugType: PropTypes.func.isRequired,
};

Search.defaultProps = {
  currentCity: '',
  onSearchComplete: () => {},
};
