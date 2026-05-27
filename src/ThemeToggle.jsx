/* src/ThemeToggle.jsx */

import React, { useState } from 'react';

const ThemeToggle = () => {
  const [theme, setTheme] = useState('light-theme');

  const toggleTheme = () => {
    setTheme(theme === 'light-theme' ? 'dark-theme' : 'light-theme');
  };

  return (
    <button onClick={toggleTheme}>
      Toggle {theme}
    </button>
  );
};

export default ThemeToggle;