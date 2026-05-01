import React from 'react';
import { render } from '@testing-library/react';
import PlugType from '../components/PlugType';

describe('PlugType component', () => {
  it('renders correctly', () => {
    const { container } = render(<PlugType />);
    expect(container).toMatchSnapshot();
  });
});
