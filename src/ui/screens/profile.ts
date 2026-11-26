import { SHOP_ITEMS } from '../../data/shop';
import { levelFromXp } from '../../game/leveling';
import { LocalStore } from '../../storage/localStore';
import { Sfx } from '../../audio/sfx';
import { navigate } from '../router';

export function renderProfile(root: HTMLElement): void {
  const user = LocalStore.getCurrentUser();
  if (!user) {
    navigate('auth');
    return;
  }
  const { stats } = user;
  const tools = SHOP_ITEMS.filter((i) => stats.ownedTools.includes(i.id));
  const prog = levelFromXp(stats.xp);

  root.innerHTML = `
    <div class="screen profile-screen">
      <header class="top-bar">
        <button type="button" class="btn btn-ghost back" id="profile-back">←</button>
        <h2>Profile</h2>
        <span class="spacer"></span>
      </header>

      <div class="profile-card">
        <div class="avatar" aria-hidden="true">${user.username.slice(0, 1).toUpperCase()}</div>
        <h3>${escapeHtml(user.username)}</h3>
        <p class="level-badge inline">Lv ${stats.level}</p>
        <p>Painter since ${new Date(user.createdAt).toLocaleDateString()}</p>
        <div class="xp-bar slim">
          <div class="xp-fill" style="width:${Math.round((prog.intoLevel / prog.need) * 100)}%"></div>
        </div>
        <p class="muted">${prog.intoLevel} / ${prog.need} XP to next level</p>
      </div>

      <div class="stat-row">
        <div class="stat-chip"><span>Balance</span><strong>$${stats.balance}</strong></div>
        <div class="stat-chip"><span>Orders</span><strong>${stats.completedOrders}</strong></div>
        <div class="stat-chip"><span>Best</span><strong>${stats.bestAccuracy}%</strong></div>
      </div>

      <h3 class="section-title">Your tools</h3>
      <div class="tool-chips">
        ${tools.map((t) => `<span class="tool-chip">${t.icon} ${t.name}</span>`).join('') || '<p class="muted">Just the basic brush for now.</p>'}
      </div>
    </div>
  `;

  root.querySelector('#profile-back')!.addEventListener('click', () => {
    Sfx.tap();
    navigate('menu');
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
