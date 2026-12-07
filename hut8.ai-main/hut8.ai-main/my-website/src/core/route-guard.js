// This is only a navigation guard. Real authorization must be enforced by the
// session backend, Firestore Security Rules and any other trusted services.
export async function requireSession(session, signal) {
  const { ok, status, data } = await session.current(signal);
  if (status === 401) return false;
  if (!ok) throw new Error(`Unable to check session (${status})`);
  return data.authenticated === true;
}
