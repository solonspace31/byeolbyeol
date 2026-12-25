# 별별 심부름

집안일을 도우면 별이 쌓이고 캐릭터가 자라는, 부모님과 아이가 각자 폰으로 쓰는 무료 앱.
이름, 나이, 연락처를 묻지 않고 6자리 연결 번호로 두 폰을 잇는다.

- 설계: `docs/superpowers/specs/2026-12-25-byeolbyeol-design.md`
- 만들기: `npm install` → `src/config.js`에 Firebase 연결 정보 넣기 → `npm run build` → `dist/`를 웹 주소에 올리기
- 저장소 보호 규칙: `firestore.rules` 내용을 Firebase 콘솔의 Firestore "규칙"에 그대로 붙여 넣기 (꼭 필요)
- 시험: `npm test`, 에뮬레이터를 켠 뒤 `npm run test:rules`, `npm run build:test && npm run test:e2e`, 실제 저장 공간은 `npm run build && npm run test:live` (만든 기록은 스스로 지운다)
- 체험판: `npm run build:demo` → `dist-demo/index.html`
