import { bitcoinMarkup } from './markup.js';
import { mountMarket } from './market.js';
import { mountWave } from '../../../components/wave-background.js';
import { bottomNavigation } from '../../../components/navigation/bottom-navigation.js';

export default {
  id: 'bitcoin-income', title: 'Crypto Investments — HUT 8 AI',
  styles: ['./protected/allpoups.css', './protected/wave-background.css', './protected/btcincom.css', './src/pages/protected/bitcoin-income/style.css'],
  render({ legacyUrl }) {
    return `<div class="waves" aria-hidden="true"></div>${bitcoinMarkup}${bottomNavigation({ current: 'income', legacyUrl })}<div style="padding-bottom:75px"></div>`;
  },
  mount({ root, scope, logger, reportError }) {
    const { signal } = scope;
    const popup = root.querySelector('#buyPopup');
    if (!popup) throw new Error('Crypto purchase popup is missing');
    mountMarket(root, scope, reportError);
    root.querySelector('#closePopup').addEventListener('click', () => popup.classList.remove('show'), { signal });
    // The original page has no purchase handler or balance/slider calculation.
    root.querySelector('#buy-buttoncry').addEventListener('click', () => window.alert('Crypto purchasing is not available yet.'), { signal });
    root.querySelectorAll('[data-percent]').forEach(marker => marker.addEventListener('click', () => {
      root.querySelector('#invest-slider').value = marker.dataset.percent;
    }, { signal }));
    scope.onDispose(mountWave(root.querySelector('.waves'), { onUnavailable: () => logger.warn('WebGL is unavailable', { module: 'wave-background' }) }));
  },
  unmount() {}
};
