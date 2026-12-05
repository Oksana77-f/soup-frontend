import { h } from './dom';

const darkSystem = matchMedia('(prefers-color-scheme: dark)');
// The switch is created again on every view. One listener updates whichever is on the page.
darkSystem.addEventListener('change', () => document.querySelectorAll<HTMLElement>('.theme-switch').forEach(label));

/** Follows the system until the visitor presses the switch. */
export function themeSwitch(): HTMLButtonElement {
  const button = h('button', { class: 'theme-switch', type: 'button' });
  button.addEventListener('click', () => {
    const theme = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage can be blocked. The switch still works until the page is closed.
    }
    label(button);
  });
  label(button);
  return button;
}

function label(button: HTMLElement): void {
  button.textContent = isDark() ? 'Light theme' : 'Dark theme';
}

function isDark(): boolean {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : darkSystem.matches;
}
