# 시험판 브랜치

이 브랜치(`trial`)에서는 `README.md` 맨 위 설명을 따릅니다. 코드는 `js/*.js` 이고, 고친 뒤 `python web/build.py` 를 돌립니다. 아래 내용은 원본(`main`) 것입니다.

# The DRILL 이어서 작업하기

먼저 `README.md` 를 읽으세요. 정해진 것, 남은 일, 폴더 설명, 빌드 방법이 있습니다.

- 웹 판: `dist/web/index.html`
- 러브 판: `dist/TheDRILL.love`. 설치 없이 켜는 윈도우 판은 `windows/TheDRILL.exe` (깃허브에서 받은 사본에는 없음)
- 게임 코드는 `src/*.ts` 하나이고, `npm run build` 가 웹 판(JS)과 러브 판(Lua)으로 바꿉니다. `build/` 와 `dist/` 는 직접 고치지 마세요.
- `src/*.ts` 는 Lua 로도 변환되므로 배열에 null 을 넣거나, 0 과 빈 글자를 거짓으로 쓰거나, 비트 연산, 정규식, JSON 을 쓰지 마세요. 한글 문자열을 자르는 일은 `PF` 쪽(web/pf.js, love/main.lua)에서만 합니다.
- 화면에 새 글자를 넣으면 `npm run art` 후 `npm run build` 를 돌려야 글자가 보입니다.
- 난이도 숫자를 바꾸면 `npm run sim` 으로 봇 성공률을 확인하세요.
- 점검할 때는 소리를 끕니다. 아래 두 명령은 스스로 소리를 끕니다. 게임을 직접 켜서 확인할 때도 제목 화면 오른쪽 위 '소리 켬' 을 눌러 끄고 하세요.
- 점검: `python test/shots.py 결과.png` (웹 화면 찍기), `love dist/love --test` (러브 판 자동 10판)
