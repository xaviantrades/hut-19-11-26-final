import { raffleMarkup } from './markup.js';
import { mountWave } from '../../../components/wave-background.js';
import { bottomNavigation } from '../../../components/navigation/bottom-navigation.js';

export default {
  id: 'raffle', title: 'Raffle Lucky Winner — HUT 8 AI',
  styles: ['./protected/allpoups.css', './protected/wave-background.css', './src/pages/protected/raffle/style.css'],
  render({ legacyUrl }) {
    return `<div class="waves" aria-hidden="true"></div>${raffleMarkup}${bottomNavigation({ current: 'raffle', legacyUrl })}<div style="padding-bottom:75px"></div>`;
  },
  mount({ root, scope, logger }) {
    const { signal } = scope;
    const get = id => { const el = root.querySelector(`#${id}`); if (!el) throw new Error(`Raffle element #${id} is missing`); return el; };
    const countdown = get('luckyCountdown'), number = get('lastLuckyNumber'), status = get('drawStatus');
    const popup = get('buyPopup'), selectedNumber = get('selectedNumber'), selectedText = get('selectedText');
    const numbers = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(4, '0'));
    const saved = localStorage.getItem('lastLuckyNumber');
    if (saved) number.textContent = saved;
    function nextDraw() {
      const now = new Date(), next = new Date(); next.setHours(19, 0, 0, 0);
      if (now >= next) next.setDate(next.getDate() + 1);
      return next;
    }
    let target = nextDraw();
    function update() {
      const difference = target - new Date();
      if (difference <= 0) {
        countdown.textContent = '00:00:00';
        const lucky = numbers[Math.floor(Math.random() * numbers.length)];
        localStorage.setItem('lastLuckyNumber', lucky); number.textContent = lucky;
        number.classList.remove('reveal'); void number.offsetWidth; number.classList.add('reveal');
        status.textContent = '🎉 Lucky number revealed!'; target = nextDraw(); return;
      }
      let seconds = Math.floor(difference / 1000);
      const hours = Math.floor(seconds / 3600); seconds %= 3600;
      const minutes = Math.floor(seconds / 60); seconds %= 60;
      countdown.textContent = [hours, minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');
      status.innerHTML = 'Price Pool <span style="display:inline-block;padding:3px 8px;font-size:11px;font-weight:600;color:#00e676;letter-spacing:4px">UGX: 200,000</span>';
    }
    update(); const interval = setInterval(update, 1000); scope.onDispose(() => clearInterval(interval));
    for (const card of root.querySelectorAll('.raffle-card')) {
      card.addEventListener('click', event => {
        const isBuyButton = event.target.closest('.buy-btn');
        if (isBuyButton) event.stopPropagation();
        card.classList.add('flipped');
        selectedNumber.textContent = card.dataset.number; selectedText.textContent = card.dataset.number;
        if (isBuyButton) popup.classList.add('show');
        else {
          const timer = setTimeout(() => popup.classList.add('show'), 500);
          scope.onDispose(() => clearTimeout(timer));
        }
      }, { signal });
    }
    get('closePopup').addEventListener('click', () => popup.classList.remove('show'), { signal });
    popup.addEventListener('click', event => { if (event.target === popup) popup.classList.remove('show'); }, { signal });
    // The legacy page never attached a purchase handler. Do not invent one.
    get('confirmBuy').addEventListener('click', () => window.alert('Raffle purchase is not available yet.'), { signal });
    scope.onDispose(mountWave(root.querySelector('.waves'), { onUnavailable: () => logger.warn('WebGL is unavailable', { module: 'wave-background' }) }));
  },
  unmount() {}
};
