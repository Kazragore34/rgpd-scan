# publicar.ps1 — automatiza la publicación de rgpd-scan
#
# USO:
#   cd "C:\IA\cosas general\rgpd-scan"
#   $env:GITHUB_TOKEN = "ghp_xxx"      # solo si usas -CreateRepo
#   .\publicar.ps1 -DryRun             # ver qué haría
#   .\publicar.ps1                     # subir a GitHub + tag
#   .\publicar.ps1 -Publish            # además publicar en npm
#   .\publicar.ps1 -CreateRepo -Publish
#
# Requisitos: git, node 18+, npm, repo creado en GitHub (o -CreateRepo con token).

param(
    [string]$Owner = "Kazragore34",
    [string]$Repo = "rgpd-scan",
    [switch]$CreateRepo,
    [switch]$Publish,
    [switch]$SkipTests,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"
function Step($msg) { Write-Host "`n== $msg" -ForegroundColor Cyan }
function Ok($msg) { Write-Host "   OK  $msg" -ForegroundColor Green }
function Warn($msg) { Write-Host "   !   $msg" -ForegroundColor Yellow }

# ---------- 0. Entorno ----------
Step "Comprobando entorno"
foreach ($cmd in @("git", "node", "npm")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        throw "Falta '$cmd' en el PATH."
    }
}
$nodeVersion = (node -v).TrimStart("v").Split(".")[0]
if ([int]$nodeVersion -lt 18) { throw "Node 18+ requerido. Tienes $(node -v)." }
Ok "git, node $(node -v), npm $(npm -v)"

$pkg = Get-Content "package.json" -Raw | ConvertFrom-Json
Step "Paquete: $($pkg.name)@$($pkg.version)"

# ---------- 1. Árbol limpio ----------
Step "Comprobando estado de git"
if (-not (Test-Path ".git")) { throw "No es un repositorio git. Ejecuta git init primero." }
$dirty = git status --porcelain
if ($dirty) {
    Warn "Hay cambios sin commitear:"
    $dirty | ForEach-Object { Write-Host "     $_" }
    throw "Haz commit o stash antes de publicar."
}
Ok "Árbol limpio"

# ---------- 2. Tests ----------
if (-not $SkipTests) {
    Step "Ejecutando tests"
    npm test
    if ($LASTEXITCODE -ne 0) { throw "Los tests fallan. No se publica." }
    Ok "Tests en verde"
}

# ---------- 3. Empaquetado ----------
Step "Comprobando contenido del paquete"
npm pack --dry-run
if ($LASTEXITCODE -ne 0) { throw "npm pack ha fallado." }

if ($DryRun) {
    Warn "Modo simulación: no se ha subido ni publicado nada."
    exit 0
}

# ---------- 4. Crear repo (opcional) ----------
if ($CreateRepo) {
    Step "Creando repositorio en GitHub"
    if (-not $env:GITHUB_TOKEN) { throw "Falta `$env:GITHUB_TOKEN para -CreateRepo." }

    $headers = @{
        Authorization = "Bearer $env:GITHUB_TOKEN"
        Accept        = "application/vnd.github+json"
        "User-Agent"  = "publicar-script"
    }
    $body = @{
        name        = $Repo
        description = $pkg.description
        private     = $false
        has_issues  = $true
        has_wiki    = $false
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Method Post -Uri "https://api.github.com/user/repos" `
            -Headers $headers -Body $body -ContentType "application/json" | Out-Null
        Ok "Repositorio $Owner/$Repo creado"
    }
    catch {
        Warn "No se pudo crear (puede que ya exista): $($_.Exception.Message)"
    }
}

# ---------- 5. Remoto y push ----------
Step "Configurando remoto y subiendo"
$remoteUrl = "https://github.com/$Owner/$Repo.git"
$existing = git remote
if ($existing -notcontains "origin") {
    git remote add origin $remoteUrl
    Ok "Remoto origin añadido"
} else {
    git remote set-url origin $remoteUrl
    Ok "Remoto origin actualizado"
}

git push -u origin main
if ($LASTEXITCODE -ne 0) { throw "git push ha fallado. ¿Existe el repo y tienes permisos?" }
Ok "main subido"

# ---------- 6. Tag para la Action ----------
Step "Creando tag v1"
$tagExists = git rev-parse -q --verify "refs/tags/v1"
if ($tagExists) {
    Warn "El tag v1 ya existe; se mueve al commit actual"
    git tag -f v1
    git push -f origin v1
} else {
    git tag v1
    git push origin v1
}
Ok "v1 publicado (Action disponible)"

# ---------- 7. npm ----------
if ($Publish) {
    Step "Publicando en npm"
    $who = npm whoami 2>$null
    if (-not $who) { throw "No estás logueado en npm. Ejecuta: npm login" }
    Ok "Sesión npm: $who"

    npm publish
    if ($LASTEXITCODE -ne 0) { throw "npm publish ha fallado." }
    Ok "Publicado $($pkg.name)@$($pkg.version)"
} else {
    Warn "No se ha publicado en npm. Añade -Publish cuando quieras hacerlo."
}

# ---------- 8. Resumen ----------
Step "Hecho"
Write-Host "   Repo:   https://github.com/$Owner/$Repo"
Write-Host "   Action: https://github.com/$Owner/$Repo@v1"
if ($Publish) { Write-Host "   npm:    https://www.npmjs.com/package/$($pkg.name)" }
Write-Host ""
Write-Host "   Siguiente: publicar la release en el Marketplace (ver PUBLICAR.md)." -ForegroundColor Yellow
