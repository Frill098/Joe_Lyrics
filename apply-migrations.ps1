# Script PowerShell pour appliquer les migrations Prisma
# Date : 2 mai 2026

Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Application des migrations Prisma - JoeLyrics" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Vérifier que les fichiers de migration existent
$migrations = @(
    "prisma/migrations/20260502000001_add_historique_modifications/migration.sql",
    "prisma/migrations/20260502000002_add_parametres/migration.sql",
    "prisma/migrations/20260502000003_add_notifications/migration.sql"
)

Write-Host "🔍 Vérification des fichiers de migration..." -ForegroundColor Yellow
$allExist = $true
foreach ($migration in $migrations) {
    if (Test-Path $migration) {
        Write-Host "  ✅ $migration" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $migration (MANQUANT)" -ForegroundColor Red
        $allExist = $false
    }
}

if (-not $allExist) {
    Write-Host ""
    Write-Host "❌ Certains fichiers de migration sont manquants !" -ForegroundColor Red
    Write-Host "   Veuillez vérifier que tous les fichiers existent." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📡 Test de connexion à la base de données..." -ForegroundColor Yellow

# Tester la connexion
$testResult = Test-NetConnection -ComputerName "aws-1-eu-west-1.pooler.supabase.com" -Port 6543 -WarningAction SilentlyContinue

if ($testResult.TcpTestSucceeded) {
    Write-Host "  ✅ Connexion TCP réussie" -ForegroundColor Green
} else {
    Write-Host "  ❌ Connexion TCP échouée" -ForegroundColor Red
    Write-Host "     Vérifiez votre connexion internet et réessayez." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🚀 Application des migrations..." -ForegroundColor Yellow
Write-Host ""

# Méthode 1 : Prisma migrate deploy
Write-Host "Méthode 1 : Utilisation de 'prisma migrate deploy'" -ForegroundColor Cyan
Write-Host "─────────────────────────────────────────────────────" -ForegroundColor Gray

try {
    $env:DATABASE_URL = "postgresql://postgres.erzyxlywfahzjemeovdq:hEDU4DeCtFJaXA4R@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connect_timeout=30"
    
    Write-Host "Exécution de : npx prisma migrate deploy" -ForegroundColor Gray
    $output = npx prisma migrate deploy 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Migrations appliquées avec succès !" -ForegroundColor Green
        Write-Host ""
        Write-Host "📝 Prochaines étapes :" -ForegroundColor Yellow
        Write-Host "  1. Régénérer le Prisma Client : npx prisma generate" -ForegroundColor White
        Write-Host "  2. Redémarrer l'application : npm run dev" -ForegroundColor White
        Write-Host "  3. Initialiser les paramètres par défaut (Admin → Paramètres)" -ForegroundColor White
        Write-Host "  4. Tester les notifications et abonnements" -ForegroundColor White
        exit 0
    } else {
        Write-Host ""
        Write-Host "⚠️  Échec de la méthode 1" -ForegroundColor Yellow
        Write-Host "Output : $output" -ForegroundColor Gray
    }
} catch {
    Write-Host ""
    Write-Host "⚠️  Erreur lors de l'exécution : $_" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "─────────────────────────────────────────────────────" -ForegroundColor Gray
Write-Host ""

# Méthode 2 : Prisma db execute (pour chaque migration)
Write-Host "Méthode 2 : Exécution directe des fichiers SQL" -ForegroundColor Cyan
Write-Host "─────────────────────────────────────────────────────" -ForegroundColor Gray

$migrationNames = @(
    "add_historique_modifications",
    "add_parametres",
    "add_notifications"
)

$success = $true
for ($i = 0; $i -lt $migrations.Length; $i++) {
    $migration = $migrations[$i]
    $name = $migrationNames[$i]
    
    Write-Host ""
    Write-Host "Migration $($i+1)/3 : $name" -ForegroundColor White
    Write-Host "Fichier : $migration" -ForegroundColor Gray
    
    try {
        $output = npx prisma db execute --file $migration --schema prisma/schema.prisma 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ Migration appliquée" -ForegroundColor Green
        } else {
            Write-Host "  ❌ Échec de la migration" -ForegroundColor Red
            Write-Host "  Output : $output" -ForegroundColor Gray
            $success = $false
            break
        }
    } catch {
        Write-Host "  ❌ Erreur : $_" -ForegroundColor Red
        $success = $false
        break
    }
}

Write-Host ""
Write-Host "─────────────────────────────────────────────────────" -ForegroundColor Gray
Write-Host ""

if ($success) {
    Write-Host "✅ Toutes les migrations ont été appliquées avec succès !" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Prochaines étapes :" -ForegroundColor Yellow
    Write-Host "  1. Régénérer le Prisma Client : npx prisma generate" -ForegroundColor White
    Write-Host "  2. Redémarrer l'application : npm run dev" -ForegroundColor White
    Write-Host "  3. Initialiser les paramètres par défaut (Admin → Paramètres)" -ForegroundColor White
    Write-Host "  4. Tester les notifications et abonnements" -ForegroundColor White
} else {
    Write-Host "❌ Échec de l'application des migrations" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Solutions alternatives :" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Option 1 : Supabase Dashboard (RECOMMANDÉ)" -ForegroundColor Cyan
    Write-Host "  1. Aller sur https://supabase.com/dashboard" -ForegroundColor White
    Write-Host "  2. Ouvrir SQL Editor" -ForegroundColor White
    Write-Host "  3. Copier/coller le contenu de chaque migration.sql" -ForegroundColor White
    Write-Host "  4. Exécuter dans l'ordre" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 2 : Utiliser psql" -ForegroundColor Cyan
    Write-Host "  psql 'postgresql://...' -f migration.sql" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 3 : Réessayer plus tard" -ForegroundColor Cyan
    Write-Host "  Le problème peut être temporaire" -ForegroundColor White
    Write-Host ""
    Write-Host "📚 Voir PROBLEME_MIGRATION_BDD.md pour plus de détails" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
