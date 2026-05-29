import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

describe('ThemeToggle', () => {
  test('toggles between light and dark themes', () => {
    render(<App />);

    // Check initial theme
    expect(screen.getByText(/Switch to Dark Theme/i)).toBeInTheDocument();

    // Click the toggle button
    fireEvent.click(screen.getByText(/Switch to Dark Theme/i));

    // Check if the theme has changed
    expect(screen.getByText(/Switch to Light Theme/i)).toBeInTheDocument();
    expect(document.body.classList.contains('dark')).toBe(true);

    // Click again to toggle back
    fireEvent.click(screen.getByText(/Switch to Light Theme/i));

    // Check if the theme has changed back
    expect(screen.getByText(/Switch to Dark Theme/i)).toBeInTheDocument();
    expect(document.body.classList.contains('dark')).toBe(false);
  });
});