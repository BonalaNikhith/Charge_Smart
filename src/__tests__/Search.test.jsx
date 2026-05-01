import React from 'react';
import { render } from '@testing-library/react';
import Search from '../components/Search';

const renderSearch = () =>
  render(
    <Search
      setchargeSites={() => {}}
      setReturnedPlugType={() => {}}
      onSearchComplete={() => {}}
      currentCity="Bengaluru"
      setActiveVehicleProfileId={() => {}}
      setShowCompatibleOnly={() => {}}
      vehicleProfiles={[]}
    />
  );

describe('Search', () => {
  it('renders correctly', () => {
    const { asFragment } = renderSearch();
    expect(asFragment()).toMatchSnapshot();
  });

  it('contains the expected input fields', () => {
    const { getByPlaceholderText } = renderSearch();
    expect(getByPlaceholderText('Distance in km')).toBeInTheDocument();
    expect(getByPlaceholderText('City in India')).toBeInTheDocument();
  });
});
