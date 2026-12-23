import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ResourceCard from './ResourceCard';

test.each([20, 1000])('production increases beyond %i', production => {
  const updateProduction = jest.fn();
  render(<ResourceCard resource={{ id: 'steel', name: 'Steel', amount: 0, production }}
    delta={0} setDelta={jest.fn()} addAmount={jest.fn()} subtractAmount={jest.fn()}
    updateProduction={updateProduction} />);
  fireEvent.click(screen.getAllByRole('button', { name: '＋' })[1]);
  expect(updateProduction).toHaveBeenCalledWith(production + 1);
});

test('production stops at the safe integer boundary', () => {
  render(<ResourceCard resource={{ id: 'steel', name: 'Steel', amount: 0, production: Number.MAX_SAFE_INTEGER }}
    delta={0} setDelta={jest.fn()} addAmount={jest.fn()} subtractAmount={jest.fn()}
    updateProduction={jest.fn()} />);
  expect(screen.getAllByRole('button', { name: '＋' })[1]).toBeDisabled();
});
