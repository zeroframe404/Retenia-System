@echo off
chcp 65001 >nul
title Retenia
where node >nul 2>nul
if errorlevel 1 (
  echo Falta instalar Node.js. Descárgalo de https://nodejs.org y vuelve a abrir Retenia.
  pause
  exit /b 1
)
node "%~dp0app\retenia.mjs"
if errorlevel 1 pause
