// Don't Touch — Firebase Analytics (Web only; skipped inside Android WebView)
if (!window.AndroidBridge) {
  const firebaseConfig = {
    apiKey: "AIzaSyBM89YVnjawV4ngVVXvicPrEYOS6fFum7A",
    authDomain: "donttouch-game.firebaseapp.com",
    projectId: "donttouch-game",
    storageBucket: "donttouch-game.firebasestorage.app",
    messagingSenderId: "552531273232",
    appId: "1:552531273232:web:bc5de9fa6849a4fad5cc95",
    measurementId: "G-K2RRHHFQ6Y"
  };

  Promise.all([
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js")
  ])
    .then(async ([{ initializeApp }, { getAnalytics, isSupported }]) => {
      if (await isSupported()) {
        const app = initializeApp(firebaseConfig);
        window.firebaseApp = app;
        window.firebaseAnalytics = getAnalytics(app);
      }
    })
    .catch(() => {});
}
