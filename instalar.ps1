# NovaShop - instalacao automatica (Windows)
# Rode pelo instalar.bat (duplo clique). Pode rodar de novo sem problema.

# "Continue": no PowerShell 5, avisos que programas como pip/npm escrevem no
# stderr nao devem derrubar o script. Os erros reais sao checados por $LASTEXITCODE.
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

function Passo($texto) { Write-Host ""; Write-Host "==> $texto" -ForegroundColor Cyan }
function Falhou($texto) { Write-Host ""; Write-Host "ERRO: $texto" -ForegroundColor Red; exit 1 }

Passo "Conferindo Python e Node.js"
if (-not (Get-Command python -ErrorAction SilentlyContinue)) { Falhou "Python nao encontrado. Instale o Python 3.10+ (python.org) marcando 'Add python.exe to PATH'." }
python --version
if ($LASTEXITCODE -ne 0) { Falhou "Python nao encontrado. Instale o Python 3.10+ (python.org) marcando 'Add python.exe to PATH'." }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Falhou "Node.js nao encontrado. Instale a versao LTS em nodejs.org." }
node --version

Passo "Criando o ambiente virtual do backend (.venv)"
Set-Location "$PSScriptRoot\backend"
if (-not (Test-Path ".venv")) {
    python -m venv .venv
    if ($LASTEXITCODE -ne 0) { Falhou "nao consegui criar o .venv." }
}
$py = "$PSScriptRoot\backend\.venv\Scripts\python.exe"

Passo "Instalando as bibliotecas do backend (pode levar 1-2 minutos)"
& $py -m pip install --upgrade pip --quiet
& $py -m pip install -r requirements.txt --quiet
if ($LASTEXITCODE -ne 0) { Falhou "falha no pip install. Veja a mensagem acima." }

Passo "Configurando o acesso ao PostgreSQL (.env)"
if (Test-Path ".env") {
    Write-Host ".env ja existe, mantendo. (Para trocar a senha, apague o arquivo backend\.env e rode de novo.)"
} else {
    $usuario = Read-Host "Usuario do PostgreSQL (aperte Enter para 'postgres')"
    if ([string]::IsNullOrWhiteSpace($usuario)) { $usuario = "postgres" }
    $senhaSegura = Read-Host "Senha do PostgreSQL (a mesma do pgAdmin)" -AsSecureString
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($senhaSegura)
    $senha = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    $senhaUrl = [uri]::EscapeDataString($senha)
    $conteudo = "DATABASE_URL=postgresql+psycopg2://${usuario}:${senhaUrl}@localhost:5432/ecommerce_ads3`n"
    [IO.File]::WriteAllText("$PSScriptRoot\backend\.env", $conteudo, (New-Object Text.UTF8Encoding $false))
    Write-Host ".env criado."
}

Passo "Criando o banco ecommerce_ads3 (se ainda nao existir)"
& $py criar_banco.py
if ($LASTEXITCODE -ne 0) {
    Remove-Item ".env" -ErrorAction SilentlyContinue
    Falhou "nao consegui acessar o PostgreSQL. Rode o instalar.bat de novo e confira a senha."
}

Passo "Criando as tabelas e carregando os dados de exemplo"
& $py seed.py
if ($LASTEXITCODE -ne 0) { Falhou "falha ao carregar os dados de exemplo." }

Passo "Instalando as dependencias do frontend (npm install)"
Set-Location "$PSScriptRoot\frontend"
npm install --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { Falhou "falha no npm install." }

Write-Host ""
Write-Host "Tudo instalado! Agora de dois cliques no iniciar.bat" -ForegroundColor Green
