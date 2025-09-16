# PowerShell deployment script for Windows
Write-Host "🚀 Starting deployment process..." -ForegroundColor Green

# Check if required tools are installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm is not installed. Please install npm first." -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

# Type check
Write-Host "🔍 Running type check..." -ForegroundColor Yellow
npm run type-check

# Build the project
Write-Host "🏗️ Building project..." -ForegroundColor Yellow
npm run build

# Deploy to Vercel (if Vercel CLI is installed)
if (Get-Command vercel -ErrorAction SilentlyContinue) {
    Write-Host "🌐 Deploying to Vercel..." -ForegroundColor Yellow
    vercel --prod
} else {
    Write-Host "⚠️ Vercel CLI not found. Install with: npm i -g vercel" -ForegroundColor Yellow
    Write-Host "📁 Project built successfully. You can now deploy manually." -ForegroundColor Green
}

Write-Host "✅ Deployment process completed!" -ForegroundColor Green