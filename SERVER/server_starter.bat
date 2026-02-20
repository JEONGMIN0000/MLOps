@echo off
cd /d "%~dp0"

@REM 윈도우 개발환경에서 실행하는 배치파일
call uvicorn main:app --host 0.0.0.0 --port 7081 --timeout-keep-alive 120 --reload
pause