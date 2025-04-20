@echo off
setlocal EnableDelayedExpansion

REM ============================================
REM 动态获取当前 session 题目并模拟多用户随机投票脚本 (.bat)
REM 需要 Windows 自带 curl、PowerShell 支持
REM ============================================

REM —— 配置区 ——
set API=http://localhost:5005
set sessionId=8
set numUsers=5
REM ——————————

echo ================================================
echo 模拟 %numUsers% 个用户对 Session %sessionId% 的所有题随机投票
echo ================================================

echo.
REM 1. 用 PowerShell 从后端拉取 quizzes 列表，每行格式 quizId:opt1,opt2,...
for /f "usebackq delims=" %%L in (`powershell -NoProfile -Command "Invoke-RestMethod '%API%/session/%sessionId%' ^| Select-Object -ExpandProperty Quizzes ^| ForEach-Object { Write-Output \"$($_.Id):$($_.Options -join ',')\" }"`) do (
    set "line=%%L"
    REM 拆分 quizId 与 options 字符串
    for /f "tokens=1* delims=:" %%Q in ("!line!") do (
        set "quizId=%%Q"
        set "optStr=%%R"

        echo.
        echo == 题目 [!quizId!] 选项: !optStr! ==

        REM 将 optStr 拆分为 Option0...OptionN，并记录数量 cnt
        set cnt=0
        for %%O in (!optStr!) do (
            set "Option!cnt!=%%O"
            set /a cnt+=1
        )

        REM 2. 对每个用户随机提交
        for /L %%i in (1,1,%numUsers%) do (
            set /A idx=!random! %% cnt
            call set "choice=%%Option!idx!%%"
            set "userId=user_%%i"
            set "avatar=avatar%%i.png"

            echo [!userId!] quiz !quizId! → "!choice!" (avatar=!avatar!)

            curl -s -X POST "%API%/answer" ^
                -H "Content-Type: application/json" ^
                -d "{\"quizId\":!quizId!,\"sessionId\":%sessionId%,\"selectedOption\":\"!choice!\",\"userId\":\"!userId!\",\"avatar\":\"!avatar!\"}"

            timeout /T 1 >nul
        )
    )
)

echo.
echo 模拟投票完成！
pause
endlocal
