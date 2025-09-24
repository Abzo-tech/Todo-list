#!/bin/bash

echo "🚀 Démarrage de l'application ToDo..."

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

echo "📦 Installation des dépendances du frontend..."
cd /home/abzo/Downloads/ToDo-main/todo-list
npm install

echo "📦 Installation des dépendances du backend..."
cd /home/abzo/Downloads/ToDo-main
npm install

echo "🔧 Génération du client Prisma..."
npx prisma generate

echo "📊 Application du schéma de base de données..."
npx prisma migrate dev

echo "🌱 Peuplement de la base de données..."
npm run seed

echo "✅ Configuration terminée !"
echo ""
echo "Pour démarrer l'application :"
echo "1. Backend: cd /home/abzo/Downloads/ToDo-main && npm run dev"
echo "2. Frontend: cd /home/abzo/Downloads/ToDo-main/todo-list && npm run dev"
echo ""
echo "🌐 URLs :"
echo "   - Frontend: http://localhost:5173"
echo "   - Backend:  http://localhost:3000"
echo ""
echo "📝 Pour tester l'édition des tâches :"
echo "   1. Ouvrez http://localhost:5173"
echo "   2. Créez un compte ou connectez-vous"
echo "   3. Créez une nouvelle tâche"
echo "   4. Cliquez sur l'icône d'édition (crayon)"
echo "   5. Modifiez le titre ou la description"
echo "   6. Cliquez sur 'Sauvegarder'"
echo "   7. La tâche devrait être mise à jour !"
