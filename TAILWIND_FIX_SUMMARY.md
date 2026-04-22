# Correction Tailwind CSS - Résumé

## ✅ Changements effectués :

### 1. Downgrade vers Tailwind CSS v3.4.1
- Changé de `tailwindcss: ^4.2.1` à `tailwindcss: ^3.4.1` dans package.json
- Supprimé `@tailwindcss/postcss` des dependencies

### 2. Fichiers de configuration créés :

#### tailwind.config.js
```javascript
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1e3a8a',
          light: '#2563eb',
          dark: '#1e40af',
        },
        gold: '#d4af37',
      },
    },
  },
  plugins: [],
}
```

#### postcss.config.js
```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### 3. app/globals.css mis à jour
- Changé de `@import "tailwindcss"` à `@tailwind base; @tailwind components; @tailwind utilities;`
- Supprimé la syntaxe `@theme` (Tailwind v4)
- Gardé les variables CSS personnalisées dans `:root`

## 🚀 Pour tester :

```bash
# Lancer le serveur de développement
npm run dev
```

Puis ouvrir http://localhost:3000

## 📝 Classes Tailwind disponibles :

- Couleurs primaires : `bg-primary`, `text-primary`, `bg-primary-light`, `bg-primary-dark`
- Couleur or : `bg-gold`, `text-gold`
- Toutes les classes Tailwind standard : `flex`, `grid`, `p-4`, `text-xl`, etc.

## ⚠️ Note :
Tailwind CSS v3 est stable et bien supporté par Next.js 16. La v4 est encore en beta et peut causer des problèmes de compatibilité.
