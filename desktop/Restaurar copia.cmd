@echo off
chcp 65001 >nul
title Restaurar una copia de Retenia
node "%~dp0app\retenia.mjs" restore "%~1"
pause
