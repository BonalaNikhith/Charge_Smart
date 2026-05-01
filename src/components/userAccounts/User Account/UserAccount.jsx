import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserAccount.css';
import {
  ACTIVE_EV_PROFILE_STORAGE_KEY,
  DEFAULT_EV_PROFILES,
  EV_PROFILE_STORAGE_KEY,
  readStoredProfiles,
} from '../../evProfiles';

const CONNECTOR_OPTIONS = [
  'Type 2',
  'CCS (Type 2)',
  'CHAdeMO',
  'J1772',
  'Commando',
  'Tesla (Model S/X)',
];

function UserAccount() {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState(() => readStoredProfiles());
  const [selectedProfileId, setSelectedProfileId] = useState(
    () => readStoredProfiles()[0]?.id || ''
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [newCar, setNewCar] = useState({
    nickname: '',
    make: '',
    model: '',
    connectorTypes: ['Type 2'],
    maxAcPowerKw: '',
    maxDcPowerKw: '',
    rangeKm: '',
  });

  const selectedProfile =
    profiles.find((profile) => profile.id === selectedProfileId) || null;

  const dashboardHandler = (event) => {
    event.preventDefault();
    navigate('/dashboard');
  };

  const persistProfiles = (nextProfiles, nextActiveId = selectedProfileId) => {
    localStorage.setItem(EV_PROFILE_STORAGE_KEY, JSON.stringify(nextProfiles));
    sessionStorage.setItem(ACTIVE_EV_PROFILE_STORAGE_KEY, nextActiveId);
    setProfiles(nextProfiles);
    setSelectedProfileId(nextActiveId);
  };

  const resetForm = () => {
    setNewCar({
      nickname: '',
      make: '',
      model: '',
      connectorTypes: ['Type 2'],
      maxAcPowerKw: '',
      maxDcPowerKw: '',
      rangeKm: '',
    });
  };

  const handleCreateProfile = (event) => {
    event.preventDefault();

    if (!newCar.nickname || !newCar.make || !newCar.model) {
      setStatusMessage('Add a profile name, make, and model first.');
      return;
    }

    const nextProfile = {
      ...newCar,
      id: `${newCar.make}-${newCar.model}-${Date.now()}`.toLowerCase().replace(/\s+/g, '-'),
    };

    const nextProfiles = [...profiles, nextProfile];
    persistProfiles(nextProfiles, nextProfile.id);
    resetForm();
    setStatusMessage(`Saved ${nextProfile.nickname} as your active EV profile.`);
  };

  const handleLoadProfile = () => {
    if (!selectedProfile) {
      return;
    }

    setNewCar({
      nickname: selectedProfile.nickname,
      make: selectedProfile.make,
      model: selectedProfile.model,
      connectorTypes: selectedProfile.connectorTypes,
      maxAcPowerKw: selectedProfile.maxAcPowerKw,
      maxDcPowerKw: selectedProfile.maxDcPowerKw,
      rangeKm: selectedProfile.rangeKm,
    });
    sessionStorage.setItem(ACTIVE_EV_PROFILE_STORAGE_KEY, selectedProfile.id);
    setStatusMessage(`${selectedProfile.nickname} is now active on the dashboard.`);
  };

  const handleDeleteProfile = () => {
    if (!selectedProfile) {
      return;
    }

    const remainingProfiles = profiles.filter(
      (profile) => profile.id !== selectedProfile.id
    );
    const fallbackProfiles = remainingProfiles.length ? remainingProfiles : DEFAULT_EV_PROFILES;
    const nextActiveId = fallbackProfiles[0]?.id || '';

    persistProfiles(fallbackProfiles, nextActiveId);
    setStatusMessage(`Removed ${selectedProfile.nickname}.`);
  };

  const profileSummary = useMemo(() => {
    if (!selectedProfile) {
      return 'No vehicle profile selected.';
    }

    return `${selectedProfile.make} ${selectedProfile.model} • ${selectedProfile.connectorTypes.join(
      ', '
    )} • ${selectedProfile.rangeKm || 'n/a'} km range`;
  }, [selectedProfile]);

  return (
    <div className="user-account__outer">
      <div className="user-account__image">
        <div className="user-account__hero-card">
          <p className="user-account__eyebrow">Vehicle compatibility</p>
          <h1>EV Profiles</h1>
          <p className="user-account__intro">
            Save your EV once, then ChargeSmart filters stations to the plugs your
            car can actually use.
          </p>
          <p className="user-account__summary">{profileSummary}</p>
        </div>

        <div className="user-account__form-box">
          <h3>Your saved vehicles</h3>
          <form className="form" onSubmit={(event) => event.preventDefault()}>
            <div className="form-group">
              <label htmlFor="mycars">Saved EV profiles</label>
              <select
                className="form-control"
                id="mycars"
                value={selectedProfileId}
                onChange={(event) => setSelectedProfileId(event.target.value)}
              >
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.nickname} - {profile.make} {profile.model}
                  </option>
                ))}
              </select>
            </div>
          </form>
          <div className="user-account__btn__outer-box">
            <button className="user-account__btn" onClick={handleLoadProfile}>
              Use on dashboard
            </button>
            <button className="user-account__btn" onClick={handleDeleteProfile}>
              Delete profile
            </button>
          </div>
        </div>

        <div className="user-account__form-box">
          <h3>Create or update EV profile</h3>
          <form className="form" onSubmit={handleCreateProfile}>
            <div className="form-group">
              <label htmlFor="nickname">Profile name</label>
              <input
                type="text"
                className="form-control"
                id="nickname"
                value={newCar.nickname}
                onChange={(e) => setNewCar({ ...newCar, nickname: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="make">Make</label>
              <input
                type="text"
                className="form-control"
                id="make"
                value={newCar.make}
                onChange={(e) => setNewCar({ ...newCar, make: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="model">Model</label>
              <input
                type="text"
                className="form-control"
                id="model"
                value={newCar.model}
                onChange={(e) => setNewCar({ ...newCar, model: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="connectors">Supported plugs</label>
              <select
                multiple
                className="form-control form-control--multi"
                id="connectors"
                value={newCar.connectorTypes}
                onChange={(event) =>
                  setNewCar({
                    ...newCar,
                    connectorTypes: Array.from(event.target.selectedOptions, (option) => option.value),
                  })
                }
              >
                {CONNECTOR_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="ac">Max AC power</label>
              <input
                type="text"
                className="form-control"
                id="ac"
                value={newCar.maxAcPowerKw}
                onChange={(e) => setNewCar({ ...newCar, maxAcPowerKw: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="dc">Max DC power</label>
              <input
                type="text"
                className="form-control"
                id="dc"
                value={newCar.maxDcPowerKw}
                onChange={(e) => setNewCar({ ...newCar, maxDcPowerKw: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="range">Estimated range</label>
              <input
                type="text"
                className="form-control"
                id="range"
                value={newCar.rangeKm}
                onChange={(e) => setNewCar({ ...newCar, rangeKm: e.target.value })}
              />
            </div>
            <div className="user-account__btn__outer-box">
              <button type="submit" className="user-account__btn">
                Save profile
              </button>
              <button type="button" className="user-account__btn" onClick={resetForm}>
                Clear form
              </button>
            </div>
          </form>
          {statusMessage ? <p className="user-account__status">{statusMessage}</p> : null}
        </div>

        <div className="user-account__back-btn__outer-box">
          <button onClick={dashboardHandler} className="user-account__btn">
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserAccount;
