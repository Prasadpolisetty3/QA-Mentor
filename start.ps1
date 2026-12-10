$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host 'Starting QA Mentor AI services in separate windows...'
Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoExit','-Command',"Set-Location '$root\backend'; & 'D:\Python314\python.exe' -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt; uvicorn app.main:app --host 127.0.0.1 --port 5192"
Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoExit','-Command',"Set-Location '$root\frontend'; npm install; npm run dev"
Write-Host 'Frontend: http://localhost:5191'
Write-Host 'API docs: http://127.0.0.1:5192/docs'

