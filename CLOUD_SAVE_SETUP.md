# Cloud Journey Save & 4-Player Versus Setup (Google Firebase Firestore)

**Don't Touch** uses **Google Firebase Firestore** (`donttouch-game`) for:
1. **`leaderboard`** — Global high scores
2. **`player_saves`** — Cloud Journey Save (simple username + salted PBKDF2-SHA256 password hash, coins, costumes, 11 worlds, stories, saved friends)
3. **`versus_rooms`**, **`versus_players`**, **`versus_invites`** — Live 4-player Versus Multiplayer rooms, invitations, conflict-free player sync & PvP clash push events!

---

## Complete Firestore Security Rules (Copy, Paste & Publish)
Open **Firebase Console → `donttouch-game` → Build → Firestore Database → Rules**, replace everything with the block below, and click **Publish**:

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

    match /versus_rooms/{roomId} {
      allow read: if true;
      allow create, update: if roomId.matches('^vs_[a-z0-9]{6}$')
        && request.resource.data.durationSec is int
        && request.resource.data.durationSec >= 60
        && request.resource.data.durationSec <= 120
        && request.resource.data.status in ['lobby', 'playing', 'finished'];
      allow delete: if false;
    }

    match /versus_players/{playerDocId} {
      allow read: if true;
      allow create, update: if playerDocId.matches('^vs_[a-z0-9]{6}__[a-z0-9._-]{3,20}$')
        && request.resource.data.score is int
        && request.resource.data.score >= 0
        && request.resource.data.score <= 1000000
        && request.resource.data.kos is int
        && request.resource.data.kos >= 0
        && request.resource.data.kos <= 10000;
      allow delete: if false;
    }

    match /versus_invites/{usernameKey} {
      allow read: if true;
      allow create, update: if usernameKey.matches('^[a-z0-9][a-z0-9._-]{1,18}[a-z0-9]$')
        && request.resource.data.status in ['pending', 'accepted', 'declined'];
      allow delete: if false;
    }
  }
}
```
Click **Publish**.
