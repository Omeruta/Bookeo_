Write-Host "=== Creating Lambda deployment package... ==="

Set-Location "$PSScriptRoot"


# Create deployment directory
New-Item -ItemType Directory -Force -Path "lambda-package" | Out-Null

# Copy Python files
Write-Host "Copying Python files..."
Copy-Item *.py lambda-package\

# Install dependencies from scraper/requirements.txt
Write-Host "Installing dependencies..."
pip install -r requirements.txt -t lambda-package\

# Install Playwright browsers
Write-Host "Installing Playwright Chromium..."
playwright install chromium

# Create zip file
Write-Host "Creating zip file..."
if (Test-Path "..\lambda-deployment.zip") { Remove-Item "..\lambda-deployment.zip" }
Compress-Archive -Path "lambda-package\*" -DestinationPath "..\lambda-deployment.zip"

# Go back to project root
Set-Location ".."

Write-Host "✅ Deployment package created: lambda-deployment.zip"
Write-Host "Upload this to AWS Lambda or use AWS CLI to deploy"
