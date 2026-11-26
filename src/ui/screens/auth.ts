import { LocalStore } from '../../storage/localStore';
import { Sfx, haptic } from '../../audio/sfx';
import { navigate } from '../router';

export function renderAuth(root: HTMLElement): void {
  let mode: 'login' | 'register' = 'login';

  const paint = () => {
    root.innerHTML = `
      <div class="screen auth-screen">
        <div class="auth-hero">
          <img src="/art/easel.svg" alt="" class="auth-easel" />
          <h1 class="brand">Paint Rush</h1>
          <p class="tagline">Paint orders. Beat the clock. Level up your kit.</p>
        </div>

        <div class="panel auth-panel">
          <div class="tabs">
            <button type="button" class="tab ${mode === 'login' ? 'active' : ''}" data-mode="login">Log in</button>
            <button type="button" class="tab ${mode === 'register' ? 'active' : ''}" data-mode="register">Sign up</button>
          </div>
          <form class="auth-form" id="auth-form">
            <label>
              <span>Username</span>
              <input name="username" autocomplete="username" maxlength="24" required placeholder="painterpro" />
            </label>
            <label>
              <span>Password</span>
              <input name="password" type="password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" required placeholder="••••••••" />
            </label>
            <p class="form-error" id="auth-error" hidden></p>
            <button type="submit" class="btn btn-primary btn-block">
              ${mode === 'login' ? 'Let’s paint!' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    `;

    root.querySelectorAll<HTMLButtonElement>('.tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode as 'login' | 'register';
        Sfx.tap();
        paint();
      });
    });

    const form = root.querySelector<HTMLFormElement>('#auth-form')!;
    const err = root.querySelector<HTMLElement>('#auth-error')!;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const username = String(fd.get('username') ?? '');
      const password = String(fd.get('password') ?? '');
      err.hidden = true;
      const result =
        mode === 'login'
          ? await LocalStore.login(username, password)
          : await LocalStore.register(username, password);
      if (!result.ok) {
        err.textContent = result.error;
        err.hidden = false;
        Sfx.fail();
        return;
      }
      Sfx.success();
      haptic(15);
      navigate('menu');
    });
  };

  paint();
}
