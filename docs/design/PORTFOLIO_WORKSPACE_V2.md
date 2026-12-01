# US Stock Lab — 포트폴리오 UX 전면 개편 v2 (2026-12-01)

## 사용자 승인과 범위

- 기존 승인: UI v1 레이아웃/학습, 홈 A, 시장 v2.2, 종목 상세 v3는 `main` 운영에 반영. 관련 Pages 배포 [#44876728875](https://github.com/pchjesus/us-stock-lab/actions/runs/44876728875) SUCCESS.
- 다음 우선 개발: **포트폴리오 관리 화면**. 분석실은 현행 계산/CSV 기능을 유지하며 이후 별도 대격변.
- 브랜치: `design/portfolio-workspace-v2-20261201` (base main `874a48f66c0b78c1c71e51821ef431b4204f83a8`).
- 옵트인: `?portfolioLab=1#portfolio`. 기존 main UI 및 계좌/주문/원장/인증 설정은 그대로.

## 디자인 구조

1. 한눈에 보는 총자산: 초기 $100,000 대비 변화량과 변화율을 구분. 옆에는 평가액·현금·평가/실현손익.
2. 자산 배분: 총자산 기준 종목별/현금 비중 도넛과 정확한 레이블. 내재 ETF 구성 노출은 추정하지 않음.
3. 보유 집중도: 상위 5종목 평가 비중 막대, 최대 종목과 상위 3종목 비중. 기준은 현금 포함 총자산.
4. 보유 종목: 검색/분류(주식·ETF)/정렬(평가액·비중·평가손익·보유수량·심볼), 목록/카드 전환. 12개 기본 표시, 더 보기.
5. 거래 내역: 계좌 `trades`와 `ledger`를 기존 ID로 결합, 8개 요약 → 더 보기; 클릭 시 정확한 체결 단가·거래 후 현금잔고.
6. 심층 분석실로 이동. 역사적 수익률·변동성·MDD·샤프 비율은 검증된 일자별 자산 기록이 없어 계좌 기준 ‘미제공’으로 명시.
7. 로컬 계좌만 원래의 ‘초기화’ 문구·토큰 검증을 요구하는 재설정 기능 제공. 서버 계좌에는 제공하지 않음. 계좌 모드 전환도 기존 `accountControls` 사용.

## 금전 데이터·안전 경계

- `valuation()`, `amount()`, `averageText()`, `buildAnalysis()`, `resetAccount()` 재사용. UI에서 새로운 손익·원가 계산 엔진을 만들지 않음.
- 합성 시세는 실제 가격이 아님. 총자산 변화율은 초기 가상자금 대비 변화이며 TWR·기간 수익률로 표기하지 않음.
- 배당·외환 변동·세금·ETF look-through·보유 이력 차트는 없는 값을 만들어 제시하지 않음.
- 원화 토글은 기존 합성 FX 표시 변환일 뿐 원화 손익/실제 환율을 추정하지 않음.
- 별도 수기 계좌(사용자 서버 계좌)는 기존 UI로 보존하고 출시 준비 정책·RLS를 수정하지 않음. 무료 백엔드·계좌 분리 유지.
- 수천 종목 서버 검색·기간별 성과/위험 분석 데이터는 **미구현**. 현재 종목 수를 예측 데이터로 늘리지 않음.
- 지속 애니메이션 금지; 200–550ms 가벼운 등장과 hover 및 `prefers-reduced-motion`.

## 구현/QA 계획

- 새 `PortfolioWorkspace.tsx` + `portfolio-workspace.css`, `main.tsx` 분기만 변경. 승인 이전에는 기본 `#portfolio` 유지.
- `tests/portfolio-workspace.spec.ts`: 사용자별 계좌/표시, 금액·비중, 필터/정렬/모드, 원장 출처, 초기화 취소, 로컬 저장소 불변, 320–1920px 및 스크린샷. 기존 stock detail, 전체 UI, Auth, Release, UX0 회귀 포함.
- PR Draft + 별도 GitHub Pages `/preview/ui-v2-portfolio/?portfolioLab=1#portfolio`로 비교; 운영 main 미병합.
- 개발 승인은 사용자 실사용 평가 후 결정.

## 자료 (APA 7)

디자인 깎기. (2026, November 11). *UI 레이아웃·앱 첫 사용 경험 레퍼런스 아틀라스 v0.1* [디자인 연구 노트]. GitHub. https://github.com/pchjesus/design-kkakgi/blob/main/references/UI_LAYOUT_FIRST_USE_ATLAS_v0.1_20261111.md

디자인 깎기. (2026, November 13). *데이터 시각화·검색 경험 연구 아틀라스 v0.1* [디자인 연구 노트]. GitHub. https://github.com/pchjesus/design-kkakgi/blob/main/references/UI_DATA_VISUALIZATION_SEARCH_ATLAS_v0.1_20261113.md
