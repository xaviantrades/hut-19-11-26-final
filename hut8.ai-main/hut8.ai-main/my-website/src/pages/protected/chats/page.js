import { chatsMarkup } from './markup.js';
import { mountWave } from '../../../components/wave-background.js';
import { bottomNavigation } from '../../../components/navigation/bottom-navigation.js';

export default {
  id: 'chats', title: 'General Announcements — HUT 8 AI',
  styles: ['./protected/wave-background.css', './src/pages/protected/chats/style.css'],
  render({ legacyUrl }) {
    return `<div class="waves" aria-hidden="true"></div>${chatsMarkup}${bottomNavigation({ current: 'chats', legacyUrl })}<div style="padding-bottom:75px"></div>`;
  },
  mount({ root, scope, logger, reportError }) {
    const { signal } = scope;
    const list = root.querySelector('#message-list');
    if (!list) throw new Error('Announcements container is missing');
    scope.onDispose(mountWave(root.querySelector('.waves'), { onUnavailable: () => logger.warn('WebGL is unavailable', { module: 'wave-background' }) }));
    const fail = error => {
      if (signal.aborted) return;
      reportError(error, { module: 'chats', operation: 'subscribe to broadcasts' });
      list.innerHTML = '<p class="empty-state">Failed to load messages.</p>';
    };
    import('../../../services/firebase/firebase.js').then(({ subscribeToBroadcasts }) => {
      if (signal.aborted) return;
      const unsubscribe = subscribeToBroadcasts(snapshot => {
        if (signal.aborted) return;
        list.replaceChildren();
        if (snapshot.empty) { list.innerHTML = '<p class="empty-state">No announcements yet.</p>'; return; }
        snapshot.forEach(docSnap => {
          const data = docSnap.data();
          const card = document.createElement('div'); card.className = 'text-card';
          const text = document.createElement('p');
          text.style.cssText = 'color:white;font-family:sans-serif;font-size:14px;line-height:1.4;padding:8px 12px;border-radius:8px;max-width:100%;margin:4px 0;box-shadow:0 1px 1px rgba(0,0,0,.1);word-wrap:break-word';
          text.textContent = data.message || '';
          const time = document.createElement('div'); time.className = 'message-time';
          time.textContent = !data.createdAt ? 'Sending...' : typeof data.createdAt.toDate === 'function' ? data.createdAt.toDate().toLocaleString() : data.createdAt;
          card.append(text, time); list.append(card);
        });
      }, fail);
      if (signal.aborted) unsubscribe(); else scope.onDispose(unsubscribe);
    }).catch(fail);
  },
  unmount() {}
};
