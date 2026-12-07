// The backend owns credential verification and its HTTP-only session cookie.
export function createSessionApi({ apiOrigin = '', fetcher = fetch } = {}) {
  const base = apiOrigin ? new URL(apiOrigin) : null;
  if (base && base.protocol !== 'https:' && base.hostname !== 'localhost' && base.hostname !== '127.0.0.1') {
    throw new Error('Session API must use HTTPS');
  }
  async function request(path, { method = 'GET', body, signal } = {}) {
    const response = await fetcher(base ? new URL(path, base).href : path, {
      method, credentials: base ? 'include' : 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body), signal, cache: 'no-store'
    });
    let data;
    try { data = await response.json(); }
    catch (error) { throw new Error(`Session API returned an invalid response (${response.status})`, { cause: error }); }
    return { ok: response.ok, status: response.status, data };
  }
  return {
    current: signal => request('/api/me', { signal }),
    signup: (phone, password, signal) => request('/api/signup', { method: 'POST', body: { phone, password }, signal }),
    login: (phone, password, signal) => request('/api/login', { method: 'POST', body: { phone, password }, signal }),
    logout: signal => request('/api/logout', { method: 'POST', signal })
  };
}
