export const EV_PROFILE_STORAGE_KEY = 'chargeup-vehicle-profiles';
export const ACTIVE_EV_PROFILE_STORAGE_KEY = 'chargeup-active-vehicle-profile';

export const DEFAULT_EV_PROFILES = [
  {
    id: 'nexon-ev',
    nickname: 'City EV',
    make: 'Tata',
    model: 'Nexon EV',
    connectorTypes: ['Type 2', 'CCS (Type 2)'],
    maxAcPowerKw: '7.2',
    maxDcPowerKw: '50',
    rangeKm: '312',
  },
];

export const normalizeConnectorName = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const stationSupportsProfile = (station, profile) => {
  if (!profile || !Array.isArray(profile.connectorTypes) || profile.connectorTypes.length === 0) {
    return true;
  }

  const supportedConnectors = profile.connectorTypes.map(normalizeConnectorName);
  return (station?.Connector || []).some((connector) =>
    supportedConnectors.includes(normalizeConnectorName(connector?.ConnectorType))
  );
};

export const readStoredProfiles = () => {
  const stored = localStorage.getItem(EV_PROFILE_STORAGE_KEY);
  if (!stored) {
    return DEFAULT_EV_PROFILES;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_EV_PROFILES;
  } catch (error) {
    return DEFAULT_EV_PROFILES;
  }
};
