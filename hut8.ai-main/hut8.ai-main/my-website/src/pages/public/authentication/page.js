import { authenticationMarkup } from './markup.js';
import { mountWave } from '../../../components/wave-background.js';

export default {
  id: 'authentication',
  title: 'HUT 8 AI — Sign up or log in',
  styles: ['./public/wave-background.css', './src/pages/public/authentication/style.css'],
  render() { return `<div class="waves" aria-hidden="true"></div>${authenticationMarkup}`; },
  mount({ root, scope, session, openDashboard, reportError, logger }) {
    const { signal } = scope;
    const el = id => {
      const element = root.querySelector(`#${id}`);
      if (!element) throw new Error(`Authentication element #${id} is missing`);
      return element;
    };
    const signup = el('authSignupForm');
    const login = el('authLoginForm');
    const tabSignup = el('authTabSignup');
    const tabLogin = el('authTabLogin');
    const switchText = el('authSwitchText');
    const newCode = id => { el(id).textContent = Math.random().toString(36).slice(2, 7).toUpperCase(); };
    function showLogin(show = true) {
      signup.classList.toggle('auth-hidden', show);
      login.classList.toggle('auth-hidden', !show);
      tabSignup.classList.toggle('auth-active', !show);
      tabLogin.classList.toggle('auth-active', show);
      switchText.innerHTML = show
        ? `Don't have an account? <a id="authToSignup" href="#">Sign up</a>`
        : `Already have an account? <a id="authToLogin" href="#">Log in</a>`;
    }
    function status(id, text, type = '') {
      const node = el(id);
      node.className = `auth-msg${type ? ` auth-${type}` : ''}`;
      node.textContent = text;
    }
    function delayed(fn, ms) {
      const timer = setTimeout(() => { if (!signal.aborted) fn(); }, ms);
      scope.onDispose(() => clearTimeout(timer));
    }
    tabSignup.addEventListener('click', () => showLogin(false), { signal });
    tabLogin.addEventListener('click', () => showLogin(true), { signal });
    switchText.addEventListener('click', event => {
      if (event.target.closest('#authToLogin, #authToSignup')) {
        event.preventDefault();
        showLogin(event.target.id === 'authToLogin');
      }
    }, { signal });
    root.querySelectorAll('[data-refresh-code]').forEach(button =>
      button.addEventListener('click', () => newCode(button.dataset.refreshCode), { signal }));
    newCode('authSCode');
    newCode('authLCode');
    const captchaCorrect = (input, code) => el(input).value.trim().toUpperCase() === el(code).textContent;
    signup.addEventListener('submit', async event => {
      event.preventDefault();
      const phone = el('authSName').value.trim();
      const password = el('authSpass').value;
      if (password !== el('authSPass').value) return status('authSMsg', 'Passwords do not match.', 'err');
      if (password.length < 8) return status('authSMsg', 'Password must contain at least 8 characters.', 'err');
      if (!captchaCorrect('authSCaptcha', 'authSCode')) {
        status('authSMsg', 'Incorrect code. Try again.', 'err'); newCode('authSCode'); el('authSCaptcha').value = ''; return;
      }
      status('authSMsg', 'Creating your account...');
      try {
        const { ok, data } = await session.signup(phone, password, signal);
        if (signal.aborted) return;
        if (!ok) { status('authSMsg', data.error || 'Unable to create account.', 'err'); newCode('authSCode'); return; }
        status('authSMsg', 'Account created successfully!', 'ok');
        signup.reset(); newCode('authSCode'); delayed(() => showLogin(true), 1000);
      } catch (error) {
        if (signal.aborted) return;
        reportError(error, { module: 'authentication', operation: 'signup' });
        status('authSMsg', 'Unable to reach the server. Please try again.', 'err'); newCode('authSCode');
      }
    }, { signal });
    login.addEventListener('submit', async event => {
      event.preventDefault();
      if (!captchaCorrect('authLCaptcha', 'authLCode')) {
        status('authLMsg', 'Incorrect code. Try again.', 'err'); newCode('authLCode'); el('authLCaptcha').value = ''; return;
      }
      status('authLMsg', 'Logging in...');
      try {
        const { ok, data } = await session.login(el('authLEmail').value.trim(), el('authLPass').value, signal);
        if (signal.aborted) return;
        if (!ok) { status('authLMsg', data.error || 'Incorrect phone number or password.', 'err'); newCode('authLCode'); return; }
        status('authLMsg', 'Login successful!', 'ok');
        delayed(openDashboard, 500);
      } catch (error) {
        if (signal.aborted) return;
        reportError(error, { module: 'authentication', operation: 'login' });
        status('authLMsg', 'Unable to reach the server. Please try again.', 'err'); newCode('authLCode');
      }
    }, { signal });
    const disposeWave = mountWave(root.querySelector('.waves'), { onUnavailable: () => logger.warn('WebGL is unavailable', { module: 'wave-background' }) });
    scope.onDispose(disposeWave);
    // A 401 is the normal signed-out state, not an application error.
    session.current(signal).then(({ ok, status: code, data }) => {
      if (signal.aborted) return;
      if (ok && data.authenticated) openDashboard();
      else if (!ok && code !== 401) throw new Error(`Session check failed (${code})`);
    }).catch(error => {
      if (signal.aborted) return;
      reportError(error, { module: 'authentication', operation: 'session check' });
      status('authSMsg', 'The login service is unavailable. Please try again later.', 'err');
      status('authLMsg', 'The login service is unavailable. Please try again later.', 'err');
    });
  },
  unmount() {}
};
