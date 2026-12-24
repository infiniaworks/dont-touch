# Online Global Leaderboard Setup (Free Google Firebase Firestore)

**Don't Touch** uses **Google Firebase Firestore** via lightweight HTTPS REST (`src/leaderboard.js`) — zero SDK bloat, free Spark tier, and works identically on **https://donttouch.infiniaworks.id/** and the **Android APK**.

## 1. Create a Free Firebase Project (~1 minute)
1. Go to **https://console.firebase.google.com/** and click **Add project** (e.g. `dont-touch-game`).
2. Turn off Google Analytics if you want it super fast & simple, then click **Create project**.
3. Open **Build → Firestore Database → Create database**.
   - Location: **`asia-southeast2` (Jakarta)** or **`asia-southeast1` (Singapore)** (fastest for Indonesia!).
   - Start in **Production mode**.

## 2. Paste Safe Leaderboard Security Rules
Open **Firestore Database → Rules** and replace the contents with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /leaderboard/{docId} {
      // Anyone can read the global leaderboard
      allow read: if true;

      // Anyone can submit a new validated score (NO edit or delete allowed!)
      allow create: if request.resource.data.keys().hasOnly([
          'nickname', 'score', 'timeSec', 'bonus', 'stageLabel', 'stageColor', 'createdAt'
        ])
        && request.resource.data.nickname is string
        && request.resource.data.nickname.size() >= 1
        && request.resource.data.nickname.size() <= 18
        && request.resource.data.score is int
        && request.resource.data.score >= 0
        && request.resource.data.score <= 100000
        && request.resource.data.timeSec is int
        && request.resource.data.timeSec >= 0
        && request.resource.data.bonus is int
        && request.resource.data.bonus >= 0;

      allow update, delete: if false;
    }
  }
}
```
Click **Publish**.

## 3. Create the Composite Index (for Fast Top-25 Sorting)
When the game first queries `orderBy(score DESC, createdAt ASC)`, Firestore will log a one-click link to create the index — or create it manually under **Firestore Database → Indexes → Composite → Add index**:
- Collection: `leaderboard`
- Fields: `score` (**Descending**), `createdAt` (**Ascending**)

## 4. Connect Your Firebase Project ID
Go to **Project Settings (gear icon) → General** and copy:
- **Project ID** (e.g., `dont-touch-game`)
- **Web API Key** (optional, e.g., `AIzaSy...` — safe to expose publicly with the Rules above!)

Paste them into `DEFAULT_CONFIG` at the top of `src/leaderboard.js` (or send them to me and I'll wire + rebuild + push!):
```js
const DEFAULT_CONFIG = {
  projectId: 'dont-touch-game',
  apiKey: 'AIzaSy...',
  collection: 'leaderboard',
};
```
