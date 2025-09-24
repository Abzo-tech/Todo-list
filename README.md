# My Modern Todo List

Une application moderne de gestion de tâches avec authentification et base de données SQLite.

## 🚀 Fonctionnalités

- ✅ Interface moderne et responsive
- ✅ Système d'authentification complet (inscription/connexion)
- ✅ Base de données SQLite pour la persistance des données
- ✅ Gestion des tâches (CRUD complet)
- ✅ Filtrage des tâches (toutes, actives, terminées)
- ✅ Interface sombre élégante
- ✅ Validation des formulaires côté client et serveur

## 🛠️ Technologies utilisées

### Frontend
- React 18
- Vite
- Tailwind CSS
- Lucide React (icônes)
- Zod (validation)

### Backend
- Node.js + Express
- SQLite3 (base de données)
- JWT (authentification)
- bcryptjs (hashage des mots de passe)
- CORS (sécurité)

## 📦 Installation

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd todo-list
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Démarrer l'application**
   ```bash
   npm start
   ```
   Ou pour le mode développement complet :
   ```bash
   npm run dev:full
   ```

## 🚀 Démarrage

### Option 1: Démarrage automatique (recommandé)
```bash
npm start
```
Cette commande démarre à la fois le serveur backend (port 3001) et le frontend (port 5173).

### Option 2: Démarrage manuel
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run dev
```

## 🌐 Accès à l'application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Base de données**: database.db (créée automatiquement)

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion

### Tâches (nécessite authentification)
- `GET /api/todos` - Récupérer toutes les tâches
- `POST /api/todos` - Créer une nouvelle tâche
- `PUT /api/todos/:id` - Modifier une tâche
- `DELETE /api/todos/:id` - Supprimer une tâche

## 🔐 Authentification

L'application utilise JWT (JSON Web Tokens) pour l'authentification. Les tokens sont stockés dans le localStorage et envoyés dans l'en-tête Authorization.

## 📱 Utilisation

1. **Inscription/Connexion**: Créez un compte ou connectez-vous
2. **Gestion des tâches**: Ajoutez, modifiez, supprimez vos tâches
3. **Filtrage**: Utilisez les filtres pour voir toutes, actives ou terminées
4. **Responsive**: L'application s'adapte à tous les écrans

## 🗄️ Base de données

La base de données SQLite est créée automatiquement au premier démarrage. Elle contient deux tables :
- `users` : Utilisateurs de l'application
- `todos` : Tâches liées aux utilisateurs

## 🔧 Scripts disponibles

- `npm start` - Démarre les deux serveurs
- `npm run dev:full` - Mode développement complet
- `npm run server` - Démarre seulement le backend
- `npm run dev` - Démarre seulement le frontend
- `npm run build` - Build de production
- `npm run preview` - Preview de la build

## 🎨 Personnalisation

### Couleurs
Modifiez les couleurs dans `tailwind.config.js` et `src/index.css`.

### Base de données
Pour changer de base de données, modifiez `server.js` et installez le driver approprié.

### JWT Secret
Changez la clé secrète dans `server.js` pour la production :
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
```

## 🚨 Sécurité

- Les mots de passe sont hashés avec bcrypt
- Les tokens JWT expirent après 24h
- CORS configuré pour sécuriser les requêtes
- Validation des données côté client et serveur

## 📝 Développement

Pour contribuer au projet :
1. Fork le repository
2. Créez une branche feature
3. Committez vos changements
4. Push vers la branche
5. Créez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.
