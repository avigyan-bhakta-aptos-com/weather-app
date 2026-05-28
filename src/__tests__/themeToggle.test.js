import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

describe('Theme Toggle', () => {
  test('toggles between light and dark themes', () => {
    render(<App />);

    // Check initial theme
    const body = document.body;
    expect(body.classList.contains('dark')).toBe(false);

    // Find the toggle switch
    const toggle = screen.getByRole('checkbox');
    expect(toggle).toBeInTheDocument();

    // Toggle to dark theme
    fireEvent.click(toggle);
    expect(body.classList.contains('dark')).toBe(true);

    // Toggle back to light theme
    fireEvent.click(toggle);
    expect(body.classList.contains('dark')).toBe(false);
  });
});