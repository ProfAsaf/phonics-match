// The family's Firebase project, for family sync (sync.js). These two values only say which project
// to talk to; they are not secrets (every Firebase web app ships them in its code). Who may read and
// change what is set by the project's Firestore rules (tools/firestore.rules): only a device that
// knows a family's code can reach that family's games. null: family sync is off in this version.
export const FIREBASE = { apiKey: 'AIzaSyAWDTrSQ9ZCX3t0TuDXVOe0WLncr5PxLF0', projectId: 'brain-arcade-family' };
