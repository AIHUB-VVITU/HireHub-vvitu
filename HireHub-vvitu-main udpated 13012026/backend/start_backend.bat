@echo off
set PORT=8001
uvicorn main:app --port %PORT%
