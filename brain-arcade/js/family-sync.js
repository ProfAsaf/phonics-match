// Family sync, wired to this app: the saved data (store.js), when it is safe to apply changes from
// other devices (on "Who's playing?" or a child's home screen, with nothing open on top: never in
// the middle of a round), and when to sync: soon after a save, when the app comes back to the front
// or back online, every two minutes while it's open, and right away when it's put away (v40: a child
// who stops mid-game; in the middle of a round only this device's own changes go out, sync.js). After changes arrive, the app gets a
// 'ba-synced' event (app.js redraws the screen). The UI test can swap in a stand-in for Firebase
// (window.__BA_TEST.syncConfig and syncFetch).
import { store } from './store.js';
import { createSync } from './sync.js';
import { FIREBASE } from './sync-config.js';
import { answerLog } from './answers.js';

export const sync = createSync({
  getData: () => store.data,
  onChange: (ids) => { store.save(); window.dispatchEvent(new CustomEvent('ba-synced', { detail: ids })); },
  canApply: () => !!document.querySelector('.screen.picker, .screen.home') && !document.querySelector('.sheet, .modal-card, .gift-sheet, .team-sheet, .cup-end'),
  storage: localStorage,
  fetchFn: (...a) => (window.__BA_TEST?.syncFetch || window.fetch.bind(window))(...a),
  config: () => window.__BA_TEST?.syncConfig || FIREBASE,
  // then every answer waiting on this device goes to the family's records (answers.js)
  afterCycle: () => answerLog.upload({ req: sync.request, fam: sync.familyPath(), kids: new Set(store.players.map((p) => p.id)) }),
});

let started = false;
export function startSync() {
  store.onSave = () => sync.soon();
  store.onRemove = (id) => sync.removed(id);
  if (started) return;
  started = true;
  setInterval(() => { if (!document.hidden) sync.cycle(); }, 120000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) sync.cycle(); else sync.soon(800); });
  window.addEventListener('online', () => sync.soon(800));
  sync.soon(300);
}
if (typeof window !== 'undefined' && window.__BA_TEST) window.__BA_TEST.sync = sync;
