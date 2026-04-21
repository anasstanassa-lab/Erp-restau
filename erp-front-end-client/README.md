# 🍽️ Restaurant ERP - Client Frontend

Une application web moderne pour les clients d'un restaurant ERP. Commandez en ligne, réservez une table, consultez vos historique de commandes, gagnez des points de fidélité, et bien plus encore.

## ✨ Fonctionnalités Principales

### 🔐 Authentification
- Inscription et connexion avec JWT
- Gestion sécurisée des tokens (localStorage)
- Routes protégées
- Déconnexion automatique en cas de token expiré

### 🍽️ Menu
- Parcourir les plats disponibles
- Filtrer par catégorie
- Recherche par nom
- Pagination
- Affichage des prix et disponibilités

### 🛒 Commandes
- Créer une commande
- Voir l'historique des commandes
- Suivre le statut des commandes
- Filtrage par statut

### 📅 Réservations
- Réserver une table
- Voir les réservations passées
- Annuler/modifier les réservations
- Sélection date/heure/nombre de couverts

### ⭐ Avis
- Laisser un avis sur les plats
- Notation par étoiles (1-5)
- Consulter les avis personnels

### 🎁 Programme Fidélité
- Consulter vos points de fidélité
- Voir votre niveau
- Consulter les récompenses disponibles
- Consulter l'historique des transactions

### 👤 Profil
- Modifier les informations personnelles
- Changer le mot de passe
- Gérer l'adresse de livraison

### 💳 Paiements
- Historique des paiements
- Suivi des transactions
- Montants et statuts

## 🛠️ Stack Technique

| Technologie | Version | Utilisation |
|---|---|---|
| React | 18.2 | Framework UI |
| TypeScript | 5.3 | Typage strict |
| Vite | 5.0 | Bundler |
| Tailwind CSS | 3.4 | Styling |
| Zustand | 4.4 | State management |
| React Query | 5.0 | Data fetching & caching |
| Axios | 1.6 | HTTP client |
| React Hook Form | 7.48 | Forms & validation |
| Zod | 3.22 | Schema validation |
| Framer Motion | 10.16 | Animations |
| Lucide React | 0.294 | Icons |
| date-fns | 2.30 | Date utilities |

## 📁 Structure du Projet

```
src/
├── api/                      # Services API
│   ├── client.ts            # Axios instance avec intercepteurs
│   ├── authService.ts       # Authentification
│   ├── menuService.ts       # Menu & catégories
│   ├── orderService.ts      # Commandes
│   ├── reservationService.ts # Réservations
│   ├── reviewService.ts     # Avis
│   ├── loyaltyService.ts    # Fidélité
│   ├── profileService.ts    # Profil utilisateur
│   ├── paymentService.ts    # Paiements
│   └── index.ts             # Exports
│
├── components/              # Composants UI
│   ├── ui/                  # Composants de base
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Select.tsx
│   │   ├── Skeleton.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── index.ts
│   ├── layout/              # Layout principal
│   │   ├── Navbar.tsx
│   │   ├── MainLayout.tsx
│   │   └── index.ts
│   └── shared/              # Composants partagés
│       ├── ProtectedRoute.tsx
│       ├── ToastContainer.tsx
│       └── index.ts
│
├── pages/                   # Pages
│   ├── HomePage.tsx
│   ├── auth/
│   │   └── AuthPage.tsx
│   ├── menu/
│   │   └── MenuPage.tsx
│   ├── orders/
│   │   └── OrdersPage.tsx
│   ├── reservations/
│   │   └── ReservationsPage.tsx
│   ├── reviews/
│   │   └── ReviewsPage.tsx
│   ├── loyalty/
│   │   └── LoyaltyPage.tsx
│   ├── profile/
│   │   └── ProfilePage.tsx
│   └── payments/
│       └── PaymentsPage.tsx
│
├── store/                   # Zustand stores
│   ├── authStore.ts        # Auth state
│   └── toastStore.ts       # Toast notifications
│
├── hooks/                   # Custom hooks
│   ├── useLocalStorage.ts
│   ├── useDebounce.ts
│   └── index.ts
│
├── lib/                     # Utilities
│   ├── utils.ts
│   └── index.ts
│
├── routes/                  # Routing
│   └── router.tsx
│
├── App.tsx                  # Composant root
├── main.tsx                 # Entry point
└── index.css                # Styles globaux

```

## 🚀 Démarrage

### Prérequis
- Node.js 16+ et npm
- Backend API en cours d'exécution sur `http://localhost:3000`

### Installation

1. **Cloner le repository**
```bash
git clone <repo-url>
cd frontend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer les variables d'environnement**
```bash
cp .env.example .env
```

Vérifier que `.env` contient :
```
VITE_API_BASE_URL=http://localhost:3000
```

4. **Démarrer le serveur de développement**
```bash
npm run dev
```

L'application s'ouvrira sur `http://localhost:5173`

### Compilation pour la production
```bash
npm run build
npm run preview
```

## 🔐 Authentification

### Flux d'authentification

1. L'utilisateur se connecte ou s'inscrit
2. Le backend retourne un JWT token
3. Le token est stocké dans `localStorage` et dans le store Zustand
4. Le token est automatiquement ajouté aux en-têtes de toutes les requêtes API
5. En cas de réponse 401, l'utilisateur est redirigé vers la page de connexion

### Compte de Démonstration

Après l'initialisation du backend :
```
Email: client@restaurant.local
Mot de passe: Client123!
```

## 🔗 Intégration API

### Format des réponses

**Succès :**
```json
{
  "success": true,
  "data": { /* données */ },
  "message": "Message optionnel"
}
```

**Erreur :**
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Message d'erreur"
}
```

**Pagination :**
```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 120
  }
}
```

### Configuration Axios

Le client API utilise des intercepteurs pour :
- ✅ Ajouter le JWT token à chaque requête
- ✅ Gérer les erreurs 401 (redirection vers login)
- ✅ Gérer les erreurs globales

## 📊 State Management

### Zustand Stores

#### `authStore`
Gère l'authentification utilisateur :
```typescript
- user: AuthUser | null
- token: string | null
- isAuthenticated: boolean
- setAuth(user, token)
- logout()
- setUser(user)
```

#### `toastStore`
Gère les notifications toast :
```typescript
- toasts: Toast[]
- addToast(toast)
- removeToast(id)
- clearToasts()
```

## 🎨 Design System

### Palette de Couleurs
- **Primaire** : Orange `#F97316` (boutons, liens)
- **Succès** : Vert `#22C55E`
- **Danger** : Rouge `#EF4444`
- **Fond** : Blanc `#FFFFFF`
- **Texte** : Gris foncé `#111827`

### Typographie
- **Font** : Inter (Google Fonts)
- **Titres** : Bold 700-800
- **Corps** : Normal 400-600

### Composants
- Tous les composants utilisent Tailwind CSS
- Animations avec Framer Motion
- Icônes avec Lucide React

## 📱 Responsive Design
- Mobile-first approach
- Tailwind breakpoints: sm (640px), md (768px), lg (1024px)
- Navigation responsive (mobile menu, desktop sidebar)

## ✅ Validation des Formulaires

- **React Hook Form** pour la gestion des formulaires
- **Zod** pour la validation des schémas TypeScript
- Messages d'erreur en français
- Validation en temps réel

## 🧪 Testing

### Run ESLint
```bash
npm run lint
```

### Format code
```bash
npm run format
```

## 🐛 Dépannage

### Problèmes courants

**API ne répond pas**
```bash
# Vérifier que le backend est en cours d'exécution
curl http://localhost:3000/health
```

**Erreur 401 (Unauthorized)**
- Se déconnecter et se reconnecter
- Vérifier le token dans `localStorage`
- Effacer le cache du navigateur

**Page blanche**
- Vérifier la console du navigateur pour les erreurs
- Vérifier que toutes les dépendances sont installées
- Redémarrer le serveur de développement

### Logs de Développement
```typescript
// Pour déboguer les requêtes API
console.log('Request:', config)
console.log('Response:', response.data)
```

## 📚 Variables d'Environnement

| Variable | Valeur par défaut | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000` | URL de base du backend |

## 🚢 Déploiement

### Vercel
```bash
npm run build
# Upload le dossier `dist` sur Vers'il
```

### Docker
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

## 📖 Documentation API

Consultez la documentation Swagger complète :
```
http://localhost:3000/docs
```

## 🎯 Procédures Courantes

### Ajouter une nouvelle page
1. Créer le dossier dans `src/pages/[feature]/`
2. Créer le composant `[Feature]Page.tsx`
3. Ajouter la route dans `src/routes/router.tsx`
4. Ajouter le lien dans la navbar si nécessaire

### Ajouter un nouveau service API
1. Créer `src/api/[feature]Service.ts`
2. Définir les interfaces TypeScript
3. Implémenter les méthodes de service
4. Exporter dans `src/api/index.ts`

### Ajouter un nouveau composant UI
1. Créer `src/components/ui/[Component].tsx`
2. Ajouter les imports et exports dans `src/components/ui/index.ts`
3. Documenter les props

## 📝 Conventions

### Nommage des fichiers
- Composants : PascalCase (Button.tsx)
- Services : camelCase avec suffix Service (authService.ts)
- Pages : [Feature]Page.tsx
- Hooks : useFeature.ts

### Imports
```typescript
// Absolus avec alias @
import { Button } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

// Pas d'imports relatifs avec ../ à moins de nécessité
```

### TypeScript
- Pas de `any`
- Définir toutes les interfaces/types
- Utiliser `const` par défaut, `let` si modification

## 🤝 Contribution

1. Créer une branche feature `git checkout -b feature/nouvelle-feature`
2. Commiter les changements `git commit -am 'Ajouter nouvelle feature'`
3. Pousser la branche `git push origin feature/nouvelle-feature`
4. Ouvrir une Pull Request

## 📄 Licence

Propriétaire - Tous les droits réservés

## 📞 Support

Pour des questions ou problèmes, veuillez contacter l'équipe de développement.

---

**Version** : 1.0.0  
**Dernière mise à jour** : Avril 2026  
**Status** : Production-ready ✅
