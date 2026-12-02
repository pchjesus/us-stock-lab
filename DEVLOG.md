# 개발 기록

## 2026-12-02 · UX3-R1/R2 릴리스 후보 수정 및 재검증
- PR #67 검토 결과: 기존 UI 650 PASS/14 FAIL은 환율·국채 참고 통계의 VITE_ENABLE_MARKET_FX/VITE_ENABLE_TREASURY_STATS 빌드 플래그가 누락되어 발생. Pages 운영 플래그와 QA 빌드 플래그를 정렬하고 최신 브랜치에서 재검증한다. 실제 금융 엔진 결함으로 판정하지 않는다.
- 승인 요청에 따라 UX3 공통 스타일/통합 백테스팅을 기본 화면으로 전환하고 `?ux3=0` 롤백 경로 유지. S0~S7 픽스처 선택기는 프로덕션에서 숨기고, 별도 Pages /preview/ux3-r1-r2/ 빌드에서만 표시. 구형 BT1·BT2 UI 검증은 명시적 복구 경로로 유지한다.
- 새 UI 자체는 기존 BT2/AN2 계산기를 재사용하고, 계좌 및 인증·수기 원장은 변경하지 않는다.
- 최신 CI/Pages 성공은 실제 Actions가 완료될 때만 기록한다. QA 확인 전 운영 반영 금지 원칙 유지.

## 2026-12-02 · UX3-R1/R2 개발 브랜치 (미배포)
- 작업 브랜치: feature/ux3-r1-r2-unified-20261202. 시작 main: 30c3d0832389fc66add0f8dd722df26513937cdd, PR #66 병합 확인.
- ?ux3=1 opt-in 디자인 토큰, UI 시나리오 S0~S7 및 읽기 전용 가상 데이터 보기 제공. 선택은 메모리 전용이며 새로고침 시 해제됨.
- UI 통합 백테스팅은 기존 BT2 calculate/Chart를 재사용하고 기본 입력과 핵심 KPI/그래프를 우선 표시. 심화 A/B, 비용, 리밸런싱, 벤치마크, AN2 지표를 접이식으로 구성. BT1 엔진과 기본 운영 경로는 보존.
- 데모 중 계좌 가져오기·내보내기 및 기존 조작 화면을 차단. 홈·시장·포트폴리오 실화면에 fixture를 적용하는 작업은 R3~R5에서 진행.
- 독립 no-deploy GitHub Actions에서 빌드·S0~S7 반응형·BT2·기존 회귀를 실행. 승인 전 main/Pages 변경 금지. 독립 호스팅 Preview URL은 아직 준비되지 않음.

## 2026-12-02 · UX3-R0 데모 데이터 시연 요구 추가 (문서 전용)
- 사용자 승인에 따라 UX3 전체 UI를 빈 화면뿐 아니라 고정 시드의 읽기 전용 가상 데이터(S0~S7)로 시연하도록 R1~R6 로드맵에 배치. 명시적 데모 진입/표시, 실제 계좌·원장·인증·Supabase·브라우저 저장·학습진도 격리, PC/모바일·차트/표/오류/대량 데이터 품질 검증을 R6 QA로 확정. PR #66 문서 변경 후 main 반영 요청. **현재 UI·시연 기능은 미구현, Pages 배포 불필요.**

## 2026-12-02 · UX3-R0 전체 UI 개편 기준 확정 (설계 전용 브랜치)
- 2026-12-02 운영 main 16756485e19c7d5ac25149e5d3c33664454abae4, Pages #46829500183 성공, 통합 QA #46828867162 성공을 기준으로 9개 주요 화면/스타일 구조·백테스팅 중복 경로를 코드에서 감사. 기능보다 UI 품질 중심으로 전환. R0 마스터플랜/감사 문서 작성 및 이전 로드맵 최신화, 제품 코드/UI/main/배포 미변경. UX3-R1~R6 구현·검증은 별도 작업.

## 2026-12-02 · Pages concurrency isolation
- Pages #46829273891(cancelled, 0 jobs) was displaced by concurrent main-triggered legacy preview workflows using the same `pages` group; verified ui-v1/home-v2/market-v2 previews share that group. Set approved Pages workflow group to `pages-approved-release` while preserving full predeploy QA. Real Pages deployment still requires [deploy-pages] title; no UI/finance code changes.


## 2026-12-02 · Pages approved UI gate repair
- main 병합 b56f5a3328611b0c632174a3e9fd67901158332b에서 Pages #46828956316: 배포 전 승인 UI 테스트가 구형 `.home-account`를 기대해 PC/mobile 2개 실패. 기존 승인된 JourneyHome의 `.journey-home` / `계좌 한눈에` region 및 JourneyPortfolio/Analysis 표기로 테스트 계약 갱신. 운영 애플리케이션 구현 미변경. 재배포 PASS 여부 미확인.


## 2026-12-02 · 통합 QA 수정
- 통합 PR #63 최초 CI #46822434021에서 focused UI 24/26 통과(PC/모바일 2 실패): 0월납입/0수수료를 양수 전용 parseCents로 파싱한 오류 수정. CI 재실행 필요. 운영 반영 전 확인.


## 2026-12-02 · BT2-B/C + AN2 릴리스 후보
- D1-D 640/642 기존 회귀에서 불완전 fixture 수정(searchable:true, tradeEligible:false). BT2-A TS7006 수정. 심화 작업실·오프라인 기업행위 정산·전문 성과분석 추가. CI/Codex 검증 미확인, main/Pages 보류.

## 2026-12-02 · BT2-A 범용 계산 엔진 (개발 브랜치)
- PR #60 P2 수정 후 Actions SUCCESS 및 Codex 0 findings. D1-D option matcher 수정 HEAD b924d5d6a68dc94e299108d9038e26182db0b4cb 위에 스택 브랜치로 범용 합성/fixture 계산 엔진, 기존 가격 adapter, 7개 테스트 및 no-deploy CI 추가. D1-D 재검증/BT2-A CI·Codex 결과 미확인. UI/계좌/실데이터/DB/main/Pages 불변.

- D1-D 초기 CI #46809631088: 72 EOD 및 26/18/20 UI 비교 PASS, 신규 8 PASS/2 FAIL. 실패 로그에서 실제 option disabled 속성은 존재했으나 Playwright toBeDisabled 판정 불일치. native disabled 속성과 DOM property를 둘 다 확인하도록 테스트 수정. 재검증 대기.

## 2026-12-02 · D1-D 후보 탐색/시총 계약 (개발 브랜치)
- PR #60 Codex P2 수정 HEAD 9deff36bfc35973c3c27530e2c3f9882aefaa5c3 위에 스택 브랜치로 후보 검색/거래소 필터/전체 보기/안정 정렬 및 페이지, fixture 시총 계약, 50,000개/PC/mobile 테스트와 no-deploy CI 추가. 실자료·시총 권리 미확보, 시총 UI 비활성, 기존 계좌/지원 종목/가격/main/Pages 불변. CI/Codex 미확인.

- D1-B2/C Codex P2 (#60 discussion_r4764698047): 지연 loader 완료 시 TTL 만료 항목을 LRU 퇴출 전에 제거. 호출 예산 소진 재현 테스트 추가. 재검증 미확인.

## 2026-12-02 · D1-B2/C 묶음 오프라인 구현 (개발 브랜치)
- D1-B1 HEAD b51bc69의 Codex 0 findings, build/EOD/승인 UI/비교 회귀 PASS 확인. 전체 회귀는 착수 시 실행 중. 별도 스택 브랜치에 기업행위 manifest 및 다종목 입력 게이트, fixture 요청 파이프라인과 테스트, no-deploy CI 추가. 이번 CI 및 Codex 결과 미확인. 실제 시장/계좌/UI/DB/main/Pages 변경 없음.

## 2026-12-02 · D1-B1 역사 가격 커버리지 (개발 브랜치)
- D1-A HEAD 8f5af7c의 Actions #46662590507 SUCCESS 및 Codex 0 findings 확인. D1-A를 main에 병합하지 않고 그 위 독립 브랜치로 작업. 공급자 공개 문서 재확인(실제 표시 권리 미확보), fixture 전용 역사 커버리지 계약·경계 테스트·독립 CI 추가. D1-B1 CI 및 Codex 결과는 미확인. 실제 데이터/API/계좌/UI/DB/main/Pages 변경 없음.

## 2026-12-01 · D1-A 오프라인 EOD 기반 (개발 브랜치)
- 최신 운영 main 4437ed824dcd1a1c25f012b54f28593933d854a4에서 기존 PR #5~#7의 독립 EOD 코어·가상 어댑터·예산 모듈 및 테스트를 선별 계승. UTC 소수초 검증과 식별자의 엄격한 boolean 검사 보완. 별도 QA workflow 추가. 실제 공급자·가격·계정·DB·운영 UI 변경 없음. 검증은 Actions 실행 결과 확인 전까지 미완료. 상세: docs/market-data/D1_A_FOUNDATION_20261201.md.

## 2026-11-17 · UX5-C 브라우저 학습 진도·오답 복습 (개발 브랜치)
- 기존 10개 학습 단원과 퀴즈 문항을 보존하면서 브라우저 로컬 학습 프로필의 완료·현재 선택 정답률·오답 복습·이어서 학습 UI를 구현했다. 로그인/비로그인 기록 분리, 2단계 초기화, 유효한 문항만 복원, 금융 데이터 미변경 원칙을 적용했다. docs/learning/UX5_C_PROGRESS.md에 계약을 기록했다. GitHub Actions #44086822459에서 Pages build·학습 44/44·전체 UI 426/426·Auth 54/54·Release 6/6·UX0 3/3 PASS. 키보드 링크 하단 스크롤 여백 보완 후 검증했고 임시 QA workflow 제거. main/Pages 미변경.

## 2026-11-17 · UX5-B 안내형 실습 동선 (개발 브랜치)
- 기존 10개 학습 단원에 미션별 실제 기능 이동/복귀를 추가하고 학습 랜딩에 체험·분석·BT1 경로를 연결했다. 복귀 상태는 30분짜리 sessionStorage만 이용하며 금융·계좌·UX5-C 진도 기록은 변경하지 않는다. 수업 원본·퀴즈/근거 해시 불변. GitHub Actions #44073527883에서 Pages build·학습 26/26·전체 UI 420/420·Auth 54/54·Release 6/6·UX0 3/3 PASS. 전역 aside 스타일 충돌 보완 후 재검증했고 임시 QA workflow를 제거했다. main/Pages 미변경.

## 2026-11-16 · BT1 직접 QA
- A/B 공통 축 TWR 비교·기간 불일치 제한과 현금 100% 계좌 안내를 보완했다. GitHub Actions 독립 브랜치 QA(https://github.com/pchjesus/us-stock-lab/actions/runs/43827110659): Pages 플래그 build, UI 408/408, Auth 54/54, Release 6/6, UX0 3/3 PASS. 기존 Tour 테스트의 좌표 수집을 안정화 확인 이후로 옮겨 검사 목적을 유지했다. QA 임시 workflow 제거 후 PR만 유지했으며 운영 main/Pages 미변경이다.

## 2026-11-16 · BT1 Lite 합성 백테스트
- 기존 합성 이력, 계좌 비중 읽기와 두 가상 설정 비교를 추가했다. 일말 납입·정수 주·현금 잔여·TWR/MDD와 미반영 항목은 docs/backtest/BT1_LITE.md에 기록한다. 검증 결과는 최종 PR에 기록한다.

## 2026-11-12 · PA·GUIDE 통합 RC
- 체험실 전용 화면 제목·도움말을 연결하고, 기존 가상 시계의 설치 직후 동일 시각 정지 경쟁을 테스트 시작 여유 시간으로 제거했다. Pages 플래그 build·전체 UI 396건·Auth 54건·Release 6건·UX0 3건 PASS. 가상 시계 검사는 양 프로젝트 각 10회 반복해 20건 PASS. Chromium 1440/390/320px에서 체험 매매·비중 비교·성과를 조작했다. 실기기·스크린리더는 미검증이다.

## 2026-11-12 · GUIDE-A1 합성 데이터 체험실
- 체험 전용 매매·구성·성과 세 단계를 추가하고 기존 순수 거래 계산과 PA1·PA2 분석을 재사용했다. 기존 도움말과 7단계 안내에서 연결하며 사용자 계좌와 체험 상태는 분리한다. 검증 결과는 docs/guide/GUIDE_A1_EXPERIENCE.md에 기록한다.

## 2026-11-12 · PA1·PA2 통합 RC
- 현재 합성 계좌의 기간 성과 미제공 안내를 사용자 CSV 분석과 명확히 구분했다. Pages 플래그 build 및 전체 UI 392건, Auth fixture 54건 통과. 최초 문구 변경으로 기존 PA1 텍스트 검사 2건이 실패해 계약을 복원하고 전체 UI를 재실행했다. 실기기와 Release/UX0 전용 검사는 미실행이다.

## 2026-11-12 · PA2 과거 성과 분석
- PA1 위에 별도 CSV 검증과 독립 수익·위험 계산, 성장·Drawdown·벤치마크 시각화를 추가했다. 원장·주문·인증·RPC는 변경하지 않으며 업로드는 메모리에만 보관한다. Pages 기능 플래그 TypeScript/production build, 전체 UI 392건, Auth fixture 54건 PASS. 마지막 표시 보완 후 계산·CSV·PA1 영향 14건 PASS. 320~1440px 가로 넘침과 계좌 저장값 불변·학습 외 금융 RPC 0건을 fixture로 확인했다. 운영 계정과 실기기는 미검증이다.

## 2026-11-12 · PA1 포트폴리오 분석실
- 기존 합성 가상계좌의 현재 구성과 집중도를 읽기 전용으로 표시하고, 현금 포함 목표 비중 실험을 추가했다. ETF 내부 구성과 이력 기반 성과는 추정하지 않는다. 기존 금융 계산·계좌 저장은 변경하지 않았다. TypeScript/production build, 기존 UI 384건, Auth 54건, 최종 분석 테스트 8건 통과; 320~1440px과 계좌 불변성을 Chromium fixture로 확인했다. 실기기와 운영 데이터는 미검증이다.

## 2026-11-12 · UX5-A2 통합 릴리스
- 사용자 승인에 따라 P1~RC1을 단일 변경으로 통합한다. 실기기·스크린리더와 일부 출처 메타데이터는 미검증 잔여 위험으로 유지한다. 통합 전 Pages 플래그 build 및 UI 378·Auth 54·Release 6·UX0 3건 통과. 배포는 main 기준 검증 후 Pages workflow에서 수행한다.

## 2026-11-08 · UX5-A2 RC1 검수
- 320px 출처 링크의 고정 메뉴 가림을 재현·수정하고 열 단원 초점 검사를 추가했다. 판정과 남은 검증은 docs/learning/UX5_A2_RELEASE_READINESS.md를 참고한다.

## 2026-11-06 · UX5-A2 통합 검수
- 열 단원 통합 검사와 공식 URL 확인, 참고문헌 제목 정정을 수행했다. 검증 범위와 미확인 출처 날짜·보조기술 항목은 docs/learning/UX5_A2_QA.md에 기록한다.

## 2026-11-06 · UX5-A2-P3 평균단가·분산·뉴스 교육
- 세 단원에 가상 계산과 위험·공식 자료 확인을 추가하고 원본 수업 계약을 보존하는 ID 매핑을 적용했다. 검증 결과는 docs/learning/UX5_A2_P3.md에 기록한다.

## 2026-11-06 · UX5-A2-P2 시장·금리·경제지표 교육
- 기존 학습 구조와 원본 해시를 유지하며 세 단원에 합성 데이터의 한계, 계산 예시와 해설을 추가했다. 검증 결과는 docs/learning/UX5_A2_P2.md에 기록한다.

## 2026-11-06 · UX5-A2-P1 환율·배당 교육
- 기존 열 수업 원본 및 경로를 보존하고 합성 표시 환율·별도 참고환율과 계좌별 배당 기능 제한을 설명하는 환율·배당 상세 수업, 예시, 퀴즈와 감사 문서를 추가했다. 검증 결과는 docs/learning/UX5_A2_P1.md를 참고한다.
## 2026-11-03 · v0.8-R1 UI 릴리스 후보
- 기준 d536d041 개발 브랜치 clean 및 main ac8358ae 확인. 수기 모드 저장 선호가 미배포 RPC를 호출할 수 있어 기본 off 표시 게이트와 Pages false 설정을 추가했다. 기존 선호·paper 계좌·금융 계산/SQL·원자 배포 도구·기업 재무 원본은 보존했다. UI 후보 버전은 0.8.0-rc.1로 정리했다.
- Pages 환경 TypeScript/Vite build PASS, 일반 PC·모바일 212/212, 모의 인증·paper/수기·배당/세금 38/38, 신규 release 6/6 PASS. 복원된 로그인+이전 수기 모드에서도 수기 RPC 0회·paper 경로 유지 확인. 최초 disabled option matcher 1건은 native DOM 속성 검사로 수정 후 전부 통과. diff 검사 PASS.
- 5해상도×13화면과 팝업 70캡처, 가로 넘침/JS 오류 0. 실제 AAPL TradingView 렌더링·재무카드·기존 Pages 추가 캡처, 대표 11장 저장. 실제 Windows Chrome/모바일 기기·운영 로그인 및 새 버전 배포 후 검증은 NOT VERIFIED. 번들 비밀키 패턴 검사·가짜 서버 키 빌드 거절 PASS.
- Supabase 읽기 전용: Foundation/001~003, 004~007 없음, 사용자/paper계좌/주문 0·수기 테이블 없음. 금융 격리 PostgreSQL·원자 배포 결과는 변경 없어 기존 G1-C1/C2D 재사용, 무거운 재실행 없음. Cron 등록을 포함하는 GitHub CI도 실행하지 않는다.
- UI Pages는 수기 false 유지 및 별도 공개 승인 조건으로 GO, 금융 G1-C3는 기존 NO-GO 유지. main·Pages·운영 DB/Auth/Cron 변경 없음. A4/A5 카탈로그/거래허용 분리 미완료. 상세 근거·재현 명령·화면·공개/복구 범위는 docs/release/V0_8_R1.md.

## 2026-10-26 · Week 1
- README만 있던 초기 커밋에서 React/TS/Vite 및 Lightweight Charts 구성.
- 6개 기본 화면과 상세, 검색·관심종목 저장/해제·합성 캔들 구현. 가상계좌는 빈 상태로 명시.
- npm install / TypeScript 및 Vite build PASS. Chromium Playwright PC 1440×1000·모바일 390×844 총 4개 PASS: 화면 이동, 검색, 캔들 렌더링, hash 새로고침, 저장 복원/해제, 학습 펼침, 가로 넘침, 손상 데이터/중복/저장 실패. JS 런타임 오류 없음. 차트 스크린샷 생성 및 모바일 시각 확인.
- 기존 기능 회귀 대상은 README 외 없음. 초기 단일 앱이라 구조 리팩터링 불필요. 이후 계좌/주문 도입 시 별도 도메인 모듈 추출.
- GitHub API와 Cloudflare API 프록시 Forbidden. Pages 요금제/설정 미확인, 실제 배포 미완료. 환경 도메인 허용 초안 저장됨. 인증 승인 및 네트워크 적용 후 재개.

## 2026-10-26 · v0.2 로컬 가상매매
- 원격 main을 fetch하여 기준 b308309과 일치 확인, codex/paper-trading-v0.2에서 작업. 기존 탐색/차트/관심종목/학습 UI 유지.
- 순수 센트 정수/BigInt 계산, 가중평균·부분매도 원가 배분·실현/미실현손익, $100,000 초기자금. 검증된 합성 시장가 주문만 허용.
- 계좌 저장은 버전 있는 단일 체결 로그. 재생으로 현금/보유원가/원장 일관성 확보. Web Locks와 확인 시점 토큰으로 중복/오래된 확인 차단. 저장 성공 후 UI 갱신, 손상 원본 보존 및 문구 확인 초기화.
- 종목 상세 주문 검토/체결, 분석 전용 추가매수 시뮬레이터, 홈 계좌 요약, 포트폴리오 보유/손익/거래원장 연결. 개인 로컬 데모·비용 0 가정 안내.
- PASS: TypeScript/Vite build. 금융 단위 4사례를 두 프로젝트에서 8회 실행($100×10+$80×5=$93.33 표시, 잔고/수량/숫자 오류, 부분/전량매도, 중복 ID, 자산/원장 불변식, 복원/손상 거절).
- PASS: 기존 v0.1 PC·모바일 4회. 신규 PC·모바일 브라우저 12회(정상 매수/추가매수/부분·전량매도/분석, 확인 초기화/취소, 저장 실패, 중복 클릭, 손상 복구, 두 탭 충돌, 실제 Chromium 프로필 종료/재실행, 잠금 대기 로딩). 전체 20회 통과 후 추가 프로필/로딩 검증 포함 거래 테스트 12회 통과; 총 24개 테스트 조합 검증. 모바일 초기화 테스트의 조기 새로고침은 성공 상태 대기 조건으로 수정. PC·모바일 포트폴리오 스크린샷 생성, 모바일 시각 확인.
- 범위 내 국소 모듈 추가만 수행, 대규모 리팩터링 불필요. 후속: Supabase Auth/RLS 및 서버 원자적 주문·원장 처리. 배당 지급/환율손익·배포 재검증은 이번 범위 밖. 실제 매매 API 호출 없음.

## 2026-10-26 · v0.2 통합 / v0.3 기반
- 원격 v0.2 b5332a7에서 빌드·24개 금융/PC·모바일 회귀 PASS 후 main을 동일 SHA로 fast-forward·푸시. 이후 codex/supabase-market-v0.3에서만 확장.
- Supabase SDK·공개 env 예시·초대 이메일 OTP/로그아웃·미설정 fallback. 관리/서비스 키는 프론트 금지, 서버 전용 키 빌드 차단 확인. 인증 화면 지연 로드. 서버 계좌와 로컬 데모를 명시적으로 분리.
- 9개 테이블 SQL migration/RLS 준비. 실제 일회용 PostgreSQL 17에서 migration, 익명 비공개 데이터 차단, 두 사용자 격리, 금융 쓰기 차단, 중복 주문키·수량·교차 계좌 원장 FK 검증 PASS. 테스트 auth 스키마는 Supabase 전용 auth와 동등한 인터페이스의 로컬 fixture이며 실프로젝트 검증과 구분.
- 합성 한국/미국 6지표, 8종 교육용 가상 경제 일정, KST 날짜 기반 중요 이벤트 배너, 결과와 해설 구분, 뉴스 빈 상태/공식 출처 5개, 학습 10개 개념/5단계. 자동 RSS 수집·실제 지표/뉴스는 연동예정. 배당/환율 타입 경계 및 안내 유지.
- PASS: 빌드/타입, 금융/기존/신규 PC·모바일 총 32개; 별도 mock 인증 서버 기반 OTP/로그아웃·실패 4개; PostgreSQL SQL/RLS 검증. 시장 경계/빈 UI 8개 추가 재검증. 가상 데이터→공식 라벨 오표시 없음. 기존 학습 회귀 selector는 의도된 신규 제목에 맞춰 변경, 검증 내용 유지. 데스크톱 상세 좌우/모바일 단일 열, 가로 넘침/캘린더 스크린샷 확인.
- 사용자 조직 링크 meyqlbmzdshtfbulnotu 확인, 프로젝트 생성 요청 승인됨. 실제 관리 API 자격증명이 없어 프로젝트 생성·실서버 Auth·원격 migration은 아직 실행 못 함. 환경 설정에 SUPABASE_ACCESS_TOKEN 비밀값 요구 및 api.supabase.com 목적지, 공개 빌드 변수 요구 저장. 토큰은 채팅/앱 번들 금지. 사용자 등록 후 프로젝트 생성부터 재개.
- 대규모 리팩터링 없음. v0.3는 main 미병합, 실제 배포 미실행. 이후 서버 주문 RPC·로컬 계좌 이관은 별도 구현.


## 2026-10-26 · Supabase 원격 연결
- 기준 원격 브랜치 `codex/supabase-market-v0.3`가 요청 기준 SHA `07ce49087d092fac5321637d6ce866ba309aad38`에 있음을 확인했다. 현재 실행 컨테이너에는 `SUPABASE_ACCESS_TOKEN`과 다른 Supabase 환경 변수가 노출되지 않았지만, 연결된 Supabase 도구의 조직/프로젝트 조회 및 DB 작업은 성공했다.
- 조직의 기존 `us-stock-lab` 프로젝트(ref `vveljtqmujdzkzmoncjx`)를 재사용했다. 상태 `ACTIVE_HEALTHY`, 리전 `ap-south-1`; 새 프로젝트 생성이나 유료 업그레이드는 하지 않았다.
- 기존 public 스키마와 migration 이력이 비어 있음을 확인한 후 원격 migration `202610260001_foundation`을 적용했다. 9개 테이블, 모두 RLS 활성화, migration 이력 등록 확인. anon role로 published/unpublished 임시 market_events 2개를 조회해 공개 1개만 보이는 것 확인 후 임시 행 2개를 삭제하고 잔여 0개 확인.
- Supabase security advisor 결과 lint 없음. Performance advisor 정보: `paper_cash_ledger` 복합 FK 인덱스 권고 1건과 사용되지 않은 인덱스 2건. 금융 테이블 쓰기 권한은 anon/authenticated 모두 없음.
- 프로젝트 URL/publishable key는 공개 클라이언트 설정으로 `.env.example`과 Pages workflow에 연결했다. service_role, sb_secret, 관리 토큰은 추가하지 않았다. 공개 키가 실제 빌드에 포함되는 것은 의도된 동작.
- 신규 가입 제한·초대 이메일 설정·OTP 메일 템플릿·실제 로그인 검증은 미완료. 현재 Supabase 연결 도구는 Auth 프로젝트 설정 편집/초대 발송 기능을 제공하지 않는다. 실제 메일 발송은 사용자가 테스트 수신 이메일을 정한 뒤 진행해야 한다.
- 실제 앱 빌드/브라우저 테스트는 현재 실행 디렉터리에 저장소 checkout이 없어 재실행하지 않았다. 기존 32개+모의 인증 4개 결과는 이전 로컬 검증 기록이며 이번 원격 검증과 구분한다. Pages 배포도 실행하지 않았다. 개발 브랜치에만 반영한다.

## 2026-10-26 · 게시 후 실제 인증 검증 및 링크 로그인 보완
- 환경 게시 후 관리 토큰 바인딩/런타임 주입과 Management API 인증 성공. 원격 최신 01df7d5를 fast-forward로 받아 기존 프로젝트/원격 migration 적용 기록을 보존. ref vveljtqmujdzkzmoncjx의 9개 테이블 및 RLS/권한을 재확인했고 중복 생성/재적용하지 않음.
- Auth 신규 가입 차단 적용. 무료 플랜+기본 메일 제공자는 이메일 템플릿 수정을 HTTP 400으로 거절(유료 또는 custom SMTP 요구). 요금제/SMTP는 변경하지 않고 기본 로그인 링크를 지원하도록 SDK URL 세션 처리와 설정 화면 복귀·토큰 제거를 보완. 코드가 있는 메일의 OTP 입력도 유지.
- 실제 Auth 임시 사용자 2명으로 이메일 OTP 검증, REST 두 사용자 계좌/프로필/관심종목 격리, 익명 금융 읽기 차단, 타인 관심종목 쓰기/금융 잔고 변경 차단 PASS. Admin generate_link는 메일을 발송하지 않음. 실제 링크를 Chromium에서 열어 앱 복귀·URL 토큰 제거·로그아웃 PASS. 테스트 사용자와 관련 데이터 삭제 후 auth.users 0 확인.
- PASS: 현재 공개 연결 설정 빌드/타입, 금융/PC·모바일 회귀 32개, 모의 인증 4개, 별도 무설정 dev 서버 fallback 확인. 시장 UI 회귀는 미연결/연결 두 상태를 허용하도록 보완. 실제 메일 배달·친구 초대는 수신자 미지정으로 미실행.
- Auth production redirect는 GitHub Pages 사이트 경로, 로컬 개발/검증 포트만 허용. GitHub API에서 저장소 Public 및 Pages workflow 설정 확인, 가시성 변경은 수행하지 않음. main은 v0.2 유지, v0.3 개발 브랜치 수동 배포 예정.
- 로그인 링크 복귀/토큰 제거와 만료 링크 실패 표시를 자동 회귀에 추가: 모의 Auth PC·모바일 8개 PASS. 첫 개발 브랜치 Pages 실행 40341275998은 보호 규칙으로 runner 시작 전 거절됨. 사용자에게 main 병합/배포 승인을 받았으며 보호 규칙 변경 없이 main에서 배포 진행.

## 2026-10-26 KST · v0.3 main 배포 확인
- 사용자 승인 후 v0.3을 main에 fast-forward 통합. 배포 앱 SHA 590f4c5912298cd1994e9c39f799c9c3ad4b70c2. GitHub Actions Deploy Pages run 40342093140 성공(기존 보호 규칙 유지).
- 실제 URL https://pchjesus.github.io/us-stock-lab/ 에서 PC 1440×1000·모바일 390×844 HTTP 200, HTML/JS/CSS/캔들 로드, 화면 이동/해시 새로고침, 검색/관심종목 저장, 로컬 가상 주문/보유 복원, 시장정보·학습·연결된 인증 UI 확인. JS 런타임 오류 0, 가로 넘침 없음. 두 레이아웃 스크린샷 시각 확인.
- 실제 배포 사이트에서도 일회용 Auth 테스트 사용자로 Admin generate_link(메일 미발송) → 실제 Supabase 확인 링크 → 사이트 복귀 → URL 토큰 제거 → 로그아웃 PASS. 테스트 사용자/데이터 삭제 후 auth.users 0 확인. 일회용 4180 redirect 제거, production 및 표준 개발 URL 유지.
- 남은 범위: 실제 메일 발송/수신 및 친구 초대는 수신자 미지정으로 미검증. 기본 메일 제공자의 수신자/발송 제한은 custom SMTP 도입 시 별도 해결. 서버 계좌 주문/동기화·자동 RSS 수집·배당/환율손익은 기존 계획대로 후속 단계. 프로젝트/메일 서비스 유료 전환 없음.

## 2026-10-27 · v0.4-A
- 최신 main 0de6e9a에서 codex/server-paper-v0.4 생성. 추가 migration 202610270001/002를 이력 확인 후 기존 프로젝트에 적용(기존 금융 행 0 확인), RLS 보존. 중복 계좌/초기자금 차단·서버 합성 가격·원자적 주문/원장·안전 정수·멱등성/충돌 검사 및 원장 FK 인덱스.
- 로그인 후 서버 계좌/관심종목, 로그아웃 시 기존 로컬 원본 복원. 사용자별 pending ID 복원 및 읽기 재확인, 주문 JWT 사용자 고정. 서버 계좌 초기화/자동 이관 없음.
- 격리 PostgreSQL 17: $100×10+$80×5 평단 $93.33, 부분 원가/실현손익, 전량 원가 0, 거절 입력, 중복/충돌, 원장 불변식, A/B/익명/내부 함수 권한, trigger 강제 실패 전체 롤백 PASS. 별도 DB 세션 병렬 매수/매도 초과 방지와 동일 ID 1회 체결 PASS.
- 기존 PC·모바일/금융 32개 및 인증 8개 PASS. 실제 Supabase 두 임시 계정: 중복 동시 RPC, 계좌 1회 생성, 잘못된 JWT/수량, 직접 잔고 변경 거절, 계정/관심목록 격리 PASS. 실제 Chromium: 네트워크 단절 후 동일 ID 복원·재시도, 체결 후 응답 유실 재조회, 다른 기기 복원/로그아웃 PASS. 테스트 사용자와 cascade 데이터 정리.
- Security Advisor: 의도된 authenticated SECURITY DEFINER 경고 2건(주문/조회 RPC), 소유권/권한/search_path 검토 완료. 기타 중요 경고 없음. 모듈 번들 크기 경고는 UI Medium 단계 최적화 대상으로 남김. 실제 증권 API/유료 서비스 사용 없음.
- main fast-forward 및 Pages run 40348963309 성공. 배포 앱 326d5b06bffd864b4b37dfc1ed6df1b944a79472, 실제 URL https://pchjesus.github.io/us-stock-lab/.
- 배포된 앱에서도 PC 1440×1000·모바일 390×844로 실서버 주문/관심종목, 네트워크 불확실 주문 복원, 체결 후 응답 유실, 다른 기기 복원, 로그아웃 시 기존 로컬 MSFT 거래 복원 및 같은 브라우저 A→B 분리 PASS. 각 실행 후 임시 Auth 사용자/cascade 금융·관심종목 데이터 삭제.
- Medium 인수인계: UI 고도화와 번들 분할, 로컬 이관은 원본 보존 상태에서 사용자 요청/무결성 검증 설계부터 진행. 실제 이메일 전달·친구 초대는 별도 수신자 지정 필요. 새로운 유료 설정/실거래 연결 없음.

## 2026-10-27 · v0.4-B
- 기준 main 94b713d에서 codex/ui-market-v0.4-b. 기존 계좌/RPC/인증/원장 파일 변경 없음, TradingUI는 분석 진입 UI만 추가.
- 시장 분리/압축 지표·추이, 월간 캘린더/접근 가능한 native dialog 상세, 이벤트 알림(읽음/ID/사용자별 로컬 분리), NYSE 시계, 8개 chart period, 종목 메타데이터, 자산·섹터 분석, 7단계 읽기 전용 스포트라이트 및 접이식 sidebar.
- 지정 guided tour 참조 계약과 캐슬 index sidebar-collapsed 패턴 확인. NYSE 공식 2026/27 휴장 표와 조기폐장 주석 확인. 일정 표시 전용이며 서버 주문 차단은 미구현으로 명시.
- 기존 금융/UI 회귀 32개 중 신규 시장 진입 기대값 변경 반영. 새 OHLC/주문 가격 불변·DST/휴장/조기폐장·월 경계 및 1440/768/390 UI 검증. 시장 재진입 때 이전 지표 탭이 남는 실패를 종목 기본 복귀로 수정. 인증 회귀 8개 PASS.
- 최종 전체 40개 PASS(기존 32 + 새 UI/계산/알림 8), 인증 8 PASS. 추가 실제 chart 주기 UI 검증 진행. 실서버 smoke에서 원장/보유 불변 투어와 사용자별 알림 저장 분리 PASS, 임시 계정 모두 정리. 금융 RPC/인증/저장소 파일 및 SQL 변경 없음.
- 알림 archive를 사용자별로 보관하여 일정 창이 지난 뒤에도 조회 가능, 당일 발표 전/후/결과 확인 상태 구분. 관련 시장/UI 18개 및 알림 보관 2개 재검증 PASS. 분봉 생성에서 거래일별 NY 시간대 변환을 한 번만 계산하도록 변경해 OHLC 검증 비용을 줄임(값 불변). 1440/768/390 캘린더 시각 확인.
- 최종 Pages run 40356138013 성공, 배포 앱 d0824375635bbb1f0bc46178a21013d6c99b8f78. 실제 https://pchjesus.github.io/us-stock-lab/ PC·모바일 HTTP 200, JS/CSS/차트·탐색·관심종목·로컬 거래 복원 PASS(런타임 오류 0). 실서버 UI-B smoke도 투어 원장/보유 불변, 계정·알림 분리, 네트워크 불확실 재확인/다른 기기 복원 PASS. 임시 Auth 사용자와 cascade 데이터 삭제.
- 최종 신규 UI 10개/변경 시장 포함 18개 재검증, 알림 창 이후 보관 2개 검증 PASS. 서버 정규장 차단·실제 지수/뉴스 공급·기간 수익/배당·외부 Push·로그인 유도는 명시한 후속 범위. 2026~27 밖/임시 휴장 및 브라우저 시각은 표시 신뢰 한계로 유지.

## 2026-10-27 · v0.4-C
- 최신 main 1e8a2dc 기반 codex/ui-polish-v0.4-c. 금융 엔진/계좌 저장소/서버 RPC/인증/SQL 변경 없이 표시 context와 UI만 확장.
- 헤더 중앙 KST/ET·장 상태, 동일 높이 버튼, sidebar rail 정렬. 단일 시장 hash 메뉴 4개로 중첩 제거. 스포트라이트의 native backdrop/전체 shield dim을 제거하고 target 외곽 cutout만 적용.
- USD/KRW 표시 설정 및 계정별 기기 저장, 합성 환율/원장 USD 안내, 설정 메뉴와 주요 금액 표시 연결. 주문/체결·차트 USD 불변. 기존 profiles 스키마 변경 없이 사용자별 namespace 채택, 서버 preference 동기화는 보류.
- PASS: 빌드/타입, UI·금융 48개, 인증 8개. USD/KRW 양/음수 반올림·범위, 1440/768/390 메뉴/헤더 동일 높이/통화 복원·USD 주문 확인. 실제 target 배경 screenshot 픽셀 비교와 transparent backdrop 검증 PASS. 모바일 설정 시각 확인.
- 실제 Supabase 임시 A/B smoke PASS: 사용자별 KRW 복원/B USD 격리, 원래 USD-only RPC payload/체결 성공, 원장·계좌·로컬 보존 기존 회귀. 임시 사용자/cascade 데이터 정리. 유료 서비스/새 라이브러리 없음.
- 추가: USD 최대 안전 센트 금액도 BigInt 분리 형식화로 1센트 표시 손실 방지, 평균단가는 문자열에서 센트로 표시 변환. 엔진 원본 계산은 변경하지 않음. 1440/768/390 스포트라이트 clip 픽셀 동일 및 transparent backdrop 확인.
- 배포 앱 ac508ebd547ded66b9eaa0970fc666edb1eb838f, Pages run 40361863834 성공. 실제 https://pchjesus.github.io/us-stock-lab/ PC·모바일 HTTP 200, JS/CSS/chart/탐색/로컬 거래 및 서버 UIC A/B preference·USD-only 체결 검증 PASS. 런타임 오류 0, 임시 Auth 사용자/cascade 정리. 스포트라이트 3개 화면 크기 픽셀 비교 PASS. 접힌 rail 중심선 브라우저 실측 검증.

## 2026-10-27 · v0.4-D
- 원격 main 81c3e705 기준 codex/market-hours-v0.4-d. v0.4-C 구조·표시 통화·계좌/금융 계산 보존, 공통 2026~27 검증 일정과 서버/로컬/UI 게이트만 추가.
- 공식 NYSE hours-calendars/trading-information 확인, Nasdaq 현재 2026 휴장/조기폐장 표 대조. Nasdaq 2027 표는 미게시로 NYSE 공통 시장 일정 근거. 조기폐장 3일과 휴장 20일 명시, 2027-12-31 정상장(2028 새해 토요일 대체휴장 없음).
- PASS: TypeScript/Vite build, 금융·시간/기존 PC·모바일 58개, 인증/서버 오류·응답 유실 복구 12개. 가상시각으로 개장/마감 1초 경계·DST 2개년·KST 날짜·휴일/주말·범위 밖·누락·장외 로컬 저장 차단. 표시 통화와 USD 주문 계약·8주기 차트·캘린더/알림/튜토리얼 회귀, 모바일 시각 확인.
- PASS disposable PostgreSQL17: 기존 평단/부분/전량매도·원장/총자산·중복/동시 과매수/과매도·A/B RLS·서버 오류 롤백. 730일 UTC DST 정합, 장외 기존 ID 재조회/충돌, 계좌 잠금 대기 및 원장 기록 중 마감 시 전체 롤백, 누락/미검증·운영 중단 fail-closed. 테스트 시각은 격리 DB에만 교체, 컨테이너 제거.
- 실제 migration 이력/기존 함수 일치 확인 후 202610270003을 원자 적용·기록. 730일/조기폐장3일, 금융 데이터 건수 불변. 운영 clock_timestamp와 기존 SECURITY DEFINER/search_path/grants 유지, private schema/helper 접근 및 anon 주문 실행 불가 확인. 임시 Auth A/B로 실제 장외 동시/직접 RPC 거절·현금/원장 불변·JWT 거절·관심목록/표시통화·브라우저 시계 조작 무효·로그아웃 local 보존 PC/모바일 PASS, 테스트 사용자/cascade 정리.
- Security Advisor: ERROR 0 / WARN 3 / INFO 2. 기존 authenticated SECURITY DEFINER 2개는 소유권·실행권한·빈 search_path·직접쓰기 차단으로 검토. private 운영 테이블 RLS no-policy INFO 2개는 의도된 client 접근 불가. Auth 비밀번호 유출검사 비활성 WARN 1개: 초대 이메일 링크/OTP만 제공, 가입·익명 인증 차단, 비밀번호 계정 0 확인. 유료 설정 변경 없이 잔여 권고로 기록하며 비밀번호 인증 도입 전 재검토 필요.
- 대규모 리팩터링 불필요: 기존 금융 함수/저장 형식 유지, 시계·게이트 계약만 국소 분리. 실제 프로젝트는 검증 당시 장외이므로 장중 실제 서버 체결은 미검증(격리 DB 체결/경계/동시성은 PASS). 실제 증권/결제 API 호출 없음.
- 배포: 앱 00780ac4eb633e91494ad783c1599ff7a951cfd1을 main fast-forward·푸시, Pages run 40423800881 성공(npm ci/build/deploy). 실제 https://pchjesus.github.io/us-stock-lab/ PC·모바일 HTTP200, CSS/JS/차트8주기·탐색/새로고침·관심목록/알림/캘린더/튜토리얼/KRW·장외 주문 제한/분석 PASS, 런타임 오류0. 실제 사이트 Supabase A/B 장외 직접 RPC·시계 조작 무효/복원/로그아웃 로컬 보존 재검증 PASS, 임시 계정/cascade 정리. 후속 커밋은 이 검증 기록만 추가.

## 2026-10-27 · v0.5-A 데이터 공급자 조사·설계 (구현 전)
- 원격 최신 main `154a9f4714c472b85ec7711ca5ccc43e3b10cb9d` 인수인계 SHA와 동일 확인. AGENTS/SPEC/DEVLOG 및 data/marketInfo/accountStore/serverAccount/TradingUI/market-hours migration 관련 파일만 조회.
- Twelve Data/Massive/Alpha Vantage/Finnhub/FRED/KRX/Frankfurter/ECB 공식 자료 및 접근권·가격·지연·갱신 주기를 조사. 특히 무료 API 호출과 제3자 시세 표시 권리를 분리: 미국주식·지수/한국지수 친구 대상 표시 미승인. USD/KRW 일별 Frankfurter 우선 후보.
- 별도 개발 브랜치 `codex/market-data-v0.5-a-design`의 `docs/market-data/V0_5_A_PROVIDER_RESEARCH_AND_DESIGN_20261027.md`에 공급자 표·정규화 계약·보안 계층·영향 범위·단계별 테스트 게이트 문서화.
- 설계/문서만 변경. 소스코드·실제 시세/환율·Supabase DB/Functions·키/과금·main·Pages 변경 없음. 빌드/자동테스트/실제 API 요청/실서버 주문 검증은 수행하지 않았으므로 PASS 아님.

## 2026-10-27 · v0.5-A1/A2 개발 브랜치 1차 구현
- `codex/market-data-v0.5-a-implementation`에서 시장정보 전용 타입/환율 파서·Fetch 어댑터, 서버 읽기전용 `market-fx` Edge Function, 실제 참고환율 별도 카드, opt-in `VITE_ENABLE_MARKET_FX=false` 기본, mock 기반 Playwright 테스트 추가.
- 서버 원장/가격표/RPC/인증/RLS/시장시간 게이트와 금융 테스트는 변경하지 않음. 기존 UI 유지, 외부 시세를 주문 평가액에 혼합하지 않음. 주식·ETF 및 한국 지수의 권리 미승인 실데이터 호출·표시 없음.
- 전용 GitHub Actions 브랜치 검증 워크플로 추가(빌드·기존/신규 UI 금융·인증 테스트). 기록 시점의 CI PASS 상태는 **미확인**; 로컬 전체 소스 checkout이 불가하여 수동 전체 빌드/Playwright 재실행도 **미실행**. 외부 실제 환율 요청·Supabase Edge Function 배포·Pages/main 반영은 테스트 통과 확인까지 보류.

## 2026-10-27 · v0.5-A1/A2 CI 및 Edge Function 배포
- GitHub Actions run 40428677537 / head 814ba98: npm ci, npm run build PASS; npm test **66 PASS**, npm run test:auth **12 PASS**. 총 78개(PC·모바일 프로젝트 포함) 통과.
- Supabase 프로젝트 vveljtqmujdzkzmoncjx에 공개 읽기 전용 `market-fx` Edge Function version 1 ACTIVE 배포. verify_jwt=false, DB/금융 테이블 접근 없음. 함수 HTTP 실호출은 환경 접근 제한으로 **미검증**이며 실제 Frankfurter 응답 성공을 주장하지 않음.
- 앱 기능 플래그 VITE_ENABLE_MARKET_FX=false, GitHub Pages main 변경 없음. 따라서 실제 사이트에는 새 카드/실환율이 아직 배포되지 않음. 미검증 실데이터를 활성화하지 않음.

## 2026-10-27 · 공개사용 가능한 거시경제 데이터 추가
- 미국 재무부 FiscalData의 공개 API 이용 조건(표시·분석 서비스 개발 허용) 조사 후, 별도 `treasury-stats` Edge Function 및 UI 카드/검증 테스트 추가. 일별 연방 총부채와 월간 국채 유형별 평균 조달금리만 사용하며 **실시간 10년물 수익률로 표기하지 않음**.
- 네이버 증권 화면과 비공식 내부 시세 API 재호스팅은 약관/재표시 권리 미승인으로 배제. FRED는 시리즈별 저작권 구분이 필요하여 일괄 재배포 안 함. Frankfurter 일별 혼합 환율은 무료 캐시·재사용 허용 확인.
- 주가·합성 캔들·가격표·USD 센트 원장·장중 게이트 변경 없음. 두 외부 데이터 기능은 검증 전 opt-in OFF, main/Pages 미변경.

## 2026-10-27 · v0.6 수기 모의거래 / 금융 이벤트 엔진 기반
- 사용자 구상 승인: 네이버/토스/TradingView 등 외부가격을 사람이 보고 수기 입력 → 수량 결정 → 앱 내부 가상주문. 외부 DOM scraping 및 위젯 시세를 주문 시스템이 무단 활용하는 기능 없음.
- 해외주식 매매 250만원 공제/22% 추정, 미국 배당 원천징수 15% 기본 가정, ex-date 권리/지급일 개념과 계좌·배당분개 분리 확정. 공식 근거와 예외는 `docs/finance/V0_6_MANUAL_ORDER_TAX_DIVIDEND_DESIGN_20261027.md` 참조.
- 분리된 금융 순수 계산 `src/paperFinance.ts`, 테스트 `tests/paper-finance.spec.ts`, 브랜치 전용 빌드/회귀 Actions를 추가. 기존 서버 RPC, DB, 마이그레이션, 기존 계좌·주문 UI, 배포는 변경하지 않음.
- 배당 지급 자동화·공식 일정 수집·서버 수기 주문·세금 원장 결합은 **미구현**. 배당 자동 지급됐다는 주장 금지.

- 검증: GitHub Actions [40436100277](https://github.com/pchjesus/us-stock-lab/actions/runs/40436100277)에서 `npm ci`, `npm run build`, 일반 UI·금융 `78/78 PASS`, 별도 인증·복구 `12/12 PASS` (총 90회 PC/모바일 테스트). 신규 금융 계산 테스트 포함. 첫 실행의 VITE FX 플래그 누락으로 발생한 기존 시장테스트 2개 실패는 CI 설정 보정 후 재검증 완료.
- 이 개발 브랜치는 main/Pages/Supabase 금융 DB 미반영. 기존 시장 데이터 표시 플래그를 CI에 반영한 것은 검증 환경 변경이며 실서버 주문정책 변경 아님.

## 2026-10-27 · v0.6-A 수기 서버 체크포인트
- 최신 main e9c4ab1 및 기준 개발 브랜치 34c64c8 비교·설계/계약 확인. 기존 paperFinance 계산 기반 위에 별도 manual 계좌·주문·보유·원장과 manual_snapshot/manual_order 초안 추가. 기존 paper_order/paper_snapshot/시장 게이트/시세·UI 변경 없음.
- 운영 DB에 migration 미적용. 일회용 PostgreSQL17에서 수수료 포함 원가 140200센트, 부분매도 잔여원가 93467센트/실현 8212센트, 전량매도 현금10024645센트/누적수수료355센트/실현24645센트 정확값 PASS. 장외·재조회/충돌·잔고/수량/가격·A/B 읽기격리·직접쓰기 차단·중간 실패 전체 롤백·동시 과매수/중복ID/현금원장 일치 PASS. 기존 SQL 금융/RLS/DST730일/잠금 마감 회귀 PASS, 컨테이너 정리.
- 기존 UI 회귀 첫 실행은 기능 플래그 없이 빌드해 FX 표기 2개 실패(76 PASS). 테스트는 수정하지 않고 기존 CI와 같은 FX/통계 활성화 빌드로 재검증. 빌드/타입 PASS. CI에 격리 SQL 실행 추가.
- 이번 체크포인트는 v0.6 전체 완료가 아니다. 미완료와 재개 명령은 SPEC 마지막 절에 기록. 신규 UI/원장 replay·세금/공식 배당/Cron·실서버 보안/통합 검증 전 운영 DB·main·Pages 변경 금지.
- 최종 PASS: FX/통계 활성화 TypeScript/Vite 빌드, 일반 78개 + 인증·복구 12개(총90), 추가 격리 manual SQL 금융/동시성/롤백 검사. 신규 수기 UI와 실서버 적용·자동배당·세금 통합은 미구현/미검증.

## 2026-10-27 · v0.6-B/C
- 최신 기준 개발 브랜치 e3faa39 및 main e9c4ab1 확인. 금융/비교 설계 관련 절과 SPEC 계약 재사용. 기존 합성 금융/RPC/SQL 변경 없음.
- 수기 snapshot 엄격 정수/수수료·원가/현금·실현손익·주문/원장 replay 및 원본 오류 보존/다운로드. 사용자별 pending+고정 JWT·Web Locks·사전 token 검사·같은 ID 네트워크 복구, 저장 실패 미전송. 단계 커밋 c82a65e(client), 725130c(UI) 후 전체 회귀.
- 로그인 별도 계좌 모드·수기 주문/수수료/출처/관측시각·확인/체결·포트폴리오/원장·독립 평가가격/경과/미제공·오래됨/입력 복원. PC 좌우·모바일 단일열. TradingView 공식 위젯 opt-in/외부 링크, 가격 자동 추출 없음. VOO 네이버 링크는 미확인으로 숨기고 이유 표시. 토스 공개 경로 HTTP만 확인, 위젯 실제 라이브 데이터/지역별 외부 최종 화면은 미검증.
- 신규 영향 PASS: client 6개(PC/mobile 프로젝트), manual UI 8개(주문/수수료·평가/복원·중복 클릭·불확실 응답/장외 동일 ID·저장 실패·stale preflight·A/B 전환/로그아웃). 실제 모바일 screenshot 확인 후 새 폼 폭/평가 입력 배치 국소 개선. mock 복구 서버가 장외 상태를 초기화하던 fixture를 수정했으며 검증 약화 없음.
- 격리 PostgreSQL PASS: 기존/수기 금융·RLS·동시 주문·중복/원장·롤백·정규장/730일/DST/마감 대기. 운영 DB 접근/적용·main 병합·Pages 배포 없음. 수수료 서버 정책/독립 기기 revision CAS·실서버 통합 및 배당/세금 후속은 SPEC/기존 설계 문서에 유지.
- 최종 검증 PASS: TypeScript/Vite 활성화 빌드, 전체 일반84개(기존78+신규6), 인증/복구/UI22개(기존12+신규10), 총106개. 영수증 ID/요청 불일치 시 HTTP200이어도 성공 오표시/미확정 기록 삭제 없음·응답 원본 다운로드 테스트 추가. 최종 client 영향6개 재실행 PASS. 독립 기기 CAS/서버 수수료 정책 및 운영 미적용 상태는 잔여 High 검토 대상이며 실서버 수기 체결 PASS로 주장하지 않음.

## 2026-10-27 · v0.6-D
- 기준 5c9ac88 유지. 공식 배당 관리자 서버 allowlist·발행사/운용사 도메인·일정/상태/버전·정정 감사, 과거 filled_at 권리 산정, 계좌별 원자 지급·중복 제약·오류 재시도·private pg_cron 엔진 추가. 공식 공시 실제 seed 없음, SQL fixture는 격리 테스트 전용 가상 공시.
- 배당 현금원장/credit FK 추가, ledger 발생순서로 trade/dividend 재생. gross/15%/net/권리·지급 참조 검증, 과거 주문-only 호환·원본 보존. 수기 UI에 배당 일정/예상·완료/보류·오류/누적·출처·입금 알림 및 관리자 등록·수정·취소·중단/감사 연결. synthetic 금융/시세/계좌 불변, E/F 계약 유지.
- 영향 PASS: 기존 manual client6 + dividend client4, 배당 UI PC/mobile2. 격리SQL: 전날/배당락 당일 매수·매도/부분/전량매도·늦은 등록·DST NY 자정·정확 세금 반올림·0주·중복/병렬 실행·수기 주문 경쟁·오류 주입 전체 롤백/다른 계좌 정상 지급/재시도·관리자/RLS/직접쓰기 차단·정정/취소/중복/공식 출처/버전·중단/감사 검증.
- 실제 pg_cron PASS: disposable PostgreSQL17에서 1초 예약, 앱 미접속 자동 net85센트 지급, 반복 실행 credit1개, 서버 재시작 후 예약 복원/중복 없음. 독립 Cron fixture의 auth.users 누락과 초기 SQL 오류 출력 도구 문제를 수정 후 검증. 운영 DB clock/extension/Cron·migration·main·Pages 변경 없음. 설치 확인용 별도 probe 컨테이너 정리.
- 최종 PASS: 활성화 TypeScript/Vite build, 일반88 + 인증/UI24 = 112개(기존106 유지, 신규6). 배당 fixture로 입금 후 재매수 ledger 순서·tax/net/권리·참조·계좌/날짜·불일치 원본 보존 및 관리자 user_metadata 무시/서버 권한·PC/모바일 UI/알림 복원 검증. 마지막 snapshot 강화 후 전체 재실행 PASS. 격리 SQL 전체·실제 pg_cron 반복/재시작 재검증 PASS, 컨테이너 정리.
- 준비 migration 202610270005 및 Cron 운영 설치 스크립트만 커밋. 운영 등록/배포/실공시 검증은 미실행. 신뢰된 SQL로 관리자 allowlist bootstrap, 발행사/운용사 원문 검증 등록 후에만 실제 운영 정산 대상 생성. 기지급 금액 정정은 review/감사에 보류되며 자동 보정 분개 미지원(명시적 안전 정책). E/F 재개: 본 브랜치에서 기존 세금 설계·결제일 환율 계약 구현, 금융 High 검토·운영 승인 전 설치 SQL 실행 금지.

## 2026-10-27 · v0.6-E
- 기준 branch ac6690d/main e9c4ab1 확인, 기존 금융 설계 세금 절·직접 영향 파일만 조회. 공식 국세청 일반 국외주식20%/250만원/신고5월·일반 대금청산·증빙 비용, SEC T+1·Fed휴일 확인. 지방세/외화 조문 접근 실패 및 FIFO/평균·DTCC 완전 달력 미확정은 설계 E절에 정확히 기록, 법적 확정 주장 없음.
- 독립 원화 FIFO/평균·매수/매도/비용별 고정소수 FX·원가/손익·공제/국세/지방세·외부 손익/공제, 결제일/연말/은행 추가휴일·범위 밖 제한. 외부 손익에 이미 적용한 공제와 잔여 공제를 중복 차감하지 않도록 검산. 원화 매수비용 포함 후 추가 비용 공제 없음, 배당/미실현 제외, 기존 USD/배당 원장 불변.
- 202610270006은 자기신고 세금 문서의 append-only 이력·CAS/멱등/소유권·직접쓰기 차단만 추가, 운영 미적용. TaxPanel 입력/정책/상세·세후 성과 범위·보관/서버저장/이력·전송 유실 같은 ID·원본 보존. 확정 conflict는 원본초안 보존 후 최신버전 재조회. 실제 명세/환율 API 미확보 시 잠정, 기존 합성 환율 자동 대체 없음.
- 단계 커밋 2ce70ea(engine/client), 4f605a4(UI/evidence). 영향 PASS: 세금 계산10+store2, PC/mobile 세금 UI4(정확 ₩2,178 기대값, 정책 버전/원본/새로고침·USD잔고 불변/같은 ID 복구). 초기 UI fixture의 실제 buy filled_at에 맞게 예상 T+1 날짜 수정, 검증 약화 없음.
- 격리SQL PASS: tax 소유권/기록 불변·요청 충돌/정확 date·referenceFX거절/기존 cash/realized/fees 불변·2기기 CAS 및 같은 요청 중복. 기존 financial/RLS/dividend/concurrency 전체 PASS. 실제 격리pg_cron 무접속 net85센트 입금·반복/재시작 credit1개 PASS. 운영 DB/Cron·main/Pages 접근/적용 없음.
- 전체 회귀 중 기존 spotlight 픽셀 비교1회 실패(일반99 PASS). 테스트를 수정/삭제하지 않고 임시 좌표·PNG 진단 후 원본 복원: 1440/768/390 각2프로젝트의 대상크기·배경 픽셀6조건 동일 PASS, 원인 미확정·비재현. 원본 전체 일반 재실행100 PASS. 금융/세금 기능 실패로 분류하지 않으며 F에서 화면 테스트 안정성 확인 대상.
- 최종 문서 형식/정책·달력 버전 검사·손상 임시/미확정 저장 차단·원본 다운로드·외부 공제 중복 방지/세후 범위 검산을 보강. 원화 ₩2,178 검산 fixture의 USD잔고/배당 원장 불변, 송신 유실 같은 ID 복구·불변 정책 버전 PC/mobile PASS. 총 기대조합128(기존112+엔진10+store2+UI4), 마지막 빌드·일반100·인증/UI28 전체 재검증 후 기록 확정.
- 검증 확정 PASS: 최종 TypeScript/Vite build, 원본 일반100개 + 인증/복구/UI28개 = 총128개. 격리 PostgreSQL 전체 금융/RLS/배당/세금 CAS 및 실제 isolated pg_cron 반복·재시작 PASS. 공식 국세청 2026 게시/2025귀속 FAQ의 국내 통산 제한 범위 추가 확인·기록. 세금 원본 손상 형식은 UI 계산·저장 차단하며 미확정/실제 세법 미검증 한계는 유지. 운영 DB migration/Cron·main/Pages 미적용.

## 2026-10-27 · v0.6-F 금융·보안 통합 감사
- 기준 local/원격 branch7c65999, main e9c4ab1 유지. 위험도별 재현·수정·운영 전환/복구는 `docs/finance/V0_6_F_AUDIT_20261027.md`. Critical0, 재현 High4 해결(자기신고 수수료/독립기기 stale확인/JSON 원장 오염/정수 총액·누적 경계), Medium4 해결(정정 권리/중첩 세금 입력/FX UTC/spotlight 경합). Low 외부 페이지 최종 렌더링·권리 확인은 운영 제한 유지.
- additive007: 별도 finance_admins/계좌별 서버 정책 append-only, 신규 주문 policy참조·revision/CAS, 과거ID 조회·충돌 복구, 구형API 신규쓰기 차단. 배당이 revision도 갱신하며 gross/누적배당 상한 거절·원자 rollback. 새 공개 입력 크기/타입/권한 검사와 private execute 접근 회수. 원래 001~006 migration/과거 체결·원장·배당·세금 이력/paper_* 금융 불변.
- 클라이언트는 서버 정책 read-only/이력검증, 확정 CAS실패 입력 보존·재조회, 미확정 동일ID 유지, 지급 정정 권리 재생, 실현손익 중간 BigInt, FX 확인일 UTC 일치. 기존 spotlight 실패를 가상시계+DOM mutation으로 재현 후 scroll/다음frame 전 좌표 공개를 차단. 기존 픽셀/금융 테스트 삭제·약화 없음, 전면 리팩터링 보류.
- PASS: 최종 활성화 TypeScript/Vite build, 일반108 + 인증/UI30 = PC/mobile138개(기준128 유지), 최종 영향 수기UI12/감사8 재검증. SQL runner30개 PASS 검사 묶음 + 실제SQL→shipping client replay3개. 두 독립기기 연결 동일 revision에서1체결/1거절+A별도 동시주문, RLS/직접쓰기/SECURITY DEFINER ACL·빈search_path/NULL UID, 금융/배당/세금/정규장 전체 유지.
- PASS: populated004~006→007 전후 금융 해시 동일, 의도된 migration 실패 후 모든DDL/구형RPC 정의 rollback, clean install. gross1e16/누적 gross1e16 거절 후 잔고/revision/원장 불변, 별도 극단 SQL이력 cash35331003/realized-7649999974668997/net배당7650000000000000 정확 재생. 세금 외부 손익·공제 배분/앱 손익 ±300만원/원화 상한 BigInt 검산.
- 실제 격리 pg_cron3시나리오 PASS: 앱 없이 net85센트 지급/반복1회, 관리자 중단 중 지급 금지, DB 재시작 후 중단 유지·재개하면 미지급85센트 추가1회(최종cash9990170). 모든 일회용 컨테이너/임시 snapshot 정리. 외부링크 HTTP24/24, 민감 번들key 검출0. 외부 최종 화면/실시세 정확성·라이선스, 물리2기기/운영 Auth 및 실제 Supabase Advisor는 미검증.
- 운영 판단 NO-GO: 코드 격리 범위 미해결 High0이나 실제 migration이력/백업·복구/Advisor/초대2계정 기기 smoke/공시 원문/수수료 초기정책·관리자 UUID·Cron 준비 및 별도 사용자 승인이 필요. 새 프론트 비밀키 불필요, 관리키는 trusted operator 환경만. 운영검사 읽기SQL와 적용/중단·복구 체크리스트 준비. 이번 작업은 운영 DB migration/Cron·main/Pages·실제거래 변경 없음.
- 재개/검증 명령은 SPEC F절. 개발 브랜치만 커밋·일반 fast-forward push하며 다음 운영 실행은 정확 SHA를 기준으로 별도 결정한다.

## 2026-10-27 · v0.7-A1 차트 실습실 UI 체크포인트
- 기존 미추적 SMA/Wilder RSI 및 테스트를 보존하고 학습탭에 합성 캔들/선, 단계 선택, SMA 5·20·60과 별도 RSI 30·70 참고선을 연결했다. 기존 상세 차트와 금융 기능은 유지한다.
- 검증 PASS: 활성화 Vite/TypeScript 빌드, 지표 테스트 4회, 일반 PC·모바일 114회, 인증/UI 30회. 새 실습실 테스트는 단계·유형·지표 전환, 기존 학습 콘텐츠 및 모바일 폭을 검증한다.
- 미구현: 거래량, 지지·저항 실습, 종목 상세 차트 이전 및 실제 기업 사례. 운영 DB/Cron·main/Pages 변경 없음.

## 2026-10-27 · v0.7-A1b 단계별 차트 실습
- 초급 봉 선택/OHLC/가상 거래량, 중급 SMA 값·범례 및 지지/저항 가설선, 고급 RSI 선택 값·0~100 축을 연결. 단계 전환은 상위 지표를 숨기고 재진입 시 선택을 복원한다. 차트 이벤트 및 인스턴스는 effect cleanup으로 해제한다.
- 검증 PASS: TypeScript/Vite 빌드, 일반 PC·모바일 116회, 인증/UI 30회, 최종 차트 영향 검사 4회, React StrictMode 개발 서버 검사 4회. 선택 봉 계산값/결측, 가상 거래량, 터치/키보드, 후보선 화면 변화를 확인했다. 대상 테스트에서 데스크톱 터치 API를 잘못 호출한 설정을 수정해 재실행했다.
- 합성 금융/수기 주문·운영 DB/Cron/main/Pages 변경 없음. 종목 상세 차트 이전은 A1c, 실제 기업 데이터는 별도 후속 과제다.

## 2026-10-27 · v0.7-A1c 합성 차트 학습실 통합
- 종목 상세 차트를 학습실로 이동하고 재사용 가능한 외부 시세 링크·종목별 해시 진입을 추가. 기존 8종목/8주기 OHLC·SMA·RSI 및 마지막 봉 표시, 주기 저장/복원, 종목 변경 시 선택 봉과 후보선 초기화. 기존 합성 체결가격/수기 거래·금융 모델 불변.
- 검증 PASS: 활성화 TypeScript/Vite build, 일반 PC·모바일 118회, 인증/UI 30회, 최종 StrictMode PC·모바일 6회, git diff --check. 8종목·8주기 지표값, 선택 봉, 해시 이동/새로고침/뒤로 가기, 계좌 불변, 설정 저장 실패를 검증. 차트 이전에 따라 기존 테스트의 위치를 변경하고 렌더링·새로고침·스크린샷·설정 검사는 유지.
- 첫 병렬 전체 실행에서 개장 1초 전 테스트의 시계가 로딩 중 개장을 지나 실패해 해당 가상시계를 고정; 단독 전체 재실행 PASS. 인증 테스트 한 건은 병렬 부하 중 시간 초과, 별도 전체 재실행 PASS. TradingView·네이버·토스 대표 링크 HTTP 200, 최종 외부 화면/시세 정확성은 별도 미검증.
- 금융 SQL·Cron은 코드 변경 없어 재실행하지 않았고 기존 CI 워크플로 유지. 운영 DB/Cron·main/Pages 미변경. A2 실제 기업 사례/권리 검증과 B 기업정보 고도화는 후속.

## 2026-10-27 · v0.7-B0 외부 시세 중복 생성 정리
- 수기 모드의 숨겨진 ExternalQuotes 인스턴스만 조건부 제거. 합성·수기 모드 각각 DOM 1개 및 기존 외부 링크를 PC/모바일에서 검증. 기존 수기 주문 검토·확정·복구와 CSS 유지.
- PASS: 활성화 빌드, 일반 118회, 인증/UI 30회, git diff --check. 수기 모드에서 종목 정보와 학습실 링크가 CSS로 숨겨지는 문제는 B2 후속으로 유지. 운영 DB/Cron·main/Pages 변경 없음.

## 2026-10-27 · v0.7-B1 기업정보 데이터 계약
- B0 CI [40500830334](https://github.com/pchjesus/us-stock-lab/actions/runs/40500830334)의 completed/success 확인 후 구현 시작. 확인 HEAD f5862cb, 작업 트리 clean. 기존 코드는 재작성하지 않고 독립 데이터/검증 모듈과 테스트만 추가.
- SEC submissions의 공식 name/cik/tickers/sicDescription과 원문 10-K Item1/1A·사업부 정보를 수동 확인. source.checkedAt은 UTC 확인시각, 사용자 날짜는 2026-10-27 KST. 산업명은 SEC SIC 분류이며 현대적 산업 분석 라벨이 아니다. 한국어 사업·위험 요약은 원문 기반 편집 설명이다.
- 공식 원문/제출일: AAPL [2025-10-31](https://www.sec.gov/Archives/edgar/data/320193/000032019325000079/aapl-20250927.htm), MSFT [2026-07-29](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm), NVDA [2026-02-25](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm), AMZN [2026-02-06](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm), GOOGL [2026-02-05](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm). SEC 프로필 URL/CIK와 원문 locator는 companyProfiles에 함께 보관.
- 재무 표의 개별 금액/단위/분기, 배당 일정·금액은 미확인으로 명시적으로 비워 두었다. 재무/배당 데이터는 원문 대조 후 출처·기간·정정 관계를 갖춰 추가해야 한다. 테스트의 100.10/20.03 등은 격리 가상 수치이며 실제 기업 보고값이 아니다.
- B2 준비: 최소 기업 프로필과 검증 API 사용 가능. 전체 실적 화면의 숫자 제공, 가격 의존 비율, ETF 실데이터는 별도 검증 필요. UI/금융/RPC/RLS/SQL/Cron·main/Pages 변경 없음. 전문 계산 재구성이나 추상화 확대는 보류.
- 최종 검증 PASS: `npm run build`, `npm test` 128회(첫 전체), `npm run test` 130회(정정 계산 이력 테스트 포함 최종 전체), `npm run test:auth` 30회, `git diff --check`. 최종 기업정보 전용 테스트는 6사례×PC/mobile 프로젝트=12회. 금융 코드/SQL 변경 없어 로컬 SQL·Cron 재실행은 생략했으며 B0 CI의 SQL·Cron 성공과 구분한다.

## 2026-10-27 · v0.7-B2 기업 상세 UI
- B1 공식 프로필 연결: 5개 기업의 사업·사업부·수익·위험/SEC 출처와 확인일, 미확인 지표·재무건전성·배당의 빈 상태, 연간/단독 분기 그래프. ETF 3종의 기존 정보와 VOO 링크 예외 유지. 수기 CSS 숨김 제거와 모드별 단일 외부 시세·주문 영역 분리, 합성 보유 평단/손익은 기존 평가 함수 사용.
- PASS: TypeScript/Vite 빌드, 일반 PC·모바일 132회, 인증/주문·복구 30회, 테스트 전용 검증 재무 fixture 그래프 PC·모바일 2회, 추가 기업·ETF 2회 및 수기 주문/320px 12회, git diff --check. 1440/768/390/320 폭과 공식 출처/빈 상태·사용자 전환/원장 불변을 확인. 검증 전 첫 회귀의 빌드 중 동시 페이지 reload 오류와 fixture 선택자/배치 오류는 원인 수정 후 재실행 통과.
- 원문 숫자·공식 배당 수집은 B3 후속, 역사적 주가와 ETF 실데이터는 미구현. SQL/RPC/DB·금융 계산 변경 없음, 로컬 SQL/Cron 미실행; 기존 CI 유지. 운영 DB/Cron·main/Pages 미변경.
- 수기 모드의 합성 가격을 보조 문구로 낮춘 뒤 최종 빌드, 일반 132회, 인증/UI 30회, diff 검사를 다시 통과했다.

## 2026-11-01 · v0.7-B3-A 공식 재무자료 (Apple·Microsoft)
- 기준/원격208edd4 및 B2 CI40509039031 completed/success 확인. data-integrity-check 흐름으로 SEC 원문→XBRL 대조→USD 정규화→기존 검증→기간별 UI 선택 경계를 확인했다.
- SEC submissions/Company Facts 4개 JSON 및 최신 10-K/최근 10-Q 10건을 제한적 읽기로 확보. 2026-11-01까지의 제출만 사용, 관련 정정은 조회 범위에서 없었다. visible 연결재무 context와 원문 표 행/scale/unit/date를 Company Facts accession/form/filed/FY/FP/frame과 대조: 보고값80개 PASS, FCF6+Apple차입금1 계산 PASS. 근거 문서·원문 SHA·검증 명령은 docs/company-data/B3_A_OFFICIAL_FINANCIALS_20261101.md.
- Apple45개/Microsoft42개 관측 추가. Apple FY2023~25 및 Microsoft FY2024~26 연간3개년과 직접 공시10-Q 4분기, 최신 재무상태를 표시. FCF는 양수 현금지출 Capex를 한 번 차감. Apple차입금84,344백만 USD는11,007+71,340+1,997의 장부금액, MSFT35,481백만 USD는 보고된 Total debt. 자산=부채+자본도 검산.
- 최신 카드의 회계기간을 선택 연간/단독분기로 맞추고 누락된 분기 현금흐름은 연간으로 대체하지 않는다. FY/Q 및 백만 USD/정확값·출처·계산 입력을 표시. Q4/TTM·EPS 역산, 실제 시세·계좌 가격 연결 없음. B1의 빈 재무자료 검사만 실제2기업의 값 검사로 전환하고 나머지3기업 미검토·기존 계약 검증 유지.
- PASS: 최종 TypeScript/Vite build, npm test 영향28회, npm run test 일반 PC·모바일146회, npm run test:auth30회, dev 재무 fixture2회, git diff --check. Node ESM의 JSON import 속성을 기존 달력과 동일하게 맞춰 검증했다. python3 scripts/verify-company-evidence.py --cache-dir /tmp/us-b3: 원문80/계산7 PASS. 개발용 lxml만 사용, 앱 의존성 추가 없음.
- 미제공: Q4(원문을 별도 검증하지 않아 역산하지 않음), 분기 OCF/Capex/FCF, 배당 전체 날짜·금액, 영업이익률과 주가 의존 비율. Apple FY2026 10-K는 기준일 조회 목록에서 확인되지 않아 FY2025까지 제공. NVIDIA/AMZN/GOOGL 원본 프로필 동일·미검토 유지, ETF 기존 동작 유지.
- SQL/RPC/금융 계산·원장 변경 없어 로컬 SQL/Cron 및 B3-B 전체 통합 감사 미실행. 기존 finance-safe CI 워크플로 보존. 개발 브랜치만 커밋/푸시하며 운영 DB/migration/Cron·main/Pages 미변경.

## 2026-11-01 · v0.7-B3-B1 NVIDIA 공식 재무자료
- 기준/원격3e75bb4, 작업 트리clean 및 B3-A CI41216293039 completed/success 확인 후 진행. NVIDIA SEC 제출 목록/Company Facts와 최신10-K·최근10-Q4건을 확인했다. Q2 후보0001045810-26-000075는 실제2026-08-26 제출/2026-07-26 종료로 일치, 관련 정정은 조회 범위에서 발견되지 않았다. 상세 원문 목록·수치·계산·한계는 docs/company-data/B3_B1_NVIDIA_20261101.md.
- 보고39개+FCF3개 추가. FY2024~26 연간3년, FY2026Q2/Q3·FY2027Q1/Q2의 직접 단독분기, 최신 재무상태. FY26 GAAP매출215,938/OCF102,718/Capex6,042/FCF96,676백만USD, 분할 반영 희석EPS4.90. 현금22,443과증권, 총부채91,288과차입금33,366(Net carrying amount)을 구분했다.
- Revenues와 PaymentsToAcquireProductiveAssets는 NVIDIA에만 허용. Capex에 설비/무형자산 현금 지출이 포함된 원문 정의를 명시하고 인수·시장성증권 매수와 혼합하지 않았다. 원문 분할 문구/표 행·context·단위/scale/FY/FP/frame·문서 해시 대조, BigInt FCF와 독립 Decimal 검산 유지.
- 기존 AAPL/MSFT 전체87관측과원문80개 배열의 기준내용SHA256 동일 검사 PASS. 두 회사 원문 캐시를 다시 실제 검증해 AAPL41보고/4계산, MSFT39보고/3계산, NVDA39보고/3계산, 총119보고/10계산 PASS. 캐시 미사용/기존 CI 결과로 대체하지 않았다. 원문 verifier의 기존 검사를 보존하고 증거 전수일치·NVDA 분할/Capex 문구 검사를 추가.
- 로컬 PASS: 최종 활성화 TypeScript/Vite build, npm test 영향40회, npm run test PC·모바일158회, npm run test:auth30회, dev 실적fixture2회, git diff --check. 기존 3기업 미검토 기대 중 NVDA만 실제 수치 검증으로 전환하고 AMZN/GOOGL 미검토·ETF·외부시세·합성/수기 주문·원장·인증 검증 보존. 신규 finance-safe CI는 푸시 후 실제 결과를 최종 보고에서 기준 CI와 구분한다.
- 미제공: 비연속 분기의 누락 Q4, 분기 OCF/Capex/FCF, 배당 전체 날짜/금액, 영업이익률/주가 의존 지표. B3-B2와5기업 재무 통합 감사 미진행. 금융 SQL/RPC·수수료/배당/세금·운영 DB/migration/Cron·main/Pages 변경 없음. SQL/Cron 로컬 재실행은 하지 않았고 기존 CI 워크플로 유지.

## 2026-11-01 · v0.7-B3-B2 Amazon·Alphabet 공식 재무자료
- 기준/원격cfdade1 및 B3-B1 CI41217883068 completed/success, 시작 작업 트리clean 확인. 기존 체크아웃·브랜치 유지. SEC 제출 이력에서 최신10-K/10-Q 및 관련 정정 여부 확인 후 기준일2026-11-01 이전 원문만 사용했다. 근거·공시10건 목록·정의·미제공 범위는 docs/company-data/B3_B2_AMAZON_ALPHABET_20261101.md.
- Amazon 체크포인트 먼저 완료: 보고40+계산5, FY2023~25/직접10-Q4분기/2026-09-30 재무상태. Build 및 영향50회 PASS, 기존 세 기업129관측/119증거 해시 불변, 원문159보고/15계산 PASS 후 Alphabet 시작. 현금Capex는gross설비취득으로 회사 net FCF와 다름을 표시. 총부채629,789백만USD=자산−자본, 차입금180,332=유동6,827+비유동173,125+단기380(리스 제외). 원금180,887과 장부가액 구분.
- Alphabet 보고41+계산4: 같은 연간3년/직접4분기/최신 재무상태. 연결순이익26,468백만USD와 우선주배당298 차감 보통주귀속26,170 구분. EPS는 공시 연결 열(클래스별과 다름), Q3희석2.12와 if-converted 누적 가산384/전환주식24백만주 원문 기록; 자체 EPS역산 없음. 차입금126,118은 원금−할인/발행비−헤지조정과 대조. CP0은 원문 “no”의fixed-zero와 Company Facts0 확인으로 결측 대체가 아님.
- BigInt 계산에 총부채/단기차입 포함 차입금 공식만 추가. 원문 verifier는 회사별 정확한 concept와 제한된 본문 주석/fixed-zero만 지원하며 기존 검사·원문 해시/단위/기간/focus/frame/accession/form/filed·Company Facts 일치를 유지/강화. 전수200보고/19계산 Decimal 독립 검산 PASS. 기존119보고+10계산 및 전체 원문증거 내용 SHA256 불변 PASS.
- 중간 영향 검사에서 임시 추가한 동일문서 조건이 기존 정정 OCF+기존 Capex 재사용을 거절한2회 실패를 재현했다. 테스트를 바꾸지 않고 새 조건을 신규 재무상태 계산에만 한정해 호환성 복구. 이후 영향60/60 및 최종 회귀 전부 PASS. 기존 빈자료 기대는 AMZN/GOOGL의 실제 값 검증으로 전환했으며 가상 실적 fixture/결측/YTD/ETF 검사는 유지했다.
- 로컬 실제 PASS: 활성화 TypeScript/Vite build; npm test PC·모바일178/178; npm run test:auth30/30; npx playwright test --config playwright.company-dev.config.ts2/2; python3 scripts/verify-company-evidence.py --cache-dir /tmp/us-b3(200보고/19계산); git diff --check(신규 파일 포함). 별도1440/390px Chromium 화면의 두 기업 자료/가로넘침/런타임오류 확인. 기존 bundle 크기 경고는 유지되며 앱 의존성 추가 없음.
- 기존 finance-safe CI 워크플로 유지. 금융 SQL/RPC·원장·수수료/배당/세금·RLS/SQL migration 변경 없어 로컬 DB 재실행은 생략; 푸시 후 신규 CI의 실제 SQL/Cron 결과를 최종 보고에서 과거 기준 CI와 구분한다. 운영 Supabase/Cron·main·Pages 변경 없음. 배당 전체 공시/분기 현금흐름/Q4·TTM/영업이익률·주가 의존 지표 미제공. B3-C5기업 통합 감사/추가 UI 개편은 후속 작업으로 남긴다.

## 2026-11-01 · v0.7-B3-C 통합 감사·안정화
- 기준/원격efe4b02 및 CI41223806332 SUCCESS 확인. 5기업219관측/200증거의 전체 내용 SHA256 고정·불변 확인. 기존 원문 캐시25 HTML+10 SEC JSON을 사용해200보고/19계산을 다시 대조·독립 Decimal 검산했다. 신규 CIK/context·공식/입력 metric·중복 ID·단위/상태 검사와 캐시 사전 검사도 PASS. 없는 캐시 경로는 명시적 미수행 exit2로 실패.
- Medium: SEC verified 보고값의 evidence 누락을 도메인 검증이 허용하던 경로 차단. 기존 비SEC fixture/정정 계약 보존. 계산 검증기 기본 sum 처리 대신 정확한 허용 공식·입력·양수Capex 검사 보강. 실제 데이터 오류/수정은0건, 금융 RPC/원장/RLS/SQL·가격·모의주문 데이터 변경 없음.
- Low: FinancialGraph로 기존 그래프 표시만 분리, 비연속 fiscal 기간에 간격·점선·미제공 라벨(가상 막대 없음), FY/Q 두 줄과0 기준선/음수/0 표시·정확값 title 보강. 긴 기업별 회계 정의는 details, 핵심 EPS/FCF/분할 기준은 상시 표시. 모바일 정확값 줄바꿈 CSS만 보강.
- 실제 PASS: 활성화 npm run build, 영향44/44, 최종 npm test190/190, npm run test:auth38/38, dev fixture2/2, 원문200보고/19계산, 신규 파일 포함 diff 검사. 초기 전체189 PASS/1 FAIL은 외부 재무부 오류+계좌 손상 alert 선택자 충돌; 계좌 알림을 구체적으로 지정하고 전체190개 재실행 PASS. 기존 기능/검증을 삭제하거나 오류 알림을 숨기지 않았다.
- 1440/768/390/320폭에서5기업·3ETF의 합성/인증 mock 수기 화면, 연간·분기/실제 표시값·출처·계산근거·외부시세1개·학습실 링크/가로폭/런타임오류 검사 PASS. 수기 USD직접입력 가격 불변, 신규 주문0/합성 원장 미생성 검사. GOOGL 그래프4폭 캡처 시각 확인. 운영 Auth·물리 기기/외부 사이트 가용성은 미검증.
- 감사 보고: docs/company-data/B3_C_INTEGRATION_AUDIT_20261101.md. 원격main35d37cd는 개발 HEAD의 조상, Pages는 manual dispatch. 최종 CI 성공 조건으로 코드·재무 통합 PASS/main 병합 준비 GO(실행은 안 함). 운영 배포는 v0.6-F004~007/Advisor·백업·allowlist/Cron·두 초대 계정/실기기 smoke·별도 승인 미완료로 NO-GO 유지. main/Pages·운영 DB/Cron 미변경. finance-safe 기존 SQL/Cron은 푸시 후 신규 CI의 실제 결과를 최종 보고에서 구분한다.

## 2026-11-02 · G1-C1 최초 migration 버전 정합화
- Foundation 파일명만 운영 이력의 version/name `20261026135037`/`202610260001_foundation`에 맞춤. SQL 본문 바이트 동일(SHA256 2035aa696c49e4357a1cf321cbdbc8c689dea3806c948387a5430f4772a39572), 버전 중복 없음. 운영 이력의 Foundation 원문 MD5와 길이도 일치. README 경로 갱신.
- 공식 CLI 2.122.0과 네트워크 없는 모사 DB에서 최초·001~003 이력 일치, 004~007만 미적용 표시 확인. 운영 연결 CLI 비교는 NOT VERIFIED; 운영 이력은 읽기 전용 조회. G1-B0의 001~003 카탈로그 비교를 재사용하며 운영 RPC 실동작은 미검증.
- 네트워크 없는 PostgreSQL 격리 금융·RLS·동시성·007 실패 주입 및 재실행 PASS. 인증 mock 회귀 38/38, 활성화 빌드 및 전체 UI 회귀 190/190 PASS. 기본 빌드 전체 회귀는 환율 연동 비활성화로 188 PASS/2 FAIL; CI 활성화 설정으로 재실행했다. 운영 migration·DDL/DML·repair·Cron·Pages 미실행. G1-C2는 중간 수기 RPC 노출 방지와 CLI 스키마 커밋 후 이력 기록 실패 복구 검증 전 NO-GO.

## 2026-11-02 · G1-C2 CLI 실패 리허설, 운영 NO-GO
- 공식 CLI 2.122.0을 네트워크 없는 임시 PostgreSQL 안에서 실행. 모사 `--dry-run --skip-vault`는 004~007만 표시하고 시험 상태 불변. 004·005·007 본문 실패, 반복 실행, 오류 제거 후 재실행 및 완료 후 중복 CLI push를 재현했다. 005/007 실패 시 인증 사용자가 `manual_snapshot()`으로 계좌를 만들 수 있음도 재현.
- 004 본문 commit 후 이력 INSERT 실패를 주입하자 스키마·인증 RPC 권한은 남고 이력은 빠졌으며 일반 CLI 재실행은 중복 객체로 실패했다. paper 및 수기 합성 원장 불변식, 정상 최종 9개 금융 RPC 권한·public 금융 테이블 RLS를 확인했다. 운영 이력 조회는 read-only, 운영 CLI list/dry-run은 NOT VERIFIED.
- 재현 코드 `scripts/rehearse-cli-history.py`, 결과·대안·중단 원칙 `docs/g1-c2-rehearsal.md`. 모든 경로의 중간 노출 차단과 운영 실패 복구는 미해결이며 검증되지 않은 배포 스크립트는 만들지 않았다. 운영 004~007 적용·DDL/DML·repair·사용자 생성·Cron·Pages는 실행하지 않았다.
- 추가 격리 실험: 004~007의 메모리 사본에서 각 최상위 BEGIN/COMMIT을 제거하고 수기 모의 history와 단일 트랜잭션으로 시험했다. 004/006 단계의 다른 세션에서는 수기 RPC·history가 보이지 않고 paper 잔액을 읽을 수 있었다. 004·005·007 이전 및 007 history INSERT 오류에서 스키마와 모의 history가 함께 롤백됐다. 이는 공식 CLI 배포 동등성이나 수기 이력 운영 변경의 승인이 아니다. 절차·제약·NO-GO는 `docs/finance/G1_C2_DEPLOYMENT_GATE.md`에 기록했다.

## 2026-11-02 · G1-C2D 원자적 금융 migration 도구
- 공식 CLI 2.122.0 소스와 격리 실행 결과를 기준으로 원본 SQL 고정 해시와 CLI가 기록한 전체 문장 배열을 검증한다. 도구는 004~007의 첫/끝 transaction 경계만 제외하고 본문과 원본 문장 배열의 version/name/history를 하나의 PostgreSQL 트랜잭션에서 처리한다. 기존 SQL 변경 없음. 별도 승인·정확한 프로젝트 ID·대화형 승인·직접 DB 호스트·TLS verify-full이 없으면 운영 실행하지 않으며 기본은 오프라인 검증이다.
- 네트워크 없는 격리 시험에서 실제 도구 SQL의 004/005/007 직전 실패·최종 history INSERT 실패 전체 롤백, CLI history version/name/statements 일치, 중복 차단, 004/006 다른 세션 비노출, advisory lock, 최종 금융 권한/RLS·원장 및 paper 검사를 수행했다. 실행기는 커밋 전 연결 손실과 커밋 후 응답 손실을 모두 결과 불명으로 반환하며 자동 재시도하지 않는다. EOF만으로 psql 종료 코드가 0일 수 있음을 재현해 커밋 후 서버 응답을 요구했다. history 배타 잠금은 이력 조회도 대기시킨다.
- 운영 연결 CLI·도구 직접 연결/TLS와 서비스 전체 경로는 NOT VERIFIED. 카탈로그 수 검사는 전체 정의 동등성이 아니고 다른 배포자가 이미 시작된 경우 advisory lock만으로 차단하지 못한다. 운영 G1-C3 NO-GO, 실행·복구 주의사항은 `docs/finance/G1_C2_DEPLOYMENT_GATE.md` 참고. 운영 변경·Cron·Pages 미실행.
- 실제 검증: 격리 DB 도구·CLI 실패/연결 단절 리허설 PASS, 오프라인 가드 7/7 PASS, 활성화 빌드 PASS, 기존 앱 전체 PC·모바일 회귀 190/190 PASS. 기존 금융 SQL 전체 회귀는 G1-C1 결과를 재사용했다. GitHub CI의 별도 격리 Cron 등록은 이번 Cron 활성화 금지에 따라 실행하지 않는다.

## 2026-11-02 · v0.8-A1~A3 종목 상세
- 종목 상세를 상단 기업 요약, PC 차트/주문 60:40, 하단 기업정보로 배치하고 1050px 이하 세로 전환. 수기 화면에 중복되던 외부 시세 영역을 단일 차트 패널로 이동했으며 사용자 입력·원장 계약은 변경하지 않았다.
- TradingView 위젯은 클릭 시에만 생성하고 닫기·종목 변경에 정리한다. TradingView/네이버/토스의 기존 8종목별 경로만 사용하며 별도 창·팝업 차단·스크립트 오류 대체 링크를 지원한다. 실제 Chromium AAPL 위젯 렌더링 및 440px 표시 확인. 나머지 종목의 실제 위젯 렌더링과 실제 기기는 미검증. 제공자 링크는 HTTP 200 응답만 확인했고 콘텐츠의 완전성은 보장하지 않는다.
- 기업 요약·사업·위험·핵심 지표·연간/분기·건전성·배당을 차트 아래에서 탐색 가능하게 하고 지표를 카드로 표시했다. 검증된 219관측/200근거/19계산 자료와 ETF 계약은 변경하지 않았다. 격리 회사 테스트 40/40, 차트·레이아웃 18/18, 인증 mock 38/38 통과. 실제 사용자 인증 및 운영 DB는 미검증.
- A4/A5 미완료: Nasdaq Trader Symbol Directory 공식 자료는 2026-11-02 생성본을 확인했으나 Nasdaq 사이트의 복제·재배포 제한에 대한 허가를 확인하지 못했다. SEC ticker/exchange 매핑 10,423행은 공식 후보이나 증권 유형·현재 상장 상태가 완전하지 않아 전체 상장증권이라고 취급하지 않았다. 신규 데이터 등록·종목 거래 허용 확장은 하지 않았다. 운영 DB/Cron/Pages 및 금융 migration 변경 없음.
- 최종 활성화 빌드 PASS, 전체 PC·모바일 회귀 198/198 PASS, 모의 인증·수기 금융 38/38 PASS. 실제 위젯 스크린 확인에서 높이 축소를 발견해 상위 컨테이너 440px로 수정 후 재확인했다. 기본 금융 8종목·SQL/원장·기업 재무 원본은 변경하지 않았다.

## 2026-11-03 · v0.8-A3.1 헤더 지표판
- 기존 MarketSnapshot 지표 6개를 HeaderTools에 전달해 독립 5초 타이머/400ms CSS transform 슬라이드를 추가했다. hover/focus/Modal 중 전환 정지, reduced-motion은 애니메이션 제거. 기존 Modal의 ESC·포커스 복귀·스크롤 관리를 재사용하고 #indices로 연결한다.
- 새 시세 API와 실제 참고환율 중복 요청 없이 표시 전용으로 구현. 합성 예시·자체 생성·기준시각을 표시하고 공식 대기 모드에서 잔여 합성 수치를 숨긴다. 값과 변동률이 없으면 미제공이며 임의 계산하지 않는다. 별도 실제 일별 참고환율은 지표 화면에서 출처와 함께 확인한다.
- 영향 테스트 14/14 PASS: 6개 순환/시계 독립성/전환 방향/정지 및 타이머 정리/팝업과 ESC/포커스·스크롤/대기 상태/reduced-motion. 1440·1200·768·390·320px 무겹침·가로 넘침 검사 및 실제 Chromium 헤더·팝업 캡처 확인. 초기 시계 경계 테스트의 실행 시간 오차는 페이지 시계를 정지시킨 뒤 검사하도록 수정했다.
- A4/A5 미완료 유지. 기존 금융 로직·migration·기업 재무자료는 변경하지 않았고 A1~A3 상세 기능을 보존한다. 운영 Supabase/Auth/Cron·main·Pages 변경 없음.
- 최종 활성화 TypeScript/Vite 빌드 PASS, 전체 PC·모바일 회귀 212/212 PASS, 모의 인증·수기 주문·배당·세금 회귀 38/38 PASS, diff 검사 PASS. 실제 모바일 기기와 운영 사용자 인증은 NOT VERIFIED. GitHub CI의 별도 격리 Cron 등록을 피하기 위해 CI는 실행하지 않는다.

## 2026-11-03 · v0.8-A4-C1 카탈로그 기초
- main 51474c2에서 독립 브랜치 생성. SEC 매핑 스키마 기반 오프라인 정규화·제한 검색, 거래소+심볼 후보 ID, 중복 제거·충돌 보류 및 기존 8종목 참조 계약 추가. 모든 후보 유형 unknown/상장 unverified/거래 불가. 가격·캔들·금융 기능 변경 없음.
- 합성 fixture 12행: 정상 7, 잘못된 형식 2 제외, 충돌 2 보류, 중복 1 제거. 동일 입력·명시적 시각으로 2회 출력 바이트 동일. PC/모바일 단위 4/4, TypeScript/Vite build PASS. 운영 실제 종목 추가 0, 실제 상장 검증 0. 전체 UI/금융 SQL 회귀는 변경 영향 없어 기존 결과 재사용.
- SEC 개발 문서는 User-Agent 연락처 선언 및 전체 10요청/초 이내를 안내한다. 이번 SEC 파일 요청은 실제 연락처가 아닌 예시 User-Agent로 200 응답을 받았으므로 규정 준수 수집으로 인정하지 않고 파일을 폐기했다. Nasdaq 공식 심볼 정의는 갱신시각·테스트 종목/ETF 필드를 설명하나 재배포 권한은 미확인: 원본 복제 없음. C2에서 합법적 수집·라이선스·데이터 신선도/증권 식별자 보강 필요.
- 이 단계는 데이터 계층 fixture 검증이며 완전한 상장종목 카탈로그/전체 검색 UI가 아니다. main/Pages/운영 DB/Auth/Cron 변경 없음. 새 브랜치는 기존 Cron CI push 대상이 아니고 Pages는 수동 실행이다.

## 2026-11-03 · v0.8-UX0 Design Foundation
- 기준 8fdc53d에서 codex/ui-v0.8-ux0 생성. 독립 HTML/React/CSS·전용 dev/build/test 구성으로 홈, 기업 4뷰·5기업 선택, ETF 전용 미제공 상태, 학습 2진입, 문맥 도움말·7단계 안내 미리보기 및 공통 컨트롤 구현. 운영 진입점·가격·금융 데이터/로직 변경 없음.
- TypeScript/운영 Vite 및 독립 UX0 빌드 PASS. 운영 빌드는 기존과 동일 114모듈·파일 해시이며 UX0 미포함. 영향 프로토타입 테스트는 1440/768/390px 3/3 PASS, 화면 24장 생성. 도움말 ESC/포커스·상세 뷰/5기업·기존 학습 링크/reduced-motion/가로 넘침·페이지 예외·Supabase 요청0 검사. 처음에는 IPv6 바인딩으로 연결 실패, 127.0.0.1 명시 후 해결; select 접근성 이름 보강 후 재검증. 캡처는 전환 종료 후 생성.
- 전체 기존 금융/UI 회귀는 영향 없어 기존 결과 재사용. 실제 Windows/모바일 기기·스크린리더·전체 WCAG 감사와 UX1~UX3 실제 통합은 NOT VERIFIED. Toss 자산/외부 실시간 데이터 미사용. 구조 리팩터링 보류: 별도 진입점으로 상태 소유권 변경 근거 없음.
- docs/ui/UX0.md에 기능 이동·자료 가용성/추가 검증·동작/시각 토큰·후속 단계 기록. 디자인 승인 대기이며 main/Pages/운영 DB/Auth/Cron 변경 없음.

## 2026-11-03 · v0.8-UX1-A 공통 UI·도움말
- c35879c에서 codex/ui-v0.8-ux1-a 생성. ui-foundation 범위 색상·컨트롤·포커스·모바일 가독성과 헤더 브랜드/화면 제목 통합. 시계·6지표·알림·계정·기존 사용 방법 유지. 계좌 모드 위치와 화면별 콘텐츠는 변경하지 않음.
- 현재 경로 기반 9개 도움말 주제·사용자 전환·데이터 구분 설명 추가. 기존 Modal을 닫고 실제 Tour 시작, 중첩 방지와 hash/scroll/focus 복원 검증. 도움말/알림/Tour 동안 지표 타이머 일시 정지 추가. 금융 계산·인증·저장 계약 변경 없음.
- 영향36/36, 모의 인증/금융38/38 PASS. 최종 활성화 build PASS, 전체 PC/mobile224/224 PASS(전체 실행1회), diff 검사 PASS. 새 도움말8검증 포함 5해상도 헤더/모달 무겹침·넘침없음·native 수기 disabled·reduced-motion·ESC/포커스·7단계 전체/ESC 복원·계좌 불변/운영RPC0 확인. 대표7캡처와 docs/ui/UX1_A.md 보존.
- 금융 PostgreSQL/SQL 전체 검사는 원본 불변으로 이전 결과 재사용. 운영 인증·실기기·스크린리더·WCAG 전체 감사는 NOT VERIFIED. 기존 Actions 브랜치 필터 확인, 새 브랜치 Cron 트리거 없음·Pages 수동. main/Pages/운영 DB/Auth/Cron 변경 없음. UX1-B 시작 가능; 화면별 버튼·계좌 모드 정리와 UX2/3는 후속. 국소 표시·모달 경계만 변경하고 대규모 리팩터링은 보류.

## 2026-11-03 · v0.8-UX1-B1 핵심 조작 UI
- GitHub 기준 브랜치 최신 HEAD 3e5fad8 일치 확인. 기존 checkout에서 codex/ui-v0.8-ux1-b1 생성. Pages 수동 실행/finance·market 과거 전용 브랜치 push 필터 확인, B1 push 트리거·schedule/Cron 없음. workflow/운영 DB/Auth/Cron·main/Pages 변경 없음.
- 전역 계좌 선택을 포트폴리오·설정으로 이동, 주문 영역의 현재 계좌/소유 범위와 변경 링크 추가. 기존 Workspace 상태·사용자별 manual.mode 키·로그인 소유권·수기 false 게이트/저장 선호·수기 기능 유지. 금융 계산·가격·원장·서버 저장 복원·8종목·기업 재무 원본·SQL/RPC/RLS 변경 없음.
- 학습 native select에 이름·심볼/정렬/크기 적용. 기간·난이도·모양·이동평균·RSI를 라벨 있는 그룹으로 묶고 후보선 입력 정렬. 중립 선택·관심종목/파란 주요 주문/위험 초기화/회색 disabled와 핵심 이동 링크 구분. 키보드·focus-visible·reduced-motion·기존 학습/슬라이더/도움말/알림/Tour 유지.
- 변경 전 build·영향36/36, 변경 후 영향34/34, 모의 인증/수기/배당/세금40/40 PASS. false 게이트1/1 PASS: 복원 로그인·저장 수기 선호 보존·수기/배당/세금 RPC0. 5해상도 전체 화면5/5 PASS. 최종 build PASS, 전체 앱 UI 232/232 PASS (최종 전체 실행 1회; 앞선 실패 원인 수정 후 재실행), diff PASS. PC1440·모바일390 대표6캡처와 docs/ui/UX1_B1.md 보존.
- 첫 전체 회귀는 226 PASS/6 FAIL. 외부 환율/재무부 실패로 생긴 복수 alert에 대한 테스트 선택자, popup 첫 요청을 놓치는 page.route, 라이브 환율 의존의 3원인을 확인했다. 관심종목 alert 범위 지정·popup context mock·고정 시각 환율 fixture로 기존 검증을 보강했으며 기능/테스트 삭제 없음. 실패 파일 재검증20/20 PASS 후 전체 재실행. 최종 미해결 FAIL 0건. 기존 Vite import/chunk 경고 유지.
- 금융 PostgreSQL/SQL은 변경 영향 없어 UX1-A/G1 근거 재사용. 운영 인증·실기기·스크린리더/WCAG 전체는 NOT VERIFIED. B1 개발 검토 Ready (개발 브랜치 결과 검토 및 UX1-B2 진행), UX1-B2 진행 가능(운영 배포 승인 아님). 대규모 리팩터링 보류: 상태 계약 유지와 표시 국소 개선으로 충분하며 반복 결함 근거 없음. 계좌 소유권 변경/같은 경계 반복 회귀 때 재검토.

## 2026-11-03 · v0.8-UX1-B2 자료 카드·버튼·링크
- GitHub B1 HEAD 5a09ddf 일치 확인 후 기존 checkout에서 codex/ui-v0.8-ux1-b2 생성. Pages 수동/finance·market 전용 브랜치 push 필터 확인, B2 CI/Cron 트리거 없음. 개발 브랜치만 커밋·push, main/Pages/운영 DB/Auth/Cron 변경 없음.
- 환율/재무부 카드의 제목·상태·기준일/재조회·수치/단위·조회시각·설명·제공자/출처 정렬. 재조회 중 원래 날짜의 이전 자료 유지와 disabled 사유, 실패 시 기존 수치 제거/오류/재시도, 오래된 환율 미제공 표시 추가. 기존 endpoints/parsers/timeout/cleanup 보존, 카드별 로컬 중복 클릭 잠금만 추가.
- 지표 추이/일정 상세 버튼, 뉴스·SEC·공식 출처 링크의 밑줄/새 탭 안내/44px, 외부 차트 제공자·별도 창·기존 대체 링크 정렬. 금융 계산/원장/가격/8종목/인증/수기 게이트/시장 시계/헤더 슬라이더/도움말/Tour·SQL/RPC/RLS·기업 재무 원본 불변. 기업/ETF 정보 구조와 홈 개편 보류.
- 변경 전 영향8/8, 통합 영향50/50, 신규16/16, 비활성 설정 smoke2/2, 인증/수기/배당/세금40/40, production 수기 게이트1/1 PASS. 최종 build PASS·전체 앱 UI 248/248 PASS(각1회), diff PASS. 5개 폭의 카드/조작 겹침·넘침/JS 오류0, 날짜/단위·요청1회·중복 클릭·지연 역순 응답·로딩/실패/회복·원문/새 탭·키보드/터치·reduced-motion 검사. 최종 fixture 대표8캡처와 docs/ui/UX1_B2.md 보존.
- 초기 개발 StrictMode의 기존 Modal 초점 복귀 실패2건은 모달 불변을 유지하고 production React 및 최종 Vite 산출물에서 분리 검증. 닫힌 details 링크는 보이는 링크의 접근성 이름을 검사하고 입력 원문 새 탭 안내 보강. 최종 production 미해결 FAIL 0건, 개발 StrictMode 기존 제한 잔존. 기존 Vite import/chunk 경고 유지.
- 금융 SQL은 원본 불변으로 B1/G1 근거 재사용. 실제 모바일/스크린리더/WCAG 전체·운영 인증·최신 운영 외부 자료 응답은 NOT VERIFIED. 캡처 수치·시각은 고정 fixture이며 최신값이 아님. 대규모 리팩터링 불필요, 공유 요청/상태 변경이나 반복 결함 시 재검토. UX2 개발 진행 Ready (개발 결과 검토 및 UX2 진행 가능), 운영 배포 승인 아님.

## v0.8-UX2-A 기업·ETF 상세 통합
- 원격 B2 HEAD ae1a5f2·main51474c2·clean 작업 트리 확인 후 기존 checkout에서 codex/ui-v0.8-ux2-a 생성. 기업5개 개요/차트·거래/재무/근거와 ETF3개 전용 개요/차트·거래/상품정보/출처를 실제 앱에 통합. 개요 최근 실적3개·공식 매출 그래프, 연간/직접 단독분기, 전체219관측/200원문/19계산의 값·기간·단위·URL·산식/입력과 원문 필드·정정 이력 접근 보존. ETF 미확인 구성/보수/분배금은 미제공, 허위 그래프/0값 없음.
- StockDetail/EtfDetail 표시 컴포넌트 추가, CompanyDetail 섹션 분리와 기존 함수/그래프 재사용. 실제 접근성 탭·키보드·초점/선택 상태·44px·5해상도 적용. 거래 Workspace 첫 방문 후 유지로 입력/검토 보존, 외부 차트 탭 이탈 cleanup/제공자 유지/자동 재시작 방지. 주문 링크와7단계 Tour는 실제 거래 탭 활성화 후 대상 측정, 종료 시 원래 탭/경로/스크롤/초점 복원.
- 금융/인증/계좌 소유권·서버 복원·원장·합성/체결 가격·수수료/배당/세금·8종목·공식 재무 원본·SQL/RPC/RLS·운영 설정 불변. 시장/환율/재무부·지표 슬라이더/학습/도움말 기능 보존. 기존 테스트는 실제 탭 클릭 경로로 수정하고 삭제/skip 없음.
- 이번 변경 전 영향10/10, 변경 후 영향30/30·28/28·92/92, 신규 상세14/14(통합 검사에 포함), 마지막 시각/키보드/폭 검사6/6, 그래프0/음수/YTD fixture2/2, 인증/수기/배당/세금42/42 PASS. production 수기 false 게이트1/1 PASS: 저장 선호 보존·네 탭 왕복 후 수기/배당/세금 RPC0. 정상화 후 최종 build1회 PASS·실제 산출물 전체 UI1회262/262 PASS, diff PASS. PC1440/모바일390 대표12캡처·docs/ui/UX2_A.md 보존.
- 첫 영향38PASS/6FAIL·첫 인증38PASS/4FAIL은 ETF region 의미와 새로고침 후 주문 탭 진입 경로를 보강해 해결. 최종 production 미해결 FAIL0. 기존 개발 StrictMode Modal 초점 복귀 제한 및 Vite import/chunk 경고는 잔존. 금융 SQL은 불변으로 B2/G1 근거 재사용(이번 미실행), 실제 기기/스크린리더/WCAG 전체·운영Auth·실시간 외부 위젯 가용성 NOT VERIFIED. 캡처는 기존 재무자료/합성 가격·고정 시각이며 새 자료 취득 아님.
- Pages 수동·finance/market 과거 전용 push 필터 확인, UX2-A CI/Cron 대상 아님. 개발 브랜치만 [skip ci] 커밋·push, main/Pages/운영 DB/Auth/Cron 변경 없음. UX2-B 개발 후속 가능: 기존 dev StrictMode 모달 생명주기와 실기기/스크린리더 보완, 운영 배포 승인 아님. 국소 표시/생명주기 개선으로 충분해 대규모 금융 리팩터링은 수행하지 않음.

## v0.8-UX3-A 홈 정보 위계·시장 요약
- 원격 UX2-A HEAD e2ae827·부모ae1a5f2·main51474c2·clean 작업 트리/신규 브랜치 부재를 확인하고 기존 checkout에서 codex/ui-v0.8-ux3-a 생성. Pages 수동·finance/market 과거 전용 push 필터 유지, UX3-A는 CI/Cron 대상 아님. 개발 브랜치만 [skip ci] 커밋·push하며 main/Pages/운영 DB/Auth/Cron 변경 없음.
- 실제 #home에 HomeDashboard를 연결해 계좌 현황→미국3지수→관심종목→학습/시장 자료·중요 일정 순서로 배치. AccountSummary/AccountView·Allocation·로컬/서버·로딩/오류/재조회·수기 Workspace를 그대로 사용하고 총자산/보조 수치와 #portfolio 접근을 정렬. 금융 계산/반올림/가격·상태 소유권·저장/복원·Auth/격리·SQL/RPC/RLS·8종목·수기 false 게이트 불변.
- 기존 시장정보에서3지수의 값/단위·등락·상태·원래 기준시각만 투영. 합성/공식 대기/미제공 구분, 임의 수치/현재 날짜 대체 없음. 전체6지표/추이·실제 참고환율·재무부 카드/재조회는 #indices에 보존. 홈의 참고 API 자동 요청은 제거하고 요약 요청은 추가하지 않음. 헤더 시계/6지표 슬라이더·기업/ETF4탭·차트/학습·알림/도움말·7단계 Tour 소스 불변.
- 기존 사용자별 관심종목 행/가격/등락/해제·#stock 경로와 #market8종목 검색/추가 연결, 빈 안내·학습/일정/뉴스/지표 탐색 카드 추가. ImportantBanner를 하단으로 옮기고 상태/결과/설명/닫기 유지. 5개 폭·44px·키보드/터치·focus-visible·reduced-motion·첫 계좌 Spotlight와7단계 복귀 검증.
- 이번 변경 전 기준선12/12, 변경 후 영향102/102, 신규 홈16/16(영향/전체에 포함), 시장 로딩/오류/재조회·과거/미제공 fixture2/2, 최종 인증/수기/배당/세금48/48 PASS. production 수기 false 게이트1/1 PASS: 홈 서버 합성계좌·저장 수기 선호 보존·수기/배당/세금 RPC0. 정상화 후 최종 build1회 PASS·실제 산출물 전체 앱1회278/278 PASS, diff PASS. production PC1440/모바일390의6캡처와 docs/ui/UX3_A.md 저장. 고정 시각·합성 시장/로컬 거래 fixture임을 명시.
- 첫 영향32PASS/2FAIL은 새 Tour 테스트의 복수 학습 필터 선택자, 개발 fixture2FAIL은 production React hook 동적 import interop 문제였다. 실제 대상/런타임 확인 후 테스트 진입만 수정해 재검증, 기존 기능/테스트 삭제·skip 없음. 최종 production 미해결 FAIL0. 기존 dev StrictMode Modal 초점 제한과 Vite import/chunk 경고 잔존. SQL은 금융 원본 불변으로 B2/G1 근거 재사용(이번 미실행), 실기기/스크린리더/WCAG 전체·운영Auth·실시간 운영 자료 NOT VERIFIED.
- 개발 결과 검토 및 UX3-B 진행 Ready. 학습 랜딩 분리·전체 검색·실제 시세·운영 금융 전환은 후속 범위이며 배포 승인이 아님. 국소 표시 분리로 충분해 대규모 리팩터링 불필요, 공유 상태 변경·동일 경계 반복 결함 시 재검토. UI 커밋 revert로 복구 가능, 데이터 마이그레이션 없음.

## v0.8-UX3-B 학습 랜딩·투자 수업·차트 실습실
- 원격 UX3-A HEAD9b770c2·부모e2ae827·main51474c2·clean 작업 트리·브랜치 부재 확인 후 기존 checkout에서 codex/ui-v0.8-ux3-b 생성. Pages 수동/finance·market 과거 전용 push 필터 유지, UX3-B CI/Cron 대상 아님. 개발 브랜치에만 [skip ci] 커밋·push, main/Pages/운영 DB/Auth/Cron 변경 없음.
- #learn은2개 선택 카드, #learn/lessons는 기존10개 수업/단계·필터·펼침/직접 해보기, #learn/lab은 기본AAPL 실습실로 분리. 기존8개 #learn/{symbol}·홈/사이드바/상세 링크와 lesson ID/DOM 식별자 유지. 기존 lesson 쿼리/필터 URL 구현은 없어 추가 어댑터 없음. 정확한 route/helper를 UI·도움말에서 공유하고 잘못된 경로는 AAPL로 대체하지 않음.
- 10개 수업 ID/stage/title/body/practice 전체 내용 해시 cb7cdd8b24864e45ea8adbdb9d4c59ee5269b9ab99632a75c1efd0de895afa7d 보존. 학습 하위 화면의 단계/펼침은 기존 Learning 메모리에 유지, 새 저장 키 없음. ChartLab·chartIndicators·uiData/data 소스·수식/기간/합성 값 불변. 기존 종목 변경 초기화/선택 유지·기간 저장·chart.remove cleanup 재사용. 실제 크기 observer1/2개가 화면 이탈 후0개임을 확인.
- PC2열/모바일1열 카드·단계/확장 상태·44px/키보드/focus-visible/reduced-motion 적용. 짧은 차트 기간 버튼 최소 너비만 학습 범위에서 보완. ContextHelp는 랜딩/수업=학습, 기본/종목 실습실=차트로 분류. Tour3단계 기존차트 유지·7단계 수업 단계 필터로 변경, 전체7개 대상 위치·종료/건너뛰기/ESC의 경로/초점/스크롤 복원 검사. 공통 Modal/금융·Tour 생명주기 리팩터링 없음.
- 이번 변경 전 기준선10/10·기존 경로 영향56/56·cleanup/너비 보완4/4·최종 학습/계산/조작/도움말/Tour 통합50/50·신규 학습14/14(통합/전체에 포함) PASS. 인증 학습 이동2/2 PASS: 계좌/관심종목·로컬 원본 유지, 추가 금융 RPC0. 최종 인증/수기/배당/세금50/50 PASS. production 수기 false 게이트1/1 PASS: 새 학습 경로 전체·저장 선호 보존·수기/배당/세금 RPC0. 정상화 후 최종 build1회 PASS·실제 산출물 전체 앱1회292/292 PASS·diff PASS. docs/ui/UX3_B.md와 production PC1440/모바일390의6캡처 저장, 합성/시연 상태와 고정 시각 명시.
- 첫 신규10PASS/4FAIL은 짧은 버튼의44px 미달과 내부 canvas observer 개수를 chart 수로 가정한 계측 문제였다. scoped CSS와 autoSize container observer 계측으로 해당 검사/통합/전체 재검증 완료, 기존 기능/검증 삭제·skip 없음. 최종 production 미해결 FAIL0. 기존 dev StrictMode Modal 초점 제한·Vite import/chunk 경고 유지. 금융·Auth·계좌/원장·배당/세금·RPC/RLS/SQL·시장정보·헤더·홈·기업/ETF 소스 불변. DB는 B2/G1 선행 근거 재사용(이번 SQL 미실행), 실기기/스크린리더/WCAG 전체·운영Auth/자료 NOT VERIFIED.
- 개발 결과 검토 및 A4-C2 진행 Ready. 자료 취득/검증·전체 검색·실제 시세·운영 금융 전환은 별도 범위이며 배포 승인이 아님. 정확한 경로/표시 분리로 충분해 대규모 리팩터링 불필요, 공유 상태 변경이나 동일 경계 반복 결함 때 재검토. UI 커밋 revert로 복구 가능, 데이터 마이그레이션 없음.

## v0.8-A4-C2 공식 종목 카탈로그 수집 기반
- 원격 UX3-B HEAD0ce25f1·부모9b770c2·main51474c2·기존 checkout과 앞선 미커밋 inspect/test2파일을 확인해 보존하고 codex/catalog-a4-c2-official-ingest 작업을 이어갔다. Pages 수동/finance·market 과거 전용 push 필터 유지. 개발 브랜치만 [skip ci] 커밋·push, main/Pages/운영 DB/Auth/Cron 변경 없음.
- Node24 `npm run catalog:collect`: 실제 담당자/조직·이메일을 SEC_USER_AGENT로 요구, 누락/명백한 예시/예약 도메인은 요청 전 거부, 값은 로그/파일에 기록하지 않음. 고정 SEC HTTPS URL·리다이렉트 전체 거부·15초 timeout·20MiB/JSON/UTF-8/schema/길이·입력과 유효 후보 각1,000개 최소 기준. 2초 간격·일반5xx 최대3회·403/429/Retry-After 5xx 즉시 중단. 수집 잠금과 요청 시각 기록, 자동 스케줄 없음. 이 제한은 단일 로컬 루트 기준이며 전체 공인 IP의 요청량 관리는 별도 책임.
- 기존 normalizeSec/fixture의 정규화 후 전체 행 동등 중복·동일 ID 충돌 전체 보류·CIK 복수 클래스·거래소/심볼 구두점 유지. 잘못된 CIK/이름/심볼/거래소·행 형태의 제외 및 중복/충돌 사유·0기반 행 번호를 선택적으로 기록. 원본 기준일 null과 실제 수신 UTC 구분, 모든 후보 unknown/unverified/tradeEligible=false, 기존8개 종목과 자동 결합 없음.
- Git 제외 work/catalog-snapshots에 원본/정규화/manifest를 별도 디렉터리로 저장하고 manifest를 마지막 commit marker로 작성. 기존 스냅샷 덮어쓰기 없음. SHA-256·원본 크기/출처/시각·입력/정규화/제외/중복/보류·상태 보존; Node 로더는 원본/결과 해시 및 재정규화 바이트를 검증. 해시는 출처 진위/재배포 권한의 서명이 아님. 크래시 잔여 lock은 활성 수집이 없음을 확인한 후 수동 정리.
- Nasdaq 공식 정의의 장중 주기 갱신·상장시장/ETF·Test Issue·파일 생성시각 검토. NasdaqTrader 저작권 조건의 사전 서면 동의 제한과 별도 파일 권한 미확인으로 원본 데이터/어댑터를 수집·공개하지 않음. 실제 SEC 식별 정보가 제공되지 않아 실수집 NOT VERIFIED, 공식 건수/해시 없음. 가상 fixture만489바이트·입력12/정규화7/제외2/보류2/중복1; 원본 SHA b631e9429fe9bedf76478550513e435d92809fd996ad8b0fa257590c076abac8.
- 초기 A4-C1/inspect 기준선6/6, 최신 수집/정규화 영향20/20 PASS: 고정 URL·신원/예약 도메인·403/429/503 Retry-After·5xx 상한/간격·redirect·timeout/중단/크기/schema·동시 잠금·손상/위조·이전 스냅샷 보존. 인증/수기/배당/세금50/50, production 수기 false 게이트1/1 PASS(수기/배당/세금 RPC0). 전체 앱308/308 PASS. 마지막 수집기 임계값 보강 후 최신 영향20/20, 최종 TypeScript/Vite 빌드 PASS; 별도 출력의 앱4파일 SHA가 전체 회귀 산출물과 모두 일치. 초기 보강 단계에서도 예비 빌드/전체 회귀를 수행했으며, 포트4173 중복으로 서버가 시작되지 않은 영향 검사1회는4178에서 재실행했다. diff PASS.
- 금융/시세/8종목·Auth/격리·RPC/RLS/SQL·홈/학습·상세·운영 설정 불변. PostgreSQL/SQL은 변경 없어 선행 B2/G1 근거 재사용(이번 미실행), 실제 SEC·운영 Auth·실기기/스크린리더 NOT VERIFIED. 기존 Vite import/chunk 경고 유지. fixture 기반 A5 개발은 가능하나 실제 공개 데이터 검색은 SEC 실수집·권리/신원/상장 상태 검증 전 미준비; 운영 배포 승인이 아님. 국소 수집/무결성 계층으로 충분해 대규모 금융 리팩터링은 하지 않음.


## 2026-11-04 · v0.8-A5-A 개인 로컬 카탈로그 후보 탐색
- 기준 원격 e1adab478f6ad1506bce16dfd591949bc9b8c0f8·부모0ce25f1·main51474c2·clean checkout/브랜치 부재 확인 후 codex/catalog-a5-a-readonly-discovery 생성. Pages 수동/finance·market 과거 push 필터 유지, 이 브랜치 CI/Cron 대상 아님. 개발 브랜치에만 [skip ci] 커밋·push하며 main/Pages/운영 DB/Auth/Cron 변경 없음.
- 기존 #market8종목 검색/관심/합성 가격/상세/주문을 그대로 두고 별도 후보 모드 추가. Node catalog:export가 기존 loadSecSnapshot을 재검증해 work/ 안 새 파일만 생성. 원본/기존 출력 불변, 결정론적 payload SHA-256·검증 상태/건수/출처/수집시각 포함. 실제 SEC 인증·상장/재배포 권한 증명과 구분.
- 브라우저32MiB/50,000후보·메타데이터/해시·건수·재정규화/전체 필드·중복 ID 검사. tradeEligible=true/검증 승격/출처 주입 거부. 정확 심볼→부분 심볼→이름 검색·50개 페이지, 거래소/복수 클래스 독립. 읽기 전용 상세는 숫자 CIK의 SEC 링크·UTC/KST·unknown/unverified·거래 불가 안내만 표시. 기존 심볼 충돌도 가격/금융 상세/주문/관심 편입 없음.
- 메모리에서만 사용, 업로드/자동 저장/SEC 요청/자동 재수집 없음. 앱 내 화면 이동은 유지하되 새로고침/사용자 변경/로그아웃/해제 시 자료 제거, 늦은 import 응답 무시. 금융/8종목/합성 가격·캔들/계좌·원장/관심/Auth/SQL/RPC/RLS/004~007/수기 false 소스 불변. 신규 API/정기 작업 없음.
- 변경 전6/6, 최종 신규 영향10/10, 인증·수기·배당·세금52/52, production 수기 false1/1 PASS. 후보 탐색 금융 RPC/업로드/SEC 요청0, 기존 paper_snapshot 외 신규 RPC 없음. 정상화 후 최종 build1회 PASS·전체 production UI1회318/318 PASS·diff PASS. 앱 소스 변경 없이 누락 필드/검증 승격/버전·기준일 변조 assertion 추가2/2도 PASS. 1만 후보 시나리오 PC2.6초/mobile2.5초, 최대50행·5개 폭/44px/키보드/터치/focus-visible/reduced-motion/가로 넘침·JS 오류0 확인.
- 첫 영향2FAIL은 같은 AAPL 첫 행 CIK 가정을 실제 후보 선택으로 교정. 동시 Vite 개발서버 중 신규 인증2FAIL은 단독 동일2건 및 전체52건으로 정상 확인(당시 환경 원인 미확정). 기존 테스트 삭제/skip 없음. Vite import/chunk 경고 잔존. PostgreSQL 신규 미실행·운영 Auth/실기기/스크린리더·실제 SEC 수집 NOT VERIFIED. 기존 DB 선행 근거는 A4-C2 참조.
- 실제 SEC 자료가 아닌 가상 fixture12→7 후보로 export CLI/import·검색·상세를 확인하고 production 캡처4장을 docs/catalog/a5-a-captures에 저장. 화면에 fixture 명시, 원본/큰 자료/내보내기 파일은 Git 제외 work/에만 유지. 계약·무결성 해시·테스트·제한은 docs/catalog/A5_A.md.
- A5-B/별도 승인된 v0.9 개발 진행 가능. 실제 전체 카탈로그 공개 통합은 SEC 수집/권리/최신성/식별자 검증이 선행돼야 하며, 개발 완료는 운영 배포나 신규 거래 허용 승인이 아니다. 금융 소유권 변경/대규모 리팩터링 없이 국소 표시·import 경계 추가로 완료. 개발 커밋 revert로 복구 가능, 데이터 마이그레이션 없음.


## 2026-11-04 · v0.8 최종 통합 검증·배포 준비
- 사용자 승인으로 개발 d8b8ba1·main51474c2 원격/부모/clean checkout·10커밋151파일 차이를 확인했다. 기존 finance/가격/원장/Auth/SQL/RPC/RLS·workflow 원본 불변. Supabase 읽기 전용 migration 조회는foundation/001~003만 존재,004~007 없음. 운영 쓰기/설정/정기작업은 실행하지 않는다.
- 패키지/lock0.8.0 및 사이드바 후보 표기만 정리하고 README를 현재 홈/학습/기업·ETF/로컬 카탈로그 구조와 금융 게이트에 맞췄다. 새 기능·의존성 업그레이드·리팩터링 없음.
- Pages 동일 공개 설정/수기false build PASS. 이번 신규 전체UI318/318·인증/금융fixture52/52·release6/6·시장/재무fixture4/4·UX0레퍼런스3/3, 총383건PASS. 과거PASS/반복 실행 합산 없음. financial/DB소스 불변으로 PostgreSQL 무거운 신규검증은NOT VERIFIED. 실제SEC·운영Auth/메일·실기기/스크린리더도미검증.
- tracked/dist비밀 패턴0·개인원본/스냅샷포함0·연락처 모양22건 모두fixture/보안거부입력으로검토. TLS검증을 끄지 않고 관리환경CA준비와브라우저를동일실행환경에서사용해기존Pages200확인. Vite경고는기존대로남음. 상세근거/rollback41562090798·SHA51474c2는docs/release/V0_8_FINAL.md.
- 이 준비 커밋 시점에는 main 병합/이번 Pages 배포는 아직 미실행이며, 원격 재확인→PR/main→Pages main ref 수동 실행→실제 사이트/자산 확인 후 결과와 인수인계를 갱신한다.

- 실제 실행 결과: 준비59e1367을 PR#3으로 정상 merge, 앱 main4a1e9f7c74254ea58b6fb61d6f90f1277f4791fa 확인(개발대비파일0/behind0). Deploy Pages workflow396830197/run41807180809를 main ref로 수동실행해 npm ci/build/Deploy 모두success. 사이트200·HTML/JS2/CSS1 SHA-256 전부로컬산출물일치. 실제5폭81체크PASS·7단계Tour·수기disabled·가로넘침/JS오류/금융·Auth쓰기요청0. 실제메일/운영로그인·공식참고API실응답은미검증. 이번성과는로컬383건과구분한다.
- 배포후문서/실제캡처4장/인수인계만후속커밋으로정리한다. 앱/금융/배포설정추가수정없음. 문서후속main과Pages앱기준SHA를구분하고원격diff로앱동일성을확인한다. docs/handoff/US_STOCK_LAB_V08_TO_V09.md에실제배포·미검증·금융NO-GO·v0.9기준/붙여넣기프롬프트기록. 중대한운영문제는발견되지않았으며기존번들경고/개발모달제한·실기기/스크린리더·운영Auth·SEC·신규PostgreSQL검증은남아있다.

### UX4-F1a financial tab

Replaced eight equal cards and repeated health rows with four key metrics and three statement comparisons. Kept exact evidence, source URLs and existing test IDs. Added keyboard-scrollable comparison tables and graph, plus 1440/390px visual captures. Existing evidence tests follow the new disclosure path without removing formula or source assertions. Validation and remaining limits are recorded in docs/ui/UX4_F1A_FINANCIAL.md.

### UX4-F1b evidence navigation

Added offline source/fact filters and exact observation navigation from financials. Evidence data and existing account state remain unchanged; see docs/ui/UX4_F1B_EVIDENCE.md.

### UX4-F1c evidence keyboard access

Restored native Tab navigation for evidence summaries and verified Enter, Space, focus-visible and financial-to-evidence focus. Final 326 app, 52 Auth fixture, 6 release and 3 UX0 tests passed; details in docs/ui/UX4_F1B_EVIDENCE.md.

### UX4-F2 sector discovery checkpoint

Separated the market's supported-instrument list from home watchlist rows; added sector, search and watch filters with external quote links sharing the existing mapping. SEC candidate discovery and financial calculations are untouched. See docs/ui/UX4_F2_SECTOR_DISCOVERY.md.

### UX4-F3a financial amount presentation

Added exact-decimal Korean dollar formatting for company financial displays while retaining original audit evidence and recorded the unimplemented peer comparison requirements. See docs/ui/UX4_F3A_NUMBER_DISPLAY.md.

### UX5-A1 beginner learning foundation

Added an ordered six-stage learning guide and separate stock/ETF educational units with local quiz feedback. Preserved the original lessons and chart routes; content sources and follow-up audit are in docs/learning/UX5_A1_CURRICULUM.md.

### UX4-F3b offline peer foundation

Added isolated NVDA/AMD SEC observations, amendment context and fail-closed exact-period comparison. No peer UI or trading instruments were added. Source evidence and restrictions are in docs/ui/UX4_F3B_PEER_DATA.md.

### UX4-F3c peer reference UI

Added an NVDA-only peer modal using the existing verified data and Modal. Different fiscal periods remain separate reference cards with no relative chart; eligible chart behavior is tested with synthetic fixtures. See docs/ui/UX4_F3C_PEER_UI.md.

### UX4-F4 display currency selector

Added shared currency controls and synthetic prices to the supported market list, using the existing display conversion and account-scoped preference. The FX rate remains a synthetic reference; see docs/ui/UX4_F4_CURRENCY_TOGGLE.md.
