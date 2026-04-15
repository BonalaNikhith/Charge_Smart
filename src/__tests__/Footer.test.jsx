/* eslint-disable testing-library/prefer-screen-queries */
import React from 'react';
import { render } from '@testing-library/react';
import Footer from "../components/Footer";

describe('Footer', () => {
  it('renders three buttons', () => {
    const { getByText } = render(
      <Footer
        setOpenSearchBar={() => {}}
        setShowList={() => {}}
        clearPlugFilter={() => {}}
      />
    );
    expect(getByText('Search Form')).toBeInTheDocument();
    expect(getByText('Show List')).toBeInTheDocument();
    expect(getByText('Reset Filter')).toBeInTheDocument();
  });

});
