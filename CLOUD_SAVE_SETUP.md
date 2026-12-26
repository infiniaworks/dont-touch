# Cloud Journey Save Setup (Google Firebase Firestore)

**Don't Touch** now saves every player's full journey (best score, run history, all 11 worlds, checkpoints, unlocked stories, coins, costumes, equipped look, and ad-free status) to **Google Firebase Firestore** (`donttouch-game`) under the **`player_saves`** collection — powered by a simple **username + salted PBKDF2-SHA256 password hash** (`src/cloudsave.js`).

> **Important:** Firestore Production Mode blocks any collection that isn't listed in your Rules. You **must publish the updated Rules below** so players can create accounts and sync their saves!

---

## 1. Update Firestore Security Rules (Required — ~30 seconds)
Open **Firebase Console → `donttouch-game` → Build → Firestore Database → Rules**, keep your existing `leaderboard` rule, and add the `player_saves` block:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /leaderboard/{docId} {
      allow read: if true;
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

    match /player_saves/{usernameKey} {
      allow read: if true;

      allow create, update: if usernameKey.matches('^[a-z0-9][a-z0-9._-]{1,18}[a-z0-9]$')
        && request.resource.data.keys().hasOnly([
          'usernameKey', 'displayName', 'salt', 'passwordHash',
          'bestScore', 'maxLevel', 'coins', 'updatedAt', 'journeyJson'
        ])
        && request.resource.data.usernameKey == usernameKey
        && request.resource.data.displayName is string
        && request.resource.data.displayName.size() >= 3
        && request.resource.data.displayName.size() <= 20
        && request.resource.data.salt is string
        && request.resource.data.salt.size() >= 16
        && request.resource.data.salt.size() <= 64
        && request.resource.data.passwordHash is string
        && request.resource.data.passwordHash.size() >= 16
        && request.resource.data.passwordHash.size() <= 128
        && request.resource.data.bestScore is int
        && request.resource.data.bestScore >= 0
        && request.resource.data.bestScore <= 1000000
        && request.resource.data.maxLevel is int
        && request.resource.data.maxLevel >= 0
        && request.resource.data.maxLevel <= 20000
        && request.resource.data.coins is int
        && request.resource.data.coins >= 0
        && request.resource.data.coins <= 1000000
        && request.resource.data.journeyJson is string
        && request.resource.data.journeyJson.size() <= 65536;

      allow delete: if false;
    }
  }
}
```
Click **Publish**.

---

## 2. Security Note (Simple Username/Password vs. Google Sign-In)
- Passwords are **never stored in plaintext** — every password is hashed client-side using **PBKDF2-SHA256** (`60,000` rounds + unique random 16-byte salt).
- The UI reminds players to use a **simple game password** (never reuse email/bank passwords).
- **Want server-enforced login (`request.auth.uid`) + "Continue with Google" later?**
  Enable **Firebase Console → Build → Authentication → Sign-in method** (**Google** + **Email/Password**), lock `player_saves/{uid}` to `request.auth.uid == uid`, and pass your Firebase Web SDK config to upgrade `src/cloudsave.js`. (Note: Google Sign-In inside the Android APK also requires adding your Upload & Play App Signing SHA-1 fingerprints in Firebase Project Settings.)
