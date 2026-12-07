// Lazily imported only by pages that need Firestore.
import { getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, collection, query, orderBy, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig } from '../../config/firebase-config.js';

const app = getApps().find(candidate => candidate.name === '[DEFAULT]') || initializeApp(firebaseConfig);
const db = getFirestore(app);

// Preserve the original collection and ordering. The caller owns the unsubscribe.
export function subscribeToBroadcasts(onData, onError) {
  return onSnapshot(query(collection(db, 'broadcasts'), orderBy('createdAt', 'desc')), onData, onError);
}
