#!/bin/bash

echo "Configuration de la base de données MySQL pour ToDo-main..."

# Variables
DB_NAME="Todo-list"
DB_USER="app_user"
DB_PASS="app_pass"

# Créer la base de données et l'utilisateur
mysql << EOF
CREATE DATABASE IF NOT EXISTS \`$DB_NAME\`;
CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASS';
GRANT ALL PRIVILEGES ON \`$DB_NAME\`.* TO '$DB_USER'@'localhost';
FLUSH PRIVILEGES;
EOF

if [ $? -eq 0 ]; then
    echo "✅ Base de données configurée avec succès !"
    echo "📊 Base de données: $DB_NAME"
    echo "👤 Utilisateur: $DB_USER"
    echo "🔑 Mot de passe: $DB_PASS"
else
    echo "❌ Erreur lors de la configuration de la base de données"
    exit 1
fi

# Appliquer les migrations Prisma
echo "🔄 Application des migrations Prisma..."
cd ToDo-main
npx prisma migrate deploy

if [ $? -eq 0 ]; then
    echo "✅ Migrations appliquées avec succès !"
else
    echo "❌ Erreur lors de l'application des migrations"
    exit 1
fi

echo "🎉 Configuration terminée ! Le serveur peut maintenant se connecter à la base de données."
