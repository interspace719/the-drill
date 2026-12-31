#!/bin/sh
# 규칙과 화면 코드를 변환하고 웹 판을 묶는다
cd "$(dirname "$0")" && npx tsc -p tsconfig.json && python3 web/build.py
