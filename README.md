# Claude Certified Architect — Prep Tracker

Interactive study tracker for the **Claude Certified Architect – Foundations** certification exam, with Firebase cloud persistence.

## Features

- ☁️ **Cloud sync** — Firebase Anonymous Auth + Firestore (progress follows you across devices)
- 📋 **Course checklist** — All Anthropic Skilljar courses mapped to exam domains
- 🎯 **Domain topics** — Every testable topic broken down as a checklist
- 🔧 **Hands-on exercises** — Step-by-step checklists from the exam guide
- 📊 **Progress ring** — Overall completion percentage at a glance
- 💾 **Offline fallback** — localStorage backup when Firestore is unreachable

---

## 1. Firebase Setup (one-time, ~5 min)

### Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** → name it (e.g., `cert-tracker`) → create
3. Disable Google Analytics if you don't need it

### Enable Anonymous Authentication

1. In your Firebase project, go to **Build → Authentication**
2. Click **Get started**
3. Go to **Sign-in method** tab
4. Enable **Anonymous** → Save

### Create Firestore Database

1. Go to **Build → Firestore Database**
2. Click **Create database**
3. Choose **Start in production mode**
4. Select a region close to you → Create

### Set Firestore Security Rules

In **Firestore → Rules**, replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /certProgress/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Click **Publish**.

### Get Firebase Config

1. Go to **Project Settings** (gear icon) → **General**
2. Scroll to **Your apps** → click **Web** (</> icon)
3. Register app (name doesn't matter, skip hosting)
4. Copy the `firebaseConfig` values

### Create `.env` File

In the project root, create `.env`:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

## 2. Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## 3. Deploy to Vercel

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel
```

When prompted, accept the defaults. Then add environment variables:

```bash
vercel env add VITE_FIREBASE_API_KEY
vercel env add VITE_FIREBASE_AUTH_DOMAIN
vercel env add VITE_FIREBASE_PROJECT_ID
vercel env add VITE_FIREBASE_STORAGE_BUCKET
vercel env add VITE_FIREBASE_MESSAGING_SENDER_ID
vercel env add VITE_FIREBASE_APP_ID
```

Then redeploy:

```bash
vercel --prod
```

### Option B: Vercel Dashboard

1. Push to GitHub/GitLab
2. Go to [vercel.com/new](https://vercel.com/new) → import the repo
3. Framework: **Vite**
4. Add all 6 `VITE_FIREBASE_*` environment variables in Settings → Environment Variables
5. Deploy

### Option C: One-click from GitHub

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

---

## 4. Add Authorized Domain in Firebase

After deploying, add your Vercel domain to Firebase:

1. Go to **Firebase Console → Authentication → Settings**
2. Under **Authorized domains**, click **Add domain**
3. Add your Vercel domain (e.g., `cert-tracker.vercel.app`)

Without this, anonymous auth will fail on the deployed site.

---

## Architecture

```
src/
├── main.jsx         # React entry point
├── App.jsx          # Main UI with all tabs and logic
├── data.js          # Exam domains, courses, exercises, milestones
└── firebase.js      # Firebase init, auth, Firestore helpers
```

- **Auth**: Firebase Anonymous Auth — each browser gets a stable `uid`
- **Storage**: Firestore document per user at `certProgress/{uid}`
- **Sync**: Debounced saves (1.2s) to avoid excessive writes
- **Fallback**: localStorage mirrors Firestore; first-time users' local data migrates to Firestore on first sign-in

---

## License

MIT
