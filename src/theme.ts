import { h } from './dom';

const darkSystem = matchMedia('(prefers-color-scheme: dark)');

/** Follows the system until the visitor presses the switch. */
export function themeSwitch(): HTMLButtonElement {
  const button = h('button', { class: 'theme-switch', type: 'button' });
  const update = () => {
    button.textContent = isDark() ? 'Light theme' : 'Dark theme';
  };
  button.addEventListener('click', () => {
    const theme = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage can be blocked. The switch still works until the page is closed.
    }
    update();
  });
  // The button is created again on every view, so the latest one owns the listener.
  darkSystem.onchange = update;
  update();
  return button;
}

function isDark(): boolean {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : darkSystem.matches;
}
