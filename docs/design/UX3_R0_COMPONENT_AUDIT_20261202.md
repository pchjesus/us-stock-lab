# UX3-R0 현재 UI 컴포넌트 감사 — 2026-12-02

운영 main 기준: `16756485e19c7d5ac25149e5d3c33664454abae4`. **정적 파일/DOM 경로 기반 감사**이며 실물 스크린샷/사용자 사용성 평가는 포함하지 않는다.

## 확정된 컴포넌트·경로
| 페이지 | 구현 파일 | 유지할 사용자 맥락 |
|---|---|---|
| 상단/좌측/모바일 메뉴 | `src/design/v1/Navigation.tsx`, `src/main.tsx` | 모바일 bottom nav, sidebar collapse, `#backtest`의 2곳 active 문제 점검 |
| 홈 | `src/design/v1/JourneyHome.tsx` | 합성 시장 레이더·다음 행동·관심종목·소형 계좌 |
| 시장 | `src/design/v1/MarketExplorerV3.tsx`, `src/CatalogDiscovery.tsx` | 8개 거래 지원 종목과 로컬 읽기 전용 후보를 엄격히 분리 |
| 종목 상세 | `src/design/v1/StockWorkspace.tsx` | 가격 차트·설명·재무·근거 탭 |
| 포트폴리오 | `src/design/v1/PortfolioWorkspace.tsx` | 압축 링 그래프+상위 비중 막대·거래/현금원장 |
| 분석실 | `src/design/v1/JourneyAnalysis.tsx`, `PortfolioAnalysisWorkspace.tsx` | 구성·집중도 / 비중 실험 / 별도 CSV 검증 |
| 백테스팅 | `src/BacktestLab.tsx`, `src/backtest2/AdvancedWorkspace.tsx` | BT1/BT2 경로 분리·중복 입력 감소, 계산 엔진 보존 |
| 학습 | `src/Learning.tsx`, `src/design/v1/LearningUnitV1.tsx` | 개념·사례·실습·퀴즈/진도 |
| 체험/설정/자료 | `src/ExperienceLab.tsx`, `src/UiPanels.tsx`, `src/MarketPanels.tsx` | 기존 동작·출처·계정 격리 |

## 고위험 변경 및 품질 기준
- 기존 `tests/approved-ui.spec.ts`는 JourneyHome 역할 기반 경로를 검증하도록 PR #64에서 수리됨. 테스트가 선택자 변경만으로 실패할 수 있으므로 실제 DOM/의미적 landmark가 유지되는지 점검.
- 이전 글로벌 `aside` 충돌·SVG 크기/모바일 긴 숫자/사이드바 좁은 너비 이슈는 UI3 회귀 필수.
- API, 인증, 시세, 수기 거래, RLS, 금융 연산은 스타일 개편과 분리. 변경하려면 별도 명시적 과제와 수치·권리 회귀 필요.
- 기존 `?journeyLab=0`, `?ui=legacy` 대조 경로가 존재하지만, 영구 유지 여부는 새로운 실험 기능 플래그 설계에서 결정한다.
- 모든 UX3 결과를 실제 조작 가능한 별도 브랜치/미리보기로 보고, 숫자/데이터 출처 레이블과 그래프 보존 여부를 직접 검증한다.

## 백테스팅 화면의 우선 위험 요소
- 현재 기본 BT1에는 A/B 각각 입력 폼·차트·결과를 모두 렌더하고, 별도 버튼으로 BT2 심화로 통째로 이동한다.
- BT2 심화에는 사용 가능한 8개 종목과 현금을 퍼센트 입력으로 고정 나열한다. 합계/미입력 안내를 한눈에 보이게 하고, 기본 화면은 실제 선택 종목만 보여주도록 제안.
- '월납입 0/수수료 0' 로직은 Pages 배포 직전 수정되었으므로 0 정상 입력 회귀 필수.
- 동일 기간 A/B 그래프, 초기 투자금/월납입, 수익률과 납입액 구별, 현금·원장 불변, 데이터가 없을 때 거부/고급 지표 미제공 이유는 반드시 보존.
- AN2 지표 12개는 한꺼번에 큰 표로 제시하기보다 성과/변동성/위험조정/벤치마크 묶음과 해설을 제공하되 통계 가정은 숨기지 않는다.

## 확인 전까지 확정하지 않는 항목
- 특정 CSS 규칙이 실제로 충돌한다고 단정하지 않는다(기존 사례만 있음). screenshot/DOM computed style 및 CSS specificity 확인 필요.
- 모바일 성능과 렌더 병목, WCAG 대비, 실제 A/B 전환 혼란은 향후 실측 필요.
- 사용자 계정의 실제 오류나 데이터 손상은 현 코드 감사로 입증되지 않았다.
