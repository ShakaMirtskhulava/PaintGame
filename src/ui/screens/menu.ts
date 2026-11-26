import { levelFromXp } from '../../game/leveling';
import { LocalStore } from '../../storage/localStore';
import { Sfx, haptic } from '../../audio/sfx';
import { navigate } from '../router';

export function renderMenu(root: HTMLElement): void {
  const user = LocalStore.getCurrentUser();
  if (!user) {
    navigate('auth');
    return;
  }
  const { stats } = user;
  const prog = levelFromXp(stats.xp);
  const pct = Math.round((prog.intoLevel / prog.need) * 100);

  root.innerHTML = `
    <div class="screen menu-screen">
      <header class="menu-header">
        <div class="menu-identity">
          <div class="avatar-sm">${escapeHtml(user.username.slice(0, 1).toUpperCase())}</div>
          <div>
            <p class="eyebrow">Painter</p>
            <h2 class="player-name">${escapeHtml(user.username)}</h2>
          </div>
        </div>
        <div class="coin-pill" title="Balance">
          <span class="coin-icon" aria-hidden="true">$</span>
          <strong>${stats.balance}</strong>
        </div>
      </header>

      <section class="menu-hero-card">
        <img src="/art/easel.svg" alt="" class="menu-easel" />
        <div class="menu-hero-copy">
          <img src="/art/brush.svg" alt="" class="menu-brush" />
          <h1 class="brand brand-sm">Paint Rush</h1>
          <p class="menu-sub">Customers are waiting for your masterpiece!</p>
        </div>
      </section>

      <section class="level-card">
        <div class="level-card-top">
          <span class="level-badge">Lv ${stats.level}</span>
          <span class="level-xp">${prog.intoLevel} / ${prog.need} XP</span>
        </div>
        <div class="xp-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="xp-fill" style="width:${pct}%"></div>
        </div>
        <p class="level-hint">Higher levels unlock richer subjects & bigger tips</p>
      </section>

      <div class="stat-row">
        <div class="stat-chip">
          <span>Orders</span>
          <strong>${stats.completedOrders}</strong>
        </div>
        <div class="stat-chip">
          <span>Best</span>
          <strong>${stats.bestAccuracy}%</strong>
        </div>
        <div class="stat-chip">
          <span>Earned</span>
          <strong>$${stats.totalEarned}</strong>
        </div>
      </div>

      <nav class="menu-grid">
        <button type="button" class="menu-card play" data-go="play">
          <span class="menu-ico">🎨</span>
          <span>Play</span>
          <small>Start next order</small>
        </button>
        <button type="button" class="menu-card" data-go="shop">
          <span class="menu-ico">🛒</span>
          <span>Shop</span>
        </button>
        <button type="button" class="menu-card" data-go="profile">
          <span class="menu-ico">👤</span>
          <span>Profile</span>
        </button>
        <button type="button" class="menu-card" data-go="settings">
          <span class="menu-ico">⚙️</span>
          <span>Settings</span>
        </button>
      </nav>
    </div>
  `;

  root.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Sfx.tap();
      haptic(10);
      navigate(btn.dataset.go as 'play' | 'shop' | 'profile' | 'settings');
    });
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
