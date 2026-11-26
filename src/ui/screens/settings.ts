import { LocalStore } from '../../storage/localStore';
import { setSoundEnabled, Sfx } from '../../audio/sfx';
import { navigate } from '../router';

export function renderSettings(root: HTMLElement): void {
  const user = LocalStore.getCurrentUser();
  if (!user) {
    navigate('auth');
    return;
  }

  const paint = () => {
    const u = LocalStore.getCurrentUser()!;
    root.innerHTML = `
      <div class="screen settings-screen">
        <header class="top-bar">
          <button type="button" class="btn btn-ghost back" id="settings-back">←</button>
          <h2>Settings</h2>
          <span class="spacer"></span>
        </header>

        <div class="settings-list">
          <label class="toggle-row">
            <span>Sound effects</span>
            <input type="checkbox" id="tog-sound" ${u.stats.soundEnabled ? 'checked' : ''} />
          </label>
          <label class="toggle-row">
            <span>Haptics</span>
            <input type="checkbox" id="tog-haptics" ${u.stats.hapticsEnabled ? 'checked' : ''} />
          </label>
        </div>

        <button type="button" class="btn btn-danger btn-block" id="logout">Log out</button>
        <p class="muted center">Paint Rush MVP · portrait PWA · local save</p>
      </div>
    `;

    root.querySelector('#settings-back')!.addEventListener('click', () => {
      Sfx.tap();
      navigate('menu');
    });

    root.querySelector('#tog-sound')!.addEventListener('change', (e) => {
      const on = (e.target as HTMLInputElement).checked;
      LocalStore.updateStats((s) => {
        s.soundEnabled = on;
      });
      setSoundEnabled(on);
      Sfx.tap();
    });

    root.querySelector('#tog-haptics')!.addEventListener('change', (e) => {
      const on = (e.target as HTMLInputElement).checked;
      LocalStore.updateStats((s) => {
        s.hapticsEnabled = on;
      });
      Sfx.tap();
    });

    root.querySelector('#logout')!.addEventListener('click', () => {
      LocalStore.logout();
      Sfx.tap();
      navigate('auth');
    });
  };

  setSoundEnabled(user.stats.soundEnabled);
  paint();
}
