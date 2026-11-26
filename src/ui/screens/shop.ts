import { SHOP_ITEMS } from '../../data/shop';
import { LocalStore } from '../../storage/localStore';
import { Sfx, haptic } from '../../audio/sfx';
import { navigate } from '../router';

export function renderShop(root: HTMLElement): void {
  const paint = () => {
    const user = LocalStore.getCurrentUser();
    if (!user) {
      navigate('auth');
      return;
    }
    const owned = new Set(user.stats.ownedTools);

    root.innerHTML = `
      <div class="screen shop-screen">
        <header class="top-bar">
          <button type="button" class="btn btn-ghost back" id="shop-back">←</button>
          <h2>Shop</h2>
          <div class="coin-pill"><span class="coin-icon">$</span><strong>${user.stats.balance}</strong></div>
        </header>
        <p class="screen-lead">Upgrade your kit — tools stay forever.</p>
        <div class="shop-list" id="shop-list">
          ${SHOP_ITEMS.map((item) => {
            const isOwned = owned.has(item.id);
            const locked = !item.available;
            return `
              <article class="shop-item ${isOwned ? 'owned' : ''} ${locked ? 'locked' : ''}">
                <div class="shop-icon">${item.icon}</div>
                <div class="shop-meta">
                  <h3>${item.name}</h3>
                  <p>${item.description}</p>
                </div>
                <div class="shop-action">
                  ${
                    isOwned
                      ? `<span class="owned-badge">Owned</span>`
                      : locked
                        ? `<span class="soon-badge">Soon</span>`
                        : item.price === 0
                          ? `<span class="owned-badge">Free</span>`
                          : `<button type="button" class="btn btn-buy" data-buy="${item.id}" data-price="${item.price}">$${item.price}</button>`
                  }
                </div>
              </article>
            `;
          }).join('')}
        </div>
        <p class="hint" id="shop-hint" hidden></p>
      </div>
    `;

    root.querySelector('#shop-back')!.addEventListener('click', () => {
      Sfx.tap();
      navigate('menu');
    });

    root.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buy as import('../../types').ToolId;
        const price = Number(btn.dataset.price);
        const result = LocalStore.buyTool(id, price);
        const hint = root.querySelector<HTMLElement>('#shop-hint')!;
        if (!result.ok) {
          hint.textContent = result.error;
          hint.hidden = false;
          Sfx.fail();
          return;
        }
        Sfx.buy();
        haptic([10, 30, 10]);
        paint();
      });
    });
  };

  paint();
}
