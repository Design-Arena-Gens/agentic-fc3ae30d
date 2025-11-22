(function initFirebase() {
  const config = window.NEURO_FIREBASE_CONFIG || {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  };

  // Detect if Firebase SDK is present
  if (typeof firebase === 'undefined') {
    console.warn('[NeuroNexus] Firebase SDK not loaded. Auth/DB features will fallback to localStorage.');
    window.NN_FIREBASE_AVAILABLE = false;
    return;
  }

  try {
    firebase.initializeApp(config);
    window.NN_FIREBASE_AVAILABLE = true;
    window.NN_AUTH = firebase.auth();
    window.NN_DB = firebase.database();
  } catch (err) {
    console.warn('[NeuroNexus] Firebase init error. Using fallback:', err);
    window.NN_FIREBASE_AVAILABLE = false;
  }
})();
