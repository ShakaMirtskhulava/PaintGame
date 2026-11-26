import { awardXp, levelFromXp } from '../../game/leveling';
import { LocalStore } from '../../storage/localStore';
import { haptic, Sfx } from '../../audio/sfx';
import { navigate } from '../router';
import { getLastResult } from './play';

export function renderResult(root: HTMLElement): void {
  const result = getLastResult();
  const user = LocalStore.getCurrentUser();
  if (!result || !user) {
    navigate('menu');
    return;
  }

  let pay = result.pay;
  let doubled = false;
  let claimed = false;
  let leveledUp = false;
  let newLevel = user.stats.level;
  const gainedXp = awardXp(result.accuracy);
  const reaction = customerReaction(result.accuracy);

  const render = () => {
    root.innerHTML = `
      <div class="screen result-screen">
        <div class="result-banner">
          <img src="/art/paint-splash.svg" alt="" class="result-splash" />
          <div class="result-hero ${reaction.tone}">
            <div class="customer-react" aria-hidden="true">${reaction.face}</div>
            <h2>${reaction.title}</h2>
            <p>${reaction.line}</p>
            <p class="subject-tag">Order: ${result.order.subjectName}</p>
          </div>
        </div>

        <div class="result-metrics">
          <div class="score-ring" style="--score:${result.accuracy}">
            <strong>${result.accuracy}%</strong>
            <span>accuracy</span>
          </div>
          <div class="pay-card">
            <p>Customer pays</p>
            <h3>$${pay}</h3>
            <p class="muted">of $${result.maxPay} max</p>
            <p class="xp-gain">+${gainedXp} XP</p>
          </div>
        </div>

        ${
          leveledUp
            ? `<div class="level-up-banner">Level up! You’re now Lv ${newLevel}</div>`
            : ''
        }

        ${
          !claimed && !doubled
            ? `<button type="button" class="btn btn-ad btn-block" id="btn-double">▶ Watch ad · Double pay</button>`
            : ''
        }

        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-block" id="btn-claim">
            ${claimed ? 'Next order' : 'Collect & continue'}
          </button>
          <div class="result-secondary">
            <button type="button" class="btn btn-secondary" id="btn-shop">Shop</button>
            <button type="button" class="btn btn-ghost" id="btn-menu">Menu</button>
          </div>
        </div>

        <div class="modal hidden" id="ad-modal">
          <div class="modal-card ad-card">
            <p class="ad-label">Sponsored</p>
            <div class="fake-ad">
              <div class="fake-ad-art"></div>
              <p>Color Pop Pack</p>
              <span>Mock rewarded ad</span>
            </div>
            <div class="ad-progress"><div id="ad-bar"></div></div>
            <p class="muted" id="ad-status">Watching… 3</p>
          </div>
        </div>
      </div>
    `;

    const doClaim = (): boolean => {
      if (claimed) return false;
      let didLevel = false;
      LocalStore.updateStats((s) => {
        const before = s.level;
        s.balance += pay;
        s.totalEarned += pay;
        s.completedOrders += 1;
        if (result.accuracy > s.bestAccuracy) s.bestAccuracy = result.accuracy;
        s.xp += gainedXp;
        const prog = levelFromXp(s.xp);
        s.level = prog.level;
        if (prog.level > before) {
          didLevel = true;
          leveledUp = true;
          newLevel = prog.level;
        }
      });
      claimed = true;
      result.pay = pay;
      result.doubled = doubled;
      Sfx.coin();
      haptic([10, 20, 10]);
      if (didLevel) Sfx.success();
      return didLevel;
    };

    root.querySelector('#btn-claim')!.addEventListener('click', () => {
      if (!claimed) {
        const didLevel = doClaim();
        if (didLevel) {
          render();
          return;
        }
      }
      navigate('play');
    });

    root.querySelector('#btn-shop')!.addEventListener('click', () => {
      if (!claimed) doClaim();
      navigate('shop');
    });

    root.querySelector('#btn-menu')!.addEventListener('click', () => {
      if (!claimed) doClaim();
      navigate('menu');
    });

    root.querySelector('#btn-double')?.addEventListener('click', () => {
      const modal = root.querySelector<HTMLElement>('#ad-modal')!;
      runMockAd(modal, () => {
        if (doubled || claimed) return;
        doubled = true;
        pay *= 2;
        Sfx.ad();
        Sfx.coin();
        render();
      });
    });
  };

  render();
}

function customerReaction(accuracy: number): { face: string; title: string; line: string; tone: string } {
  if (accuracy >= 90)
    return { face: '🤩', title: 'Masterpiece!', line: 'They love every stroke.', tone: 'great' };
  if (accuracy >= 75)
    return { face: '😄', title: 'Looking good!', line: 'Happy customer, happy wallet.', tone: 'good' };
  if (accuracy >= 55)
    return { face: '🙂', title: 'Not bad…', line: 'They’ll take it — with a few notes.', tone: 'ok' };
  if (accuracy >= 35)
    return { face: '😕', title: 'Hmm…', line: 'Kind of close? Sort of?', tone: 'meh' };
  return { face: '😵', title: 'Oh no…', line: 'Maybe try a bigger brush next time.', tone: 'bad' };
}

function runMockAd(modal: HTMLElement, onDone: () => void): void {
  modal.classList.remove('hidden');
  const bar = modal.querySelector<HTMLElement>('#ad-bar')!;
  const status = modal.querySelector<HTMLElement>('#ad-status')!;
  bar.style.width = '0%';
  let left = 3;
  status.textContent = `Watching… ${left}`;
  const id = window.setInterval(() => {
    left -= 1;
    bar.style.width = `${((3 - left) / 3) * 100}%`;
    if (left <= 0) {
      clearInterval(id);
      bar.style.width = '100%';
      modal.classList.add('hidden');
      onDone();
    } else {
      status.textContent = `Watching… ${left}`;
    }
  }, 1000);
}
