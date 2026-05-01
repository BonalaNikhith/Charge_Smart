import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import '../styles/Map.css';

const mapStyle = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm',
    },
  ],
};

function Map({ className = '', userCoords, chargeSites, selectedStation }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markersRef = useRef([]);
  const [mapError, setMapError] = useState('');

  useEffect(() => {
    if (map.current || !mapContainer.current) {
      return undefined;
    }

    const nextMap = new maplibregl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [77.5946, 12.9716],
      zoom: 12,
    });

    nextMap.addControl(new maplibregl.NavigationControl(), 'top-right');
    nextMap.on('load', () => {
      nextMap.resize();
    });
    nextMap.on('error', (event) => {
      console.error('Map failed to load', event?.error || event);
      setMapError('Map failed to load');
    });

    map.current = nextMap;

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      nextMap.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current) {
      return;
    }

    const lat = Number(userCoords?.lat);
    const lng = Number(userCoords?.lng);

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.current.easeTo({
        center: [lng, lat],
        zoom: 12,
      });
    }
  }, [userCoords]);

  useEffect(() => {
    if (!map.current || !Array.isArray(chargeSites)) {
      return;
    }

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    chargeSites.forEach((charger) => {
      const lat = Number(charger?.ChargeDeviceLocation?.Latitude);
      const lng = Number(charger?.ChargeDeviceLocation?.Longitude);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
      }

      const street = charger?.ChargeDeviceLocation?.Address?.Street || 'EV Station';
      const postCode = charger?.ChargeDeviceLocation?.Address?.PostCode || '';
      const building = charger?.ChargeDeviceLocation?.Address?.BuildingName || '';
      const paid = charger?.PaymentRequiredFlag ? 'Yes' : 'No';
      const hours24 = charger?.Accessible24Hours ? 'Yes' : 'No';
      const status = charger?.ChargeDeviceStatus ? 'Available' : 'Unavailable';

      const popup = new maplibregl.Popup({ offset: 25 }).setHTML(`
        <div>
          <h4>${street}</h4>
          <p>${building}</p>
          <p>${postCode}</p>
          <p><strong>Paid:</strong> ${paid}</p>
          <p><strong>24 Hours:</strong> ${hours24}</p>
          <p><strong>Status:</strong> ${status}</p>
        </div>
      `);

      const markerElement = document.createElement('div');
      markerElement.className = charger?.ChargeDeviceStatus
        ? 'map-marker map-marker--live'
        : 'map-marker map-marker--offline';

      const marker = new maplibregl.Marker({ element: markerElement })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map.current);

      markersRef.current.push(marker);
    });

    if (markersRef.current.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      markersRef.current.forEach((marker) => bounds.extend(marker.getLngLat()));
      map.current.fitBounds(bounds, {
        padding: 60,
        maxZoom: 14,
        duration: 1200,
      });
    }
  }, [chargeSites]);

  useEffect(() => {
    if (!map.current || !selectedStation) {
      return;
    }

    const lat = Number(selectedStation?.ChargeDeviceLocation?.Latitude);
    const lng = Number(selectedStation?.ChargeDeviceLocation?.Longitude);

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.current.flyTo({
        center: [lng, lat],
        zoom: 14,
        essential: true,
      });
    }
  }, [selectedStation]);

  return (
    <div className={`map-shell ${className}`.trim()}>
      {mapError ? <div className="map-error">{mapError}</div> : null}
      {selectedStation ? (
        <div className="map-focus-card">
          <p className="map-focus-card__eyebrow">Focused stop</p>
          <h4>
            {selectedStation?.ChargeDeviceLocation?.Address?.BuildingName || 'EV Station'}
          </h4>
          <p>
            {selectedStation?.ChargeDeviceLocation?.Address?.Street || 'Address unavailable'}
          </p>
        </div>
      ) : null}
      <div ref={mapContainer} className="map-container" />
    </div>
  );
}

Map.propTypes = {
  className: PropTypes.string,
  userCoords: PropTypes.shape({
    lat: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    lng: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  }),
  chargeSites: PropTypes.arrayOf(PropTypes.object),
  selectedStation: PropTypes.shape({
    ChargeDeviceLocation: PropTypes.shape({
      Address: PropTypes.shape({
        BuildingName: PropTypes.string,
        Street: PropTypes.string,
      }),
      Latitude: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      Longitude: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    }),
  }),
};

Map.defaultProps = {
  className: '',
  userCoords: {},
  chargeSites: [],
  selectedStation: null,
};

export default Map;
