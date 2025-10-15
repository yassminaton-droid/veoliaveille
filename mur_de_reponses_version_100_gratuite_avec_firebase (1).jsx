# Mur de réponses (public) — Firebase (gratuit)

Voici un **projet complet** React + Firebase (plan gratuit). Il enregistre les réponses dans **Firestore** et les affiche en **temps réel**, sans serveur.

---

## 1) Étapes rapides (5–10 min)
1. Va sur **console.firebase.google.com** → *Ajouter un projet* → nomme-le (ex: `mur-reponses`).
2. Dans *Build ▸ Firestore Database* → **Créer base de données** (mode production), région proche de toi.
3. Dans *Project settings ▸ Your apps* → **Web app** → *Register app* → copie la **config Firebase** (objet `firebaseConfig`).
4. Dans *Build ▸ Firestore Database ▸ Rules*, colle les **Règles** ci-dessous (section `firestore.rules`) puis *Publish*.
5. Sur ton ordi : crée un dossier `mur-reponses-firebase` et copie les fichiers ci-dessous.
6. Ouvre un terminal dans ce dossier :
   ```bash
   npm install
   npm run dev
   ```
7. Ouvre l’URL locale affichée (ex: `http://localhost:5173`) et poste une réponse ✨

> Déploiement gratuit en 2 clics : **Firebase Hosting** (dans Firebase console ▸ Hosting). Je peux ajouter le `firebase.json` si tu veux.

---

## 2) Arborescence
```
mur-reponses-firebase/
├─ index.html
├─ package.json
├─ vite.config.js
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  └─ components/
│     └─ PublicResponsesBoard.jsx
├─ src/firebase.js
├─ firestore.rules
└─ README.md
```

---

## 3) `package.json`
```json
{
  "name": "mur-reponses-firebase",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "firebase": "^10.12.4",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.2",
    "vite": "^5.4.8"
  }
}
```

---

## 4) `vite.config.js`
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

---

## 5) `index.html`
```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mur de réponses (Firebase)</title>
  </head>
  <body style="margin:0;background:#0b1220;color:#e5e7eb;">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

## 6) `src/main.jsx`
```jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

---

## 7) `src/App.jsx`
```jsx
import PublicResponsesBoard from './components/PublicResponsesBoard'

export default function App() {
  return <PublicResponsesBoard />
}
```

---

## 8) `src/firebase.js`
```js
// Remplace l'objet ci-dessous par TON objet de configuration
// trouvé dans Firebase ▸ Project settings ▸ Your apps ▸ Web app
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "TA_CLE",
  authDomain: "ton-projet.firebaseapp.com",
  projectId: "ton-projet",
  storageBucket: "ton-projet.appspot.com",
  messagingSenderId: "",
  appId: ""
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
```

---

## 9) `src/components/PublicResponsesBoard.jsx`
```jsx
import { useEffect, useMemo, useState } from 'react'
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

export default function PublicResponsesBoard() {
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')

  const canSubmit = useMemo(() => {
    return author.trim().length > 0 && content.trim().length > 0 && content.trim().length <= 2000 && author.trim().length <= 80
  }, [author, content])

  useEffect(() => {
    const q = query(collection(db, 'responses'), orderBy('created_at', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      setRows(data)
    }, (err) => {
      console.error(err)
      setError("Impossible de charger les réponses.")
    })
    return () => unsub()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    setError('')

    try {
      await new Promise(r => setTimeout(r, 800)) // anti-spam minimal
      await addDoc(collection(db, 'responses'), {
        author: author.trim(),
        content: content.trim(),
        created_at: serverTimestamp(),
      })
      setContent('')
    } catch (err) {
      console.error(err)
      setError("Échec de l'envoi. Réessaie.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg,#0b1220 0%,#0f172a 50%,#0b1220 100%)',
      color: '#e5e7eb'
    }}>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h1 style={{ fontSize: 20, display: 'flex', gap: 10, alignItems: 'center', margin: 0 }}>
            <span style={{ display: 'inline-flex', width: 28, height: 28, borderRadius: 8, background: 'radial-gradient(circle at 30% 30%,#34d399,#22d3ee)', alignItems: 'center', justifyContent: 'center', color: '#0b1220', fontWeight: 700 }}>Q</span>
            Mur de réponses (Firebase)
          </h1>
          <span style={{ opacity: 0.8, fontSize: 12 }}>Temps réel • Firestore</span>
        </header>

        <div style={{ background: 'linear-gradient(180deg,#0f172a,#111827)', border: '1px solid #1f2937', borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,.35)' }}>
          <form onSubmit={handleSubmit} style={{ padding: 16, display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gap: 8 }}>
              <label style={{ fontSize: 12, opacity: 0.9 }}>Votre nom / pseudo</label>
              <input
                style={{ background: '#0b1220', color: '#e5e7eb', border: '1px solid #223048', borderRadius: 10, padding: '10px 12px', fontSize: 14, outline: 'none' }}
                placeholder="Ex.: Yasmine"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={80}
                required
              />
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              <label style={{ fontSize: 12, opacity: 0.9 }}>Votre réponse</label>
              <textarea
                style={{ background: '#0b1220', color: '#e5e7eb', border: '1px solid #223048', borderRadius: 10, padding: '10px 12px', fontSize: 14, outline: 'none', minHeight: 120 }}
                placeholder="Partagez votre réponse… (2000 caractères max)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={2000}
                required
              />
              <div style={{ fontSize: 12, opacity: 0.7, textAlign: 'right' }}>{content.length}/2000</div>
            </div>
            {error && (
              <div style={{ fontSize: 14, color: '#fda4af' }}>{error}</div>
            )}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'end', alignItems: 'center' }}>
              <button
                type="submit"
                disabled={!canSubmit || loading}
                style={{ padding: '10px 16px', borderRadius: 10, background: '#34d399', color: '#0b1220', fontWeight: 600, opacity: (!canSubmit || loading) ? 0.5 : 1, cursor: (!canSubmit || loading) ? 'not-allowed' : 'pointer', border: 'none' }}
              >
                {loading ? "Envoi…" : "Publier la réponse"}
              </button>
            </div>
          </form>
        </div>

        <section style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Toutes les réponses</h2>
          <ul style={{ display: 'grid', gap: 12 }}>
            {rows.map((r) => (
              <li key={r.id} style={{ border: '1px solid #1f2937', borderRadius: 16, background: 'linear-gradient(180deg,#0f172a,#111827)', padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600 }}>{r.author}</span>
                  <time style={{ fontSize: 12, opacity: 0.7 }}>
                    {r.created_at?.toDate ? r.created_at.toDate().toLocaleString() : ''}
                  </time>
                </div>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{r.content}</p>
              </li>
            ))}
            {rows.length === 0 && (
              <li style={{ fontSize: 14, opacity: 0.8 }}>Aucune réponse pour l’instant. Soyez le/la premier·ère à participer !</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  )
}
```

---

## 10) `firestore.rules`
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ⚠️ PUBLIC: n'importe qui peut lire/écrire (pratique pour démarrer)
    match /responses/{docId} {
      allow read: if true;
      allow create: if
        request.time < timestamp.date(2099,1,1) &&
        request.resource.data.author is string &&
        request.resource.data.content is string &&
        request.resource.data.author.size() > 0 &&
        request.resource.data.author.size() <= 80 &&
        request.resource.data.content.size() > 0 &&
        request.resource.data.content.size() <= 2000;
      allow update, delete: if false; // empêcher l'édition/suppression
    }
  }
}
```

> Pour plus de contrôle, active **Authentication ▸ Anonymous** (ou Google) et remplace `allow create: if true` par `if request.auth != null`.

---

## 11) `README.md`
```md
# Mur de réponses — Firebase (gratuit)

Stack : React (Vite) + Firebase Firestore (plan gratuit) + règles de sécurité simples.

## Démarrage
1. Crée un projet Firebase, active Firestore.
2. Copie la config dans `src/firebase.js`.
3. Publie les `firestore.rules`.
4. `npm install` puis `npm run dev`.

## Déploiement gratuit
- Firebase Hosting : `npm run build` puis `firebase deploy` (si CLI configurée), ou via la console.

## Sécurité
- Modèle public (create only). Pour exiger un compte : active Auth et remplace la règle `allow create`.
- Ajoute un reCAPTCHA côté client si besoin.
