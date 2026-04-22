# Script de nettoyage et redémarrage pour JoeLyrics

Write-Host "🧹 Nettoyage du cache Next.js..." -ForegroundColor Yellow

# Supprimer le cache Next.js
if (Test-Path ".next") {
    Remove-Item -Path ".next" -Recurse -Force
    Write-Host "✅ Cache .next supprimé" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Pas de cache .next trouvé" -ForegroundColor Cyan
}

# Supprimer le cache node_modules
if (Test-Path "node_modules/.cache") {
    Remove-Item -Path "node_modules/.cache" -Recurse -Force
    Write-Host "✅ Cache node_modules supprimé" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Pas de cache node_modules trouvé" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "✨ Nettoyage terminé !" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Démarrage du serveur..." -ForegroundColor Yellow
Write-Host ""

# Démarrer le serveur
npm run dev
