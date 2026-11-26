import './style.css';
import { setSoundEnabled } from './audio/sfx';
import { LocalStore } from './storage/localStore';
import { mountApp, navigate, registerScreen } from './ui/router';
import { renderAuth } from './ui/screens/auth';
import { renderMenu } from './ui/screens/menu';
import { renderPlay } from './ui/screens/play';
import { renderProfile } from './ui/screens/profile';
import { renderResult } from './ui/screens/result';
import { renderSettings } from './ui/screens/settings';
import { renderShop } from './ui/screens/shop';

registerScreen('auth', renderAuth);
registerScreen('menu', renderMenu);
registerScreen('play', renderPlay);
registerScreen('result', renderResult);
registerScreen('shop', renderShop);
registerScreen('profile', renderProfile);
registerScreen('settings', renderSettings);

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app missing');

mountApp(app);

const user = LocalStore.getCurrentUser();
if (user) {
  setSoundEnabled(user.stats.soundEnabled);
  navigate('menu');
} else {
  navigate('auth');
}

// Unlock audio on first gesture
const unlock = () => {
  setSoundEnabled(LocalStore.getCurrentUser()?.stats.soundEnabled ?? true);
  window.removeEventListener('pointerdown', unlock);
};
window.addEventListener('pointerdown', unlock);
