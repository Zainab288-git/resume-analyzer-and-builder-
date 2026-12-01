@echo off
TITLE ResumePro - AI Resume Analyzer (Spring Boot)
COLOR 0B

echo =================================================================
echo   ResumePro - AI-Powered Resume Analyzer & Builder
echo   Backend: Java Spring Boot 3.2  ^|  Target: Windows 10/11
echo =================================================================
echo.

:: 1. Check for Java
echo [1/3] Checking Java installation...
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    COLOR 0C
    echo [ERROR] Java is not detected in your PATH!
    echo Please install Java JDK 17 or newer from:
    echo https://adoptium.net/temurin/releases/
    echo.
    echo After installing, add Java to your System PATH and run this script again.
    pause
    exit /b 1
)
echo [OK] Java detected successfully!
echo.

:: 2. Check for Maven
echo [2/3] Checking Apache Maven...
call mvn -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Maven is not found in PATH.
    echo You can install Maven or use your IDE (IntelliJ IDEA / Eclipse / VS Code).
    echo Download Maven from: https://maven.apache.org/download.cgi
    echo.
    echo Press any key to try running if you have configured Maven, or exit.
    pause
) else (
    echo [OK] Apache Maven detected!
)
echo.

:: 3. Launch Spring Boot application
echo [3/3] Compiling and starting ResumePro Spring Boot server...
echo Server will be hosted at: http://localhost:8080
echo.
echo Press Ctrl+C in this terminal anytime to stop the server.
echo.

:: Launch browser in background after 6 seconds
start "" /b cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:8080"

:: Start Spring Boot
call mvn spring-boot:run

if %ERRORLEVEL% NEQ 0 (
    COLOR 0C
    echo.
    echo [ERROR] Application failed to start. Review errors above.
    pause
)
