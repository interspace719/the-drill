#!/bin/sh
# 규칙과 화면 코드를 변환하고 웹 판과 러브 판을 묶는다
cd "$(dirname "$0")" && npx tsc -p tsconfig.json && python3 web/build.py && npx tstl -p tsconfig.love.json && python3 love/build.py
