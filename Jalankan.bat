@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" py -m venv .venv
if not exist ".venv\Scripts\python.exe" goto gagal
".venv\Scripts\python.exe" -c "import flask" >nul 2>&1
if errorlevel 1 (
  ".venv\Scripts\python.exe" -m pip install -r requirements.txt
  if errorlevel 1 goto gagal
)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:5000/"
".venv\Scripts\python.exe" app.py
pause
exit /b
:gagal
echo Periksa Python Launcher dan koneksi internet. Lihat README.md.
pause
