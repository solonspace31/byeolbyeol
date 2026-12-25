# 별별 심부름 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** 부모·아이 각자 폰에서 쓰는 설치형 웹앱(PWA)을 만든다.
**Architecture:** 모든 동작은 `core/ops.js`의 순수 함수가 "쓰기 목록"으로 만들고, 메모리 저장소(체험판)와 Firestore 저장소(실사용)가 그대로 적용한다. 권한은 `firestore.rules`가 강제한다. UI는 저장소 인터페이스만 안다.
**Tech Stack:** Preact, esbuild, Firebase(익명 로그인 + Firestore), node:test, Firestore 에뮬레이터, Playwright.
**Spec:** ../specs/2026-12-25-byeolbyeol-design.md

## Global Constraints
- 개인정보 입력칸 없음. 자유 입력칸 옆에 "실명은 쓰지 마세요".
- 별을 깎는 벌 없음. 아이 권한으로 별이 늘어나는 쓰기는 규칙에서 거절.
- 360px 폭에서 가로 스크롤 없음, 누르는 곳 44px 이상, reduced-motion 존중.
- 외부 분석·광고 스크립트 없음.

## Review Focus
1. 부모 두 명이 같은 미션에 동시에 도장 → 별은 한 번만 (rules 테스트)
2. 별보다 비싼 선물 연타 → 별이 음수가 되지 않음 (ops + rules 테스트)
3. 끝난/쓴 번호, 남의 가족 번호 → 연결 거절 (rules 테스트)
4. 자정이 지나 확인받은 어제 미션 → 어제 것으로 처리, 오늘 미션은 새로 (ops 테스트)
5. 연결이 끊긴 폰 → 멈추지 않고 시작 화면 안내 (firebase 저장소 e2e)

## Tasks
- [x] 1. core: `level.js` levelOf(total)→{level,stage,into,need}; `day.js` dayKey(date); `ops.js` newFamily, submitClaim, approve, sendBack, saveMission, removeMission, saveReward, removeReward, orderReward, giveOrder, refundOrder, buyItem, equip, setBuddy, missionState; `apply.js` applyWrites(state, writes, now). 테스트 `tests/core.test.js`
- [x] 2. `firestore.rules` + `tests/rules.test.js` (에뮬레이터)
- [x] 3. 저장소: `store/memory.js`, `store/firebase.js` 같은 인터페이스 {subscribe, run(opName,...args), createFamily, makeCode, join, removeDevice, eraseAll, leave}
- [x] 4. 그림: Buddy(4종×4단계×옷), icons, Room, Jar, Stamp
- [x] 5. 화면: Start, Child, Parent, 스타일
- [x] 6. PWA: manifest, sw.js, 아이콘, build.mjs
- [x] 7. 두 폰 e2e(에뮬레이터 + Playwright), 화면 캡처 점검
- [x] 8. 체험판 페이지 공개(비공개 링크), 설치 준비물 정리
