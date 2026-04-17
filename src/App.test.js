import { render, screen } from '@testing-library/react';
import App from './App';

test('renders SmartSpine IoT dashboard', () => {
  render(<App />);
  const headingElement = screen.getByText(/SmartSpine/i);
  expect(headingElement).toBeInTheDocument();
});
