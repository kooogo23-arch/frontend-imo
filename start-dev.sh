#!/bin/bash

echo "🚀 Démarrage du frontend React..."

# Vérifier si le port 3000 est libre
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "❌ Port 3000 déjà utilisé. Arrêt du processus..."
    kill -9 $(lsof -t -i:3000) 2>/dev/null || true
    sleep 2
fi

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
fi

# Vérifier que le backend est accessible
echo "🔍 Vérification du backend..."
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo "✅ Backend accessible"
else
    echo "⚠️  Backend non accessible sur http://localhost:5000"
    echo "   Assurez-vous que le backend est démarré"
fi

echo "✅ Démarrage du frontend sur le port 3000..."
BROWSER=none npm start
