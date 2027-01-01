# 번들 폰트 라이선스 고지

DGL 게임에 임베딩되는 폰트의 저작권 고지다. **게임 레포에 폰트를 넣을 때 이 파일도 같이 복사한다**
(`<repo>/prototype/assets/fonts/FONT-LICENSES.md`) — 넥슨 라이선스가 "저작권 안내를 포함해서 번들"을
요구하기 때문에 선택이 아니라 조건이다.

확인일: 2026-07-21 (공식 배포처 기준)

---

## ONE Mobile POP (원스토어 모바일POP체)

- 저작권: ㈜원스토어 — ONE 모바일 고딕체 및 ONE 모바일 POP체의 지적재산권은 ㈜원스토어에 있습니다.
- 공식 배포처: https://www.onestorecorp.com/sv/fordev_font
- 개인 및 기업 사용자를 포함한 모든 사용자에게 무료로 제공되며 모든 용도의 상업적 이용이 가능합니다.
- 단, 글꼴 자체의 유료 판매, 수정 및 재배포를 할 수 없습니다.
- 임베딩(웹사이트 및 프로그램 서버 내 폰트 탑재) 사용 가능.
- 번들 파일: `ONEMobilePOP.otf` (공식 배포 원본, 무변형)

## NEXON Lv.1 Gothic (넥슨 Lv.1 고딕)

- 저작권: ㈜넥슨코리아 — 제공되는 모든 서체의 지적 재산권을 포함한 모든 권리는 ㈜넥슨코리아에 있습니다.
- 공식 배포처: https://brand.nexon.com/ko/ci-brand-guidelines/typeface
- 서체는 개인 및 기업 사용자를 포함한 모든 사용자에게 무료로 제공되며 자유롭게 사용 및 배포하실 수
  있습니다. (상업적인 용도로 사용 가능)
- 단, 임의로 수정, 편집 등을 할 수 없으며 배포되는 형태 그대로 사용해야 합니다.
  글꼴 자체를 유료로 판매하는 것은 금지됩니다.
- 서체의 본 저작권 안내를 포함해서 다른 소프트웨어와 번들하거나 임베디드 폰트로 사용하실 수 있습니다.
- 서체의 출처 표기를 권장합니다.
- 번들 파일: `NEXONLv1GothicLow.otf`, `NEXONLv1GothicLow-Bold.otf`
  (공식 배포 저용량 Low OTF 원본, 무변형)

---

## 왜 OTF 원본 그대로인가 (woff2 변환 금지)

두 폰트 모두 **"수정 금지 / 배포되는 형태 그대로"** 조항이 있다. woff2 변환·서브셋은 폰트 파일을
바꾸는 행위라 이 조항과 충돌할 소지가 있다. 용량을 조금 더 쓰더라도 **공식 배포 원본을 그대로**
번들해 상용 배포에서 다툼의 여지를 없앤다(넥슨은 공식 저용량 Low판이 있어 용량 문제도 해결).

## 재확인이 필요한 때

라이선스는 배포처 재량으로 바뀔 수 있다. **스토어 신규 출시·대규모 업데이트 직전에는 위 공식
배포처에서 조항을 다시 확인**한다. (넥슨 Lv.1 고딕은 과거 비상업 전용이었다가 상업 허용으로
바뀐 전례가 있음.)

## Cubic 11 (俐方體11號 · ACh-K) — 도트 혈맹의 일본어·번체 중국어 화면

- 11px 도트 한자·가나 글꼴. SIL OFL 1.1 — 상업 이용·서브셋·임베딩 허용. 출처 https://github.com/ACh-K/Cubic-11 (원본 `Cubic11.ttf`, 라이선스 전문은 같은 저장소 `OFL.txt`).
- 쓰는 곳: `genres/rpg/games/DotClan` — `tools/font-cjk.py` 가 게임이 쓰는 글자만 남긴 `src/fonts/Cubic11-sub.woff2` 를 굽는다(Galmuri 가 못 그리는 한자·가나만 이어받는다).

## 갈무리 (Galmuri11 · Galmuri11 Bold)

- 저작권: Copyright (c) 2019–2025 Lee Minseo (quiple@quiple.dev)
- 공식 배포처: https://github.com/quiple/galmuri (v2.40.4)
- SIL Open Font License 1.1 — 상업 이용·임베딩·번들 가능. 글꼴 파일 자체만 따로 팔 수 없다. 번들 시 라이선스 전문을 같이 넣는다(게임 쪽 `Galmuri-OFL.txt`).
- 번들 파일: `Galmuri11-Bold.ttf`, `Galmuri11.ttf` (공식 배포 원본, 무변형)

## Unifont 태국어 (GNU Unifont 16.0.04 서브셋) — 인형뽑기 수비대 태국어 화면
- 16px 비트맵을 윤곽으로 옮긴 도트 글꼴. SIL OFL 1.1 과 GPL2+(글꼴 예외) 이중 라이선스(13.0.04 부터) — OFL 로 쓴다. 상업 이용·서브셋·임베딩 허용, 예약 글꼴 이름 없음.
- 출처 https://unifoundry.com/pub/unifont/unifont-16.0.04/font-builds/unifont-16.0.04.otf · 우리 수정: 태국어 블록(U+0E00–0E7F)만 남김 + unitsPerEm 64→48(12px 격자 배수로 찍히게).
- 번들 파일: `UnifontThai.otf`(수정본) · 게임 쪽 라이선스 전문 `godot/assets/fonts/Unifont-OFL.txt`.
- 고른 까닭: 상업용 OFL 태국어 «도트» 글꼴이 이것뿐(Silver = CC BY + 매출 10만 달러 상한 조건이라 뺐다).

## East Sea Dokdo · Sedgwick Ave Display — 셋방 귀신 로고(손글씨 공포)

- East Sea Dokdo — © YoonDesign Inc. · SIL OFL 1.1 · 출처 https://github.com/google/fonts/tree/main/ofl/eastseadokdo (원본 `EastSeaDokdo-Regular.ttf`, 무변형).
- Sedgwick Ave Display — © 2017 The Sedgwick Ave Project Authors · SIL OFL 1.1 · 출처 https://github.com/google/fonts/tree/main/ofl/sedgwickavedisplay (원본 `SedgwickAveDisplay-Regular.ttf`, 무변형 · 베트남어 성조 포함).
- 쓰는 곳: `genres/towerdefense/games/NhaTro/art/logo/` — 로고 PNG 로 구워 쓴다(게임 번들엔 글꼴 파일이 안 들어간다).

## Noto Serif KR Black (본명조) — 동네 재봉 가게 로고(빈티지 금박)

- © 2017–2024 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source' · SIL OFL 1.1 · 출처 https://github.com/notofonts/noto-cjk/tree/main/Serif/SubsetOTF/KR (원본 `NotoSerifKR-Black.otf`, 무변형).
- 쓰는 곳: `genres/others/games/TailorShop/art/logo/` — 로고 PNG 로 구워 쓴다(게임 번들엔 글꼴 파일이 안 들어간다).

## 나눔스퀘어라운드 (NanumSquareRound R·B·EB) — 시험 공장 앱(공부 앱) 글꼴

- © NAVER Corporation · SIL Open Font License 1.1 — 상업 이용·임베딩·형식 변환 허용, 글꼴 파일만 따로 팔 수 없다.
- 출처 = 네이버 나눔글꼴 배포(https://hangeul.naver.com/font) · 원본 `NanumSquareRoundR.ttf`·`NanumSquareRoundB.ttf`·`NanumSquareRoundEB.ttf`.
- 쓰는 곳: 시험 공장으로 찍은 앱(`genres/apps/games/Jeongcheogi` 등) — `public/fonts/NanumSquareRound*.woff2`(원본을 woff2 로 바꾼 것 · 글리프 그대로).

## M PLUS Rounded 1c (Regular·Bold·ExtraBold) — 시험 공장 일본어 앱 글꼴

- 라이선스 = SIL Open Font License 1.1 · 출처 = Google Fonts(https://github.com/google/fonts/tree/main/ofl/mplusrounded1c) · 원본 `MPLUSRounded1c-Regular.ttf`·`-Bold.ttf`·`-ExtraBold.ttf`.
- 쓰는 곳: 일본어 팩으로 찍은 시험 공장 앱(`genres/apps/games/EiseiKanri` 등) — `public/fonts/MPLUSRounded1c-*.woff2`(원본을 woff2 로 바꾼 것 · 글리프 그대로).

## Neo둥근모 (NeoDunggeunmo · neodgm v1.601) — 도트 혈맹 본문

- 각진 DOS 도트 한글 글꼴(16px 격자). SIL OFL 1.1 — 상업 이용·서브셋·임베딩 허용. 출처 https://github.com/neodgm/neodgm (원본 `neodgm.ttf`, 무변형).
- 쓰는 곳: `genres/rpg/games/DotClan` — `tools/font-sub.py` 가 게임 글자만 남긴 `src/fonts/Neodgm-sub.woff2` 를 굽는다(@font-face `size-adjust:125%` 로 12px 칸에 맞춤). 같은 게임의 제목·큰 숫자는 아래 Noto Serif KR Black 서브셋(`NotoSerifKR-Black-sub.woff2`).

## Hahmlet Black (함렛) — 단둘이 표지 제목

- © 2020 The Hahmlet Project Authors (https://github.com/hyper-type/hahmlet) · SIL OFL 1.1 — 상업 이용·서브셋·임베딩 허용, 예약 글꼴 이름 없음. 출처 https://github.com/google/fonts/tree/main/ofl/hahmlet (가변 `Hahmlet[wght].ttf` 를 900 으로 굳혀 제목 글자만 남김).
- 쓰는 곳: `genres/apps/games/SnowedIn/next/title.woff2` — `next/title-font.py` 가 굽는다(원본은 받아 쓰고 레포에 두지 않는다).
