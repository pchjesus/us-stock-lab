# US Stock Lab 계약

## UX3-R0 대규모 UI 개편 계획 (2026-12-02 당시 기록)
- **추가 확정 요구**: R1~R6에 독립 UI용 가상 데이터 시연 모드를 포함한다. 고정 시드 S0~S7(빈/보유/다량/현금/손실/백테스팅/시장/오류), 읽기 전용 개발 Preview·명시적 데모 라벨·시나리오 선택기, 실제 계좌·원장·localStorage/IndexedDB·Supabase·학습 진도 비변경, PC/모바일·해제/재진입 QA 필수. 상세: [UX3 마스터플랜](docs/design/UX3_GLOBAL_REDESIGN_MASTERPLAN_20261202.md#4a-ux3-데모-데이터--화면-시연-모드--신규-확정-요구). 아직 데모 UI/fixture 구현 전.
- 백테스팅 기능 확장은 동결하고 기본 전략 구성·실행·결과 중심의 단일 입구로 UX 정리, 심화 A/B·AN2 지표는 선택형 공개. 홈/시장/포트폴리오/분석실/학습의 고유 역할 및 필요한 그래프 유지. 재사용 디자인 토큰, 모바일/접근성, CSS 범위, 사용자 승인+CI+Codex+실물 화면 확인 게이트를 [UX3 마스터플랜](docs/design/UX3_GLOBAL_REDESIGN_MASTERPLAN_20261202.md)에 기록. 실데이터/원장/금융 로직 변경 금지.

## BT2-B/C + AN2 릴리스 후보
- 기존 BT1 유지, 심화 작업실 A/B·현금·비용·리밸런싱·합성 벤치마크·현재 합성 포트폴리오 복사·임시 저장/내보내기. validated raw fixture 분할(단주 차단) 및 배당락 수취권/지급일 현금·재투자만 별도 엔진 지원. TWR/XIRR/MDD/Sharpe/Sortino/Beta/Alpha 등 합성 성과 분석, 실제 공급자·세금·상폐 정산 미지원. docs/backtest/BT2_AN2_RELEASE_20261202.md 참고.

## BT2-A 범용 계산 엔진 (개발 브랜치)
- 독립 합성/오프라인 fixture 입력, ID 기반 종목 선택·현금 비중·일시불/월납입·월/분기/연간 리밸런싱·고정 수수료/슬리피지, 정수 주·센트 계산·일별 가치/TWR/MDD. 실제 공급자·기업행위 발생 fixture·조정가 체결 차단. 기존 BT1 UI/계좌/원장과 분리. docs/backtest/BT2_A_ENGINE_20261202.md 참고.

## D1-D 종목 후보 탐색 (개발 브랜치)
- 검증되지 않은 개인 로컬 후보의 거래소 필터·전체 둘러보기·안정적인 정렬/페이지를 지원한다. 후보/기존 8종목 거래 권한 및 합성 가격 불변. 실제 시총은 미제공; 별도 fixture-only 시총 계약은 동일 기준일·USD·주식 클래스·출처·결측 처리만 검증하며 UI와 분리한다. docs/market-data/D1_D_CATALOG_EXPLORER_20261202.md 참고.

## D1-B2/C 오프라인 입력·요청 관리 (개발 브랜치)
- 명시적 fixture 기업행위 coverage, raw/조정가격 분리 및 다종목 동기 세션 입력 검증. 실제 수량·배당·수익률 계산은 미구현. fixture loader에만 TTL/LRU·single-flight·예산 선예약·제한 재시도를 제공한다. 실제 API/서버/분산 예산/권리 철회/기존 계좌 및 UI 연결 없음. docs/market-data/D1_B2_C_OFFLINE_PIPELINE_20261202.md 참고.

## D1-B1 역사 가격 커버리지 (개발 브랜치)
- 오프라인 fixture만 허용하는 명시적 ET 민간일 달력·상장 기간·동일 종목/원천/조정 기준에 따른 날짜별 가격 검증을 추가한다. 휴장·미상장·누락·미마감·격리 구분, 결측 보간/수익률 건너뛰기 금지. complete는 가격 커버리지에 한정하며 기업행위·총수익률·거래 실행 가능성을 보장하지 않는다. 실제 공급자 미선정. docs/market-data/D1_B_HISTORY_CONTRACT_20261202.md 참고.

## D1-A 오프라인 EOD 기반 (개발 브랜치)
- 기존 v0.9 A1/A2 체크포인트의 독립 검증 코어·가상 어댑터·프로세스 내부 예산을 최신 main에 계승한다. 가상 fixture는 offline_fixture 범위만 허용하며 모든 실제 공급자 조회·표시·저장은 차단한다. 종목 식별·정규장 달력·가격 조정 기준·직전 거래일·UTC 시간과 출처를 검증한다. 기존 주문·평가·계좌·합성 가격·UI에는 연결하지 않는다. 실제 사용 권한, 다중 프로세스 예산, 캐시·재시도, 장기간 시계열 계약은 후속 범위다. 상세: docs/market-data/D1_A_FOUNDATION_20261201.md.

## UX5-C 브라우저 학습 진도·오답 복습
- 10개 수업에서 사용자가 명시적으로 완료를 표시/취소하고 현재 퀴즈 선택 답을 브라우저에 보관한다. 진도/정답률/오답 복습/이어서 학습을 학습 선택 화면에서 제공하며 guest와 로그인 사용자의 로컬 기록을 분리한다. 서버 업로드·기기 동기화·실습 자동 판정은 없다. 금융 저장·계좌·원장에는 영향이 없다. docs/learning/UX5_C_PROGRESS.md 참고.

## UX5-B 학습·실습 연계
- 원본 10개 수업과 퀴즈·학습 경로를 유지하며 각 단원에 읽기 전용 실습 미션을 연결한다. 실습 화면에는 30분 제한의 세션 한정 복귀 안내를 표시하고, 미션별 정확한 수업 경로로 돌아갈 수 있다. 자동 완료 판정·학습 진도 저장은 하지 않는다. 원장·계정·저장 데이터에 영향을 주지 않는다. 상세: docs/learning/UX5_B_GUIDED_PRACTICE.md.

## BT1 Lite 합성 백테스트
- 기존 합성 종가 이력으로 두 포트폴리오의 일시불·월 적립, 현금·평가액·TWR·MDD를 비교한다. 납입일 이후 다음 데이터 날짜에 일말 종가 매수하며 정수 주·현금 잔여를 사용한다. 실제 계좌에 쓰지 않고 배당·비용·실제 시세를 추정하지 않는다. 세부 계약은 docs/backtest/BT1_LITE.md.
- 동일한 날짜의 A·B 성과는 시작 지수 100의 공통 세로축에서 비교한다. 날짜가 다르면 오해 방지를 위해 공통 수익률 비교를 제한한다. 현금만 있는 계좌의 비중 복사는 종목 선택 안내를 제공한다.

## PA·GUIDE 통합 안내
- 체험실의 현재 화면 제목과 도움말은 합성 데이터와 체험 상태의 분리를 명시한다. 기존 계좌·인증 및 체험 상태의 저장 경계는 유지한다.

## GUIDE-A1 합성 데이터 체험실
- 도움말과 기존 7단계 튜토리얼에서 독립된 세 단계 체험 화면에 진입한다. 예시 주문은 순수 계산만 사용하고 PA1·PA2 분석도 체험 전용 데이터로 실행한다. 실제 계좌, 원장 및 사용자 CSV를 변경하거나 저장하지 않는다.

## PA1·PA2 통합 RC
- 현재 합성 계좌의 기간 성과 미제공 안내와 별도 사용자 CSV 성과 분석을 구분하며 서로 합산하지 않는다.

## PA2 과거 수익·위험 분석
- 별도 사용자 CSV의 평가액·일말 외부 현금흐름으로 TWR/XIRR/CAGR·MDD와 조건 충족 시 연환산 위험·벤치마크 지표를 계산한다. 계좌와 합치거나 서버에 저장하지 않는다. 통화·출처 혼합을 거부하고 일부 자료가 없거나 정의되지 않는 지표는 사유와 함께 미제공한다. 세부 계약은 docs/portfolio/PA2_PERFORMANCE.md.

## PA1 포트폴리오 분석실
- 기존 로컬·서버 합성 가상계좌를 읽기 전용으로 분석한다. 총자산 대비 종목·현금·주식/ETF·표시 업종 비중을 제공하고 ETF 내부 구성은 미확인으로 둔다. 종목 HHI는 현금 제외 보유 종목 비중의 제곱합이며 상위 종목 비중은 현금 포함 총자산 기준이다.
- 현재 보유 종목과 현금의 가상 비중은 0~100%, 합계 100%일 때 화면 메모리에서만 비교한다. 계정 또는 분석 값 변경 시 실험을 초기화하고 주문·원장에 반영하지 않는다. 기간 수익률·변동성·최대 낙폭은 검증 가능한 이력이 없어 미제공한다.

## UX5-A2-P3 평균단가·분산·뉴스 학습
- 열 수업 원본과 해시를 유지하면서 수량 가중 평균·가상 손실, 자산 배분의 한계, 뉴스와 공식 근거 확인을 안내한다. 학습 사례는 합성이며 주문이나 포트폴리오 계산을 변경하지 않는다.

## UX5-A2-P2 시장·거시 학습
- 원본 수업은 보존하며 미국 시장의 호가·거래, 금리 전달 경로, 물가·고용 통계를 가상 예시와 공식 출처로 설명한다. 합성 가격·일정은 실제 자료가 아니며 지정가와 시간외 거래는 제공하지 않는다.

## UX5-A2-P1 학습 확장
- 환율·배당 수업은 원본 lesson 데이터와 해시를 유지하며 별도 상세 설명, 가상 계산 사례, 표·일정 및 선택별 해설을 제공한다. 환율 토글은 합성 표시이고 공개 참고환율과 별개다. 기본 합성 계좌의 배당 지급과 실제 환전·환율손익은 제공하지 않으며 Pages의 수기 기능은 비활성이다.
- v0.8 UI 공개 후보: `VITE_ENABLE_MANUAL_TRADING`은 기본 false이며 Pages도 false로 빌드한다. true일 때만 로그인한 사용자의 수기 화면 선택·복원을 허용한다. 비활성 상태에서는 기존 수기 모드 선호를 삭제하지 않고 수기 Workspace/RPC를 호출하지 않는다. 기존 paper 계좌는 유지한다. 이 표시 게이트는 서버 권한 검증을 대체하지 않으며 금융 migration·운영 활성화는 별도 승인 사항이다.
- 화면: 홈/시장/상세/포트폴리오/학습/설정. 모바일 하단 탐색, 데스크톱 사이드 탐색.
- 합성 지수·환율은 2026-10-23 생성 기준 고정 예시. 주식/ETF 일봉은 2026-06~09 구간의 결정론적 합성 OHLC. 가격/등락은 차트 마지막 두 캔들에서 파생.
- 입력: 이름/심볼 대소문자 무시 검색. 관심종목은 localStorage `us-stock-lab.watchlist.v1`, 알려진 심볼 배열만 복원하고 중복 제거. 손상 시 빈 목록, 쓰기 실패 시 기존 상태와 경고 유지. 타 탭 변경 시 재로드.
- 브라우저→정적 파일, 브라우저→localStorage 구조. 서버·시세·브로커·결제 API 없음. 비밀정보/로그인 없음. v0.2 가상 거래기록은 브라우저에만 저장.
- 향후 경계는 data.ts의 VirtualAccount, OrderRequest, Position, FxRate, CorporateAction 타입. 주문 ID 중복 방지, 금액 최소단위 문자열/수량 decimal 문자열을 서버에서 검증하고 원자적 트랜잭션으로 처리할 예정. data.ts 타입은 미래 서버 계약 예시이며, 현재 실행 모델은 trading.ts의 Account/Trade.
- 향후 Supabase Auth 사용자 ID로 계좌 소유권 검증 및 RLS, 서버 주문 검증 필요. v0.2는 평단/실현·평가손익을 로컬에서 구현. 환손익, 배당/분할, 기술지표는 미구현.
- 학습 탭은 독립 UI. 향후 선택형 튜토리얼을 화면/단계 ID 기반으로 추가 가능. 현재 자동 튜토리얼 없음.
- 저장소와 데모 배포는 공개 접근 가능하다. 저장소 공개 여부와 앱의 Supabase 인증·RLS는 별개다.

## v0.2 로컬 가상매매
- `trading.ts`: 저장/React/시세 의존성 없는 순수 계산. `accountStore.ts`: 합성 가격 검증·주문 잠금·저장/복원. `TradingUI.tsx`: 주문 검토/확정·분석·포트폴리오. 기존 탐색/차트/관심종목 유지.
- 자금 10,000,000센트($100,000), 양수 안전 정수 주수. 모든 체결 가격/총원가는 센트 정수, 곱셈·원가 배분 중간 계산은 BigInt. 부동소수점은 수익률과 화면 형식화에만 사용.
- 가중평균은 총원가/수량으로 보존하고 표시 시 센트 반올림. 부분매도 원가는 총원가×매도수량/보유수량을 센트 half-up 반올림, 잔여 원가는 보유분으로 이월. 전량매도 원가 0. 현금+평가액-최초자금=실현+미실현손익.
- `us-stock-lab.account.v1` 한 JSON에 버전·계좌 세대 ID·체결 내역 저장. 내역을 재생해 계좌와 현금원장 재구성: 중복 ID, 알 수 없는 종목, 잘못된 금액·수량, 잔고 부족과 초과매도 기록은 복원 거절. 원본은 유지하고 확인 후 초기화만 허용.
- 매 주문 저장 직전 최신 원본과 확인 당시 원본 비교. Web Locks로 협력하는 탭의 주문/초기화 직렬화. 오래된 확인과 중복 ID 거절. 저장 성공 후에만 UI 반영. localStorage 단일 키 쓰기는 서버 트랜잭션·보안·외부 수정 방지를 제공하지 않음. 사용자 직접 변조된 유효 기록의 진위는 보장하지 않음.
- 주문은 저장소 경계에서 현재 등록된 8개 합성 종목 가격을 취득하며 UI가 가격을 지정하지 못함. 거래 일시는 로컬 실행 시각, 가격 시점은 기존 합성 차트 마지막 날.
- 초기화는 ‘초기화’ 입력과 확정 필요. 계좌 세대 변경으로 이전 확인의 주문 거절. 관심종목 키는 유지. 쓰기/읽기 실패는 명시적 오류, 성공 오표시 없음.
- 분석은 현재 보유분과 입력 가격/수량을 `averageBuy`로 합산. 잔고 제약 없는 분석이며 거래를 저장하지 않음. 수수료·세금·배당·환전 비용 0, 배당 처리/환율손익 미구현.
- 후속 서버 이전 시 decimal/최소단위 정수 계약, Auth 사용자 소유권·RLS, 주문 멱등키·서버 가격 검증·원자적 주문/원장 갱신 필요. 실매매 API 영구 금지.

## v0.3 인증·정보 기반
- v0.2 계산/저장 형식 그대로 보존. main 통합 SHA b5332a73cdfb45850d07e3167d5cfa52ecb0cb5a. v0.3는 개발 브랜치 검증 후 사용자 승인으로 main에 통합·Pages 배포.
- 인증: Supabase SDK, 초대 사용자 이메일 로그인 링크·선택적 OTP·로그아웃. URL/공개 키 없거나 잘못되면 미연결 표시. 서버 키 빌드 거절 및 브라우저 초기화 거절. 인증 상태·로딩·실패와 로컬 데모 계좌 상태 분리. 15초 요청 timeout. 세션은 SDK 저장소에 유지. 관리 토큰은 브라우저에 절대 사용하지 않음.
- SQL: profiles, paper_accounts, paper_positions, paper_orders, paper_cash_ledger, watchlist_items, market_events, market_news, learning_articles. 사용자 정보/관심종목은 자기 행만, 계좌/보유/주문/원장은 자기 계좌만 읽기, 금융 테이블 client 쓰기 권한과 정책 없음. 공개 정보는 published 행만 읽기, client 게시 불가. 주문 멱등키, account/order 복합 FK와 단일 초기자금 원장 제약. Auth 신규 가입 차단 원격 설정 완료. 기본 메일 제공자 제약과 실제 수신 여부는 별도 확인 필요.
- 서버 계좌 생성/원자 주문 RPC, 로컬→서버 계좌 이관·관심종목 동기화는 후속 단계. 현재 로그인은 로컬 데이터 소유권을 바꾸지 않음. 후속 이관은 사용자 확인·서버 재검증 후 별도 계좌로 가져오고 로컬 원본 보존 예정.
- marketInfo.ts의 타입/MarketInfoService와 demo/pendingOfficial 어댑터. 지표마다 UTC 기준시점·출처상태·등락 구분. 캘린더 UTC 저장/KST 표시, 발표시간 경과만으로 발표완료를 가정하지 않음. 결과가 있어야 완료. 중요 배너는 KST 전날/당일/다음날 상태와 결과/해설 구분; 이후 이벤트가 없으면 빈 상태.
- 8개 가상 이벤트는 실제 공식 일정/발표 결과가 아님. source URL은 기관 일정 참고 링크. 뉴스 예시 기사/가짜 발행시각 없음. NewsItem은 제목/출처/UTC 발행시각/URL/짧은 요약. 공식 수집은 서버 RSS 파싱·라이선스 확인·캐싱·수정발표 검증 후 어댑터 교체 필요. BLS/Fed RSS 및 BEA/FRED/KRX 출처 목록만 준비, 자동 수집은 미연동.
- 학습은 고정 lesson ID+단계+한 개념+실습 안내로 10개 구성. 향후 튜토리얼 ID 연결 가능. 배당/환율손익은 타입 경계·안내만 제공, 실행/계산 기능 미구현.

## v0.4-A 서버 가상매매
- 인증 전 로컬 원본/키 보존, 인증 후 사용자 전용 서버 계좌·관심종목. 사용자 전환 시 계좌/주문 UI 소유자 키 변경으로 이전 데이터 숨김. 계좌는 focus/15초 조회, 타 기기는 로그인/새로고침으로 복원. 자동 로컬 이관 금지: 향후 사용자 요청+원장 재검증+별도 승인 단계로 구현.
- paper_snapshot/paper_order RPC만 authenticated에 실행 허용. auth.uid 소유권 강제, 서버 가격표 8개 합성 종목, 계좌당 행 잠금, 사용자당 계좌 1개/초기자금 1회, account/request 고유키. 원가 배분은 numeric half-up 센트 반올림, 전량 매도 시 보유 행 삭제. 현금/보유/주문/원장 동일 트랜잭션. 정수/최대 수량/JS 안전 금액 범위 검증.
- 주문은 사용자 JWT를 요청에 고정. 불확실한 네트워크 결과는 사용자별 pending ID를 보존하고 동일 키로 재조회/재제출. 가격/소유자를 브라우저가 전달하지 않음. 직접 금융/가격 쓰기 차단. 서버 계좌 초기화는 제공하지 않음(거래 내역 보존).
- Security Advisor의 authenticated SECURITY DEFINER 경고 2건은 제한 RPC에 대한 의도된 경고. 안전한 빈 search_path, 완전 수식 테이블, 내부 helper 실행 회수, auth.uid 검사 및 RLS/직접쓰기 차단 테스트로 검토. 그 외 중요 lint 없음. 현금원장 FK 복합 인덱스 추가.
- 무료 기존 프로젝트와 인증 정책 유지. 후속 데이터 계약(환율·배당·분할·시세 기간·알림/튜토리얼)은 유지, 이번 버전 계산은 USD·비용 0.

## v0.4-B UI·시장정보
- 금융 서버/인증/원장 로직과 RPC는 변경하지 않음. 시장 기본 종목/지표 분리, 합성 지표 시계열(종료값 정합)과 기간 선택. 종목 상세 검증 가능한 발행사/거래소·상품 메타데이터, 미연동 배당/뉴스는 추정 없음.
- 월간 42칸 KST 캘린더, 인접 월/오늘/선택 날짜, 날짜 목록→이벤트 modal. native dialog 포커스·ESC·스크롤 잠금/복원. 알림은 배너와 같은 event ID+단계 키로 중복 방지, 읽음은 local/사용자 ID별 브라우저 저장(기기간 읽음 동기화는 후속). 가격/배당/Web Push는 생성하지 않음.
- NYSE 공식 hours-calendars 2026~2027 표/조기폐장 주석을 확인한 미국장 표시. NY→KST Intl DST 자동 적용, 브라우저 시계 변화 감지, 범위 밖·예외 휴장 불확실성 표시. 서버 거래 차단과 무관.
- 1/5/15/30분·1시간은 최근 5개 합성 거래일의 별도 minute 경로를 생성하여 일봉 OHLC와 정확히 일치. 주/월은 일봉 OHLC 집계. 주기는 브라우저 저장, 주문 가격/서버 가격표 불변.
- 자산/현금·주식/ETF·섹터 구성, ETF 별도 범주, 비중 표시 largest remainder로 합계 100.00%, 실현/미실현 및 종목 손익. 현재 보유분 교육용 집중도/미보유 영역 안내만 제공.
- 실제 UI 스포트라이트 7단계 투어: 화면 전환만 허용, shield/native modal로 쓰기 입력 차단, missing target fallback, 종료 시 hash/scroll/focus 복원. 사이드바 icon rail·저장/복원, 모바일 하단 탐색 유지.
- 후속 계약 보존: 서버 기준 정규장 외 주문 차단(High), 실제 시세/지수/환율 공급자, 배당락/수령/달력/원장·분할, 오늘/기간별/종목별 수익과 스냅샷, 환율손익 분해, 실제 산업구성, 적립식/매수후보유/리밸런싱 백테스트, 가격 알림/외부 Push, 신규 계정 개설 안내. 비로그인 주문 로그인 유도는 최종 안정화까지 보류. 분봉 이외 장기 실제 과거 데이터·배당 기록을 만들어내지 않음.

## v0.4-C 표시 설정·UI 정리
- 단일 시장 상위 분류: #market 종목, #indices 지표, #calendar 경제 캘린더, #news 뉴스. 새로고침 시 hash 상태 복원, 기본 종목 진입. 기존 중첩 종목/지표 버튼 래퍼 제거.
- 헤더 중앙 장 상태·현재 KST/ET 시각·운영/카운트다운, 동일 44px 우측 알림/계정/사용 방법. 좁은 폭에서는 2행 이상 압축 배치. 접힌 sidebar 80px rail의 햄버거/브랜드/48px nav 중심선 정렬, 모바일 기존 탐색 유지.
- 스포트라이트는 transparent native dialog backdrop + transparent 입력 차단 shield + target 외곽 shadow cutout. 대상 배경은 원래 밝기 유지, 대상 부재 시 전체 dim fallback. 기존 포커스/ESC/scroll 복원·7단계·읽기 전용 유지.
- CurrencyProvider는 표시 전용. 원본 거래/원장/수량/평단/손익 계산은 USD 센트 유지, KRW는 앱 합성 USD/KRW 1360 기준 원 단위 half-up BigInt 환산. 환율손익/실환율 기능이 아님. 홈/포트폴리오/시세/분석·원장 표시 전환, 주문 확인/입력과 차트 축은 USD 명시 유지. 지수 pt와 환율 비율은 통화 환산 대상이 아님.
- 통화 설정은 us-stock.preferences.v1.{local|userId}로 이 기기에 저장. 사용자 전환 시 namespace 즉시 분리, 인증 확인 중 저장 차단. profiles에 preference 컬럼이 없어 서버 동기화는 이번 무-migration 범위에서 보류. localStorage 저장 실패 시 이전 표시 유지/오류 안내. 설정에서 통화/기존 sidebar 상태/튜토리얼 진입 제공.
- High 후속: 서버 정규장 외 주문 차단은 여전히 미구현. 기존 합성/예외 휴장/브라우저 시계 한계·실제 데이터/Push·로그인 유도 보류 계약 유지.

## v0.4-D 정규장 주문 게이트
- 공통 계약 `market-calendar.json`: NYSE 공식 2026~27 표와 Nasdaq 현재 게시 2026 표 대조(2027은 NYSE 근거). America/New_York 09:30 이상~16:00 미만. 2026-11-27/12-24, 2027-11-26만 13:00 조기폐장. 휴일·주말·범위 밖·누락/미검증 일정은 신규 체결 차단. 프리/애프터·예약 주문 없음.
- `202610270003_market_hours`: 기존 RPC·금융 데이터 보존. 비노출 `paper_private`에 730일 일정/운영 중단 singleton과 권한 상승 없는 내부 판정 함수. client schema usage/table/function 권한 없음, RLS no-policy는 의도된 owner-only 차단. 공개 API는 기존 paper_order/paper_snapshot만 사용.
- paper_order는 기존 계좌 잠금·소유권·센트/numeric 계산 유지. 기존 ID의 재조회/내용 충돌은 장외에도 먼저 처리. 신규 주문은 잠금 후 서버 clock_timestamp 검사, 원장/응답 구성 후 최종 마감 검사로 지연 발생 시 전체 롤백. 클라이언트 시각/타임존/가격/소유자 입력 없음. snapshot은 장외 조회·계좌 초기화 허용, market 상태를 부가 반환.
- 운영자가 신뢰된 SQL Editor에서만 `update paper_private.market_control set enabled=false,reason='임시 휴장 확인 중' where id=true;`로 신규 체결 중단. 공식 상태 확인 후 enabled=true로 복구. 진행 중 주문의 shared row lock 해제 뒤 중단 적용, 이후 신규 체결 차단. 예외 휴장 자동 수집은 없으므로 운영자 확인 필요. 누락 일자 복구/연장도 검토된 migration으로만 수행. 프론트 롤백 시에도 서버 게이트는 유지.
- 로컬은 동일 계약으로 Web Lock 획득 후·저장 직전 검증. 기존 기록 복원/초기화는 시간 제한 없음. 브라우저 시각 조작 가능성을 명시하며 서버 보안과 동일시하지 않음. 테스트 시각 주입은 disposable DB 함수 교체/Playwright에서만 수행, 운영 코드에 우회 매개변수·버튼·GUC 없음.
- UI: 중앙 KST/ET·헤더 유지. 로컬은 브라우저 기준, 로그인 계좌는 snapshot의 서버 상태+monotonic 경과로 조기 차단(30초 경과/조회 실패 제한, 기존 15초 poll/focus 갱신). 최종 체결은 항상 서버 재검증. 장외 신규 검토 제한·기존 불확실 ID 재확인 허용. 분석·조회·차트·관심종목 및 USD/KRW 표시 전용 계약 유지.
- 검증: `python3 scripts/build-market-migration.py --check`, `python3 scripts/test-server.py`(Docker disposable PostgreSQL17), npm test/test:auth. 운영 DB 시각 변경 금지. 실제 smoke는 당시 장외 차단/격리만 검증하고 장중 체결·경계/장애/동시성은 격리 DB에서 결정론적으로 검증한다.

## v0.5-A 공급자 설계 (미구현)
- 승인된 설계: `docs/market-data/V0_5_A_PROVIDER_RESEARCH_AND_DESIGN_20261027.md`. 서비스 내 주식·ETF·지수의 외부 표시 권한 확인 전 실제 데이터 활성화 금지.
- 실제 시장정보·환율은 서버 관리형 별도 데이터 계층으로 구현하고 출처/관측/수집 시각/실시간성/권리/지연·오류를 표시. 합성값을 실제로 오표시하지 않으며 라이선스 미검증 시 fail-closed.
- v0.5-A에서는 기존 paper_prices, paper_order, paper_snapshot, USD 센트 금융 원장, 계좌 소유권/RLS/멱등성/시장시간 게이트 및 합성 계좌 손익을 변경하지 않음. USD/KRW 일별 기준율은 표시용이며 실시간 환전율/환차익이 아님.
- 본 항목은 설계만 반영. 운영 DB migration·공급자 인증키·Edge Function·실제 시세/환율 연동 및 코드 테스트는 미실행.

## v0.5-A 구현 브랜치 (운영 미반영)
- `src/marketData.ts`: 데이터 provenance/freshness 타입, Frankfurter 일별 USD/KRW 기준환율 유효성 검사와 서버 읽기 전용 클라이언트. 실제 주문가격 전달 불가.
- `supabase/functions/market-fx/index.ts`: 외부 Frankfurter v2 blended USD/KRW를 서버에서 조회, 10일 이상 오래된/잘못된 응답 거부, 인스턴스 내 6시간 성공 캐시, 타임아웃·503 오류. DB/계좌/민감키 호출 없음. 실제 배포는 별도 검증 필요.
- `MarketPanels.tsx`: 기존 합성 지표·가상 주문·USD 센트 원장 보존하면서 실제 참고환율을 별도 카드로 표시. `VITE_ENABLE_MARKET_FX=true`이고 서버 함수가 배포된 경우에만 읽기 수행. 미설정·오류·오래된 환율은 실값 표시하지 않음.
- FX 카드의 실제 값은 **읽기 전용**이다. KRW 표시 환율 1360원은 v0.4-C 합성 그대로 유지. '실제 원화 평가' 및 체결가 전환은 v0.5-B 이후 별도 금융 High 검증 필요.
- 공급자의 무료 실험 가능성과 제3자 가격/차트 재표시 권리는 별개이며, 권리 미승인 미국주식·한국지수 가격을 실제 시세로 공개하지 않는다.

## v0.6 직접 입력 모의거래·거래비용·세금·배당 — 설계 및 순수 계산 기반 (구현중)
- 확정 설계: `docs/finance/V0_6_MANUAL_ORDER_TAX_DIVIDEND_DESIGN_20261027.md`.
- `src/paperFinance.ts` 에 USD 센트 수수료(요율 basis points, 최소수수료), USD/KRW 고정소수점 환산, KRW 연간 순실현 양도차익 기본공제 250만원+국세 20%/지방세 2% 단순 **예상치**, 미국 주식 일반 배당의 ex-date 보유권리 및 기본 15% 원천세·지급일 예정액 **계산만 구현**.
- 이 모듈은 기존 `trading.ts`, `paper_order`, `paper_prices`, `paper_snapshot`, RLS, 원장, 장 게이트와 연결되지 않는다. 지금은 수기 주문·수수료 공제·배당금 입금 **동작하지 않음**. 자동 배당에는 확정 공시/서버 Cron/원자적 멱등 분개가 필수.
- v0.4/v0.5 기존 계좌는 비용 0·합성 체결가·합성 평가 상태 그대로 보존. 수기모드는 **계좌 분리** 후 검증되어야만 실제 사용 가능.

## v0.6-A 수기 주문 서버 체크포인트 — 운영 미적용
- `202610270004_manual_trading.sql`은 격리 DB에서만 검증한 초안. 별도 manual_accounts/orders/positions/ledger, 사용자당 초기자금 1회. 기존 paper_* RPC/자산/저장 형식은 변경하지 않는다.
- manual_order(request UUID, JSON)의 필수 8필드: symbol, side, quantity, priceCents, rateBps, minCents, source, observedAt(offset 포함). 사용자 소유자 지정 불가, 양수 정수·상한·출처·관측시각·잔고/보유 검증. 수수료 규칙은 요청과 함께 동결 기록, 매수 원가 포함/매도 실현손익 차감. 서버 수신·체결시각 별도 기록. manual_snapshot은 조회와 계좌 초기화 제공.
- 계좌 행 잠금, 요청별 멱등/내용 충돌, 기존 서버 시장시간 helper 사용·쓰기 전/후 마감 검사, 원자적 현금/포지션/주문/원장. 금융 직접 쓰기 금지·자기 행 SELECT RLS. 외부 시세/합성 평가값을 이 계좌에 공급하지 않는다.
- **전체 v0.6 미완료**: 서버 응답 재생 검증/프론트 어댑터·불확실 주문 복구·설정/주문 UI·외부 링크/평가가격·수수료/세금 화면·공식 세법 재검증·배당 공시 관리자/권리/Cron/멱등 지급/정정 감사/알림·신규 전체 통합 및 High 보안 검토가 남았다. 이 단계에서는 신규 기능을 화면에 정상 기능처럼 표시하지 않는다. 운영 migration 적용·main 병합·Pages 배포 없음.
- 재개: 이 브랜치에서 `VITE_ENABLE_MARKET_FX=true VITE_ENABLE_TREASURY_STATS=true npm run build`, `npm test`, `npm run test:auth`, `python3 scripts/test-server.py`. 다음은 수기 원장 replay 검증/서버 클라이언트와 모드 분리 UI(B/C), 이어 공식 배당 입력/정정 및 서버 예약 지급(D), 세금/환율 증빙(E), 최종 통합/금융 High 검증(F). 운영 반영은 사용자 확인 후 별도 수행.

## v0.6-B/C 수기 클라이언트·UI (운영 미적용)
- manualAccount.ts는 JSON 정수·행 소유 계좌 ID·주문/원장 중복·순서 검증 후 현금/보유원가/평단의 기초값·실현손익/수수료/초기자금·거래 원장을 재생 검증한다. 불일치 원본은 ManualDataError.raw로 보존, UI에서 명시적 내려받기 가능. 서버/과거 기록 자동 수정 없음.
- 사용자별 pending ID+전체 요청을 전송 전에 저장. Web Locks로 협력 탭 직렬화, 신규 전송 전 snapshot token 비교. 응답 유실 후 동일 ID 재조회/재제출만 허용. unknown/충돌/검증실패는 pending 보존, 명확한 P0001 거절만 해제. 저장 실패 시 미전송. JWT를 요청 사용자에 고정, 컴포넌트 사용자 키/해제 가드로 이전 응답 노출 차단.
- 로그인한 사용자만 별도 수기 모드를 선택. home/detail/portfolio 계좌 영역을 분리하고 합성 원장/주문 함수는 변경하지 않음. 수기 가격/정수 주수/매수·매도/출처/offset 관측시각/자기신고 수수료(bp·최소 USD), 미리보기/검토/확정/취소/복구 제공. 장외에는 신규 주문 제한, 기존 ID 복구와 조회 허용. 서버 미적용 시 명시적 조회 실패·주문 차단.
- 모드·입력·평가가격은 manual 전용 사용자별 브라우저 키, 로그아웃/다른 사용자에 노출하지 않음. 평가가격은 별도 출처·관측시각 및 경과/24시간 오래됨 표시, 미제공 시 해당 평가/총액 미제공. 합성 시세/실환율 자동 대입 없음. 표시 통화와 무관하게 이 계좌 금액은 명시적 USD. 평가가격·draft의 기기 간 동기화는 후속.
- PC는 외부 시세/수기 주문 좌우, 모바일 단일 열. TradingView 공식 Advanced Chart script는 명시적 열기 후 로드, 사용자 가격 입력과 독립·지연/실패 안내 및 제공자 링크. 네이버 NASDAQ .O/SCHD.K는 종목 제목 확인, VOO 경로 미확인으로 연결하지 않음. 토스 8개 ISIN 공개 경로 HTTP200 확인(앱/지역/인증에 따른 최종 화면은 별도). 외부 DOM/내부 API/위젯 가격 추출 없음. 실시간 위젯 시세 정확성·권리 및 모든 외부 페이지 최종 렌더링 검증은 완료로 주장하지 않음.
- 수수료 정책 High 검토안은 기존 설계 문서 마지막 절: 계좌별 append-only 정책/version·서버 계산/정책 충돌·과거 수수료 보존. 현재 RPC는 자기신고 정책이며 조작 방지·친구간 공정 순위를 보장하지 않음. 독립 기기 stale review 원자 차단은 서버 revision/CAS 추가 필요. 이번 단계 SQL/RPC 변경/운영 migration/main/Pages 없음.
- 후속 D(배당): 공식 공시·관리자 검증/정정/권리 스냅샷/Cron·멱등 원자 지급·감사/알림. 후속 E(세금): 공식 근거 재검증/결제일 환율/연도·원화 취득원가·손익통산·공제/세후 분석. 기존 전체 v0.6 계약 보존, B/C UI는 배당/세금 완료로 표시하지 않음.

## v0.6-D 확정 배당·권리·예약 지급 (격리 검증 / 운영 미적용)
- `202610270005_manual_dividends.sql`: 별도 dividend_events/entitlements/credits/delivery_status와 private 관리자 allowlist·운영 중단·감사 테이블. `paper_*` 금융 원장/주문은 변경하지 않는다. 공식 공시는 실데이터 seed 없이 관리자 원문 검증으로만 등록한다. 8종목 발행사/운용사 HTTPS 도메인 제한, 지원 정규 거래일 ex-date 확인, 일자/단위/확인시각 및 버전 검사. 일반 regular_cash+표준 15% 검증만 자동 확정 가능, 특별/주식/due-bill/비표준 과세는 review.
- 관리자 권한은 서버 private.dividend_admins의 auth.uid allowlist. 브라우저/user_metadata 판단 없음. 공개 관리 RPC는 서버 권한 재검사·빈 search_path·일반 사용자의 직접 쓰기 차단. draft/confirmed/review/cancelled, 미지급 수정은 새 버전/감사, 지급 완료 이벤트 수정은 경제 필드 유지+review+요청 원문 감사. 보정 입금은 자동 생성하지 않는다. 일반 사용자는 확정 공시 및 자기 지급 참조 공시만 조회.
- 권리는 filled_at의 America/New_York 날짜가 ex-date보다 앞선 전체 거래 이력으로 재구성한다. ex-day 매수 제외/매도 권리 유지, 현 보유와 분리·늦은 등록 복원. 서버만 entitlement를 기록하며 버전 변경 시 미지급 권리를 재계산한다.
- private.settle_dividends: pg_try_advisory_xact_lock으로 중첩 scheduler 직렬화, 이벤트/운영 상태·계좌 잠금, 계좌별 subtransaction. 실패 시 권리/credit/잔고/원장 전부 롤백 후 SQLSTATE만 오류 기록, 다음 실행 재시도. 실패 계좌와 다른 계좌 지급 독립. 지급일 00:00 ET 이후 5분 주기 정책. gross=round(amount_units×quantity/100) 센트, withholding=round(gross×15/100), net=gross-tax(positive half-up). 0주/0원은 무입금 상태. UNIQUE(account,event)+ledger credit unique로 1회 지급. 실제 posted_at 별도. 공개 지급 RPC/프론트 민감키 없음.
- 운영 준비 SQL `supabase/operations/dividend-cron.sql`: pg_cron 설정된 DB의 신뢰된 owner가 5분 작업 등록, 관리자는 UI에서 운영 중단/재개(감사) 가능. 이번 실행에서 운영 extension/migration/Cron·main/Pages 적용 금지. 테스트 `python3 scripts/test-dividend-cron.py`는 disposable PostgreSQL17에 pg_cron 설치·1초 예약·브라우저 없는 자동 입금·반복·서버 재시작 검증 후 제거한다. 가상시계는 stock_test의 private fixture에서만 교체, 운영 시각 변경/공개 우회 없음.
- manual_ledger dividend_credit_id/FK/kind 추가. 클라이언트는 ledger ID 순으로 funding/trade/dividend를 재생, 지급 참조·세전/원천세/세후·권리수량/버전·계좌·지급일 확인. 배당 후 자금으로 매수 가능. 기존 trade-only snapshot 호환, 불일치 원본 보존/성공 오표시 금지. 현금/포지션/실현손익/거래 수수료 재생 검증 유지.
- 사용자 UI: 공식 일정/권리/예상 gross-tax-net·입금 예정/실제시각·오류/보류·누적 세전/세후·원천세·종목/출처·입금 알림. 새 로그인/기기에서 서버 snapshot으로 복원, synthetic 경제 발표로 변환하지 않음. 관리자 등록·확정·선택 수정/취소·중단/재개·감사 화면. 알림은 원장 기반 지급 요약이며 Web Push/이메일/기기별 읽음 동기화는 미구현.
- v0.6-E: 공식 세법/결제일 환율/연도별 양도차익·세액/세후 분석. F: 전체 수기·정책/CAS·배당·세금 금융/보안 High 검토 및 사용자 확인 후 운영 반영. 기지급 정정의 보정 분개는 수동 검토/별도 설계 대상으로 유지, 묵시적 재입금 금지.

## v0.6-E 원화 세금·결제·세후 분석 (운영 미적용)
- taxAnalysis.ts 독립 BigInt 엔진: USD 원장/평단·수수료·배당 수정 없음. 매수별 원화 원가+매수비용 포함, 매도비용 1회 차감, FIFO/이동평균 잠정 정책 분리, 일부/전량 원가 배분·연도별 이익/손실/경비 집계. 배당·원천세·미실현은 양도세에서 제외. 외부 공제 전 손익/이미 사용한 공제는 해당 외부이익 내에서만 입력, 연간250만원 공제 중복 방지. 국세20/지방2 모델은 교육용 가정·원 단위 half-up이며 실제 기납부/다른 세율 예외는 미반영.
- 일반 T+1은 기존 NYSE+추가 연방은행 Columbus/Veterans 휴일의 보수적 합집합, us-t1-conservative-2026-27-v1. 거래/결제 달력이 동일하다고 가정하지 않는다. 2026-12-31→2027-01-04 예상, 2027말 이후 미확인. 서버 filled_at/뉴욕 거래일 보존, 증권사 명세에 따른 confirmedSettlement·근거 별도 기록. 실제 한국 신고 귀속일이 뉴욕 예상일과 다를 수 있어 연말 명세 확인 필수.
- 법정 환율 API/이용권한 미확보로 자동 FX 없음. 사용자 입력 date/rate(6자리 고정소수)/기준·재정 종류/기관/HTTPS원문/확인시각/자기신고 확인상태 기록. 결제일·수수료 지출일과 각 FX 기준일 일치 필요. 누락/오류/Frankfurter·합성 환율 거절, 90일 경과 확인은 재확인 경고. 모든 결과 잠정치, 사용자 원문 확인은 서버 공인 인증이 아니다.
- manual_tax_documents + manual_tax_snapshot/save(202610270006 초안): 기존 계좌/금융/배당 원장 쓰기 없음, 자기 계좌 RLS/SELECT-only·인증 UID 강제·빈 search_path. 문서 전체 append-only 정책/달력 버전+출처 스냅샷, 계좌 잠금+expected_version CAS+request 멱등/내용 충돌, 과거 버전 정정은 새 버전만. 서버가 원문 진위/세액을 인증하지 않는다. 정책/달력 버전 불일치·원본 응답 불일치는 오류 보존.
- 수기 전용 TaxPanel: 연도/정책/외부 입력·거래별 예상/확인 결제일·각 비용 FX 근거·실현 상세·공제/국세/지방세/합계·이력/정정·임시 보관·동일 ID 복구. 확정 거절은 초안 보존 후 최신 revision 재조회, 불확실한 전송은 입력 잠금·같은 ID 유지, 저장소 손상은 원본 보존/새 저장 차단. 앱 원화 매매 성과의 예상세 전/후는 외부 입력 없을 때만 표시; USD 배당/원천세/순입금과 분리, 기납부 미반영 참고부채이며 현금 미차감. 현재 전체 총수익률/금융소득종합과세/외국납부세액공제는 별도 검토.
- 공식 확인 URL·확인일·적용 범위/미확정 항목은 기존 금융 설계 E절. 국세청20%/250만원·5월신고/일반 대금청산 원칙 및 SEC T+1·Fed 은행휴일은 확인. 지방세 조문/외화환산 조문·FIFO/평균 법적 적합성·완전 DTCC 달력은 이번 환경에서 완전 확인하지 못해 잠정 제한. 2027 선택은2026 가정 모델 비교이며 해당 연도 개정 미검증.
- F 재개: 본 브랜치에서 수수료 서버 정책/주문 다기기 revision CAS, 법정 외화환산·원가/국내통산 예외/한국 귀속일·결제 달력/합법 FX출처, 전체 RLS/배당/세금 통합 High 감사. 운영 migration/Cron·main/Pages 적용은 사용자 승인 전 금지. 검증 명령: `VITE_ENABLE_MARKET_FX=true VITE_ENABLE_TREASURY_STATS=true npm run build`, `npm test`, `npm run test:auth`, `python3 scripts/test-server.py`, `python3 scripts/test-dividend-cron.py`.

## v0.6-F 금융·보안 감사 (격리 검증 / 운영 전환 별도 승인)
- 감사 근거/위험 목록/적용·복구 절차: `docs/finance/V0_6_F_AUDIT_20261027.md`. 이전 B/C의 자기신고 수수료·서버 CAS 미구현 계약은 본 절로 대체한다. 기존 체결·배당·세금 문서 원본과 paper_* 계좌는 변경하지 않는다.
- 007 migration: 계좌별 append-only manual_fee_policies와 별도 private.finance_admins, 초기 예시10bp/최소0. 정책 변경은 승인 allowlist+expected_version+감사 사유. 과거 주문의 정책 version은 NULL 그대로, 신규 주문만 확정 정책 참조. 개인 사용자의 임의 수수료 변경/직접 테이블 쓰기 금지.
- manual_order_v2는 계좌 잠금 후 서버 revision/CAS·활성 정책·JSON 타입/8KB·안전 gross 검사 후 기존 시장 gate/원자 금융 계산을 실행한다. 주문/배당/정책 변경이 revision을 증가시킨다. 기존 ID는 오래된 revision·장외에도 같은 payload 재조회, 다른 내용 충돌 유지. 구형 manual_order는 기존 ID 조회만 허용하여 신규 쓰기 우회 차단. 내부 execute 함수의 클라이언트 권한 회수/빈 search_path 유지.
- manual_snapshot에 revision/현재 정책/정책 이력 추가. 클라이언트는 정책/수수료/현금·원장·배당 권리를 재생 검증. 구형 snapshot 조회는 유지하되 신규 주문 차단. 서버 확정 거절은 입력 보존·최신 계좌 갱신, 미확정은 같은 ID/pending 보존. 수수료는 서버 정책 read-only.
- 배당은 현재 현금뿐 아니라 누적 gross/withholding/net의 센트 안전 상한도 검사하고 초과 지급은 계좌별 전체 롤백/error·재시도 상태. 큰 수수료로 순금액만 안전해지는 gross 초과 주문도 거절. 실현손익 중간 차감 BigInt. 과거 지급 자동 보정·원장 수정 없음.
- 세금 저장2MB/중첩 타입·크기·외부 공제 한도, 환율 확인일 UTC 검증 보강. 외부 공제 전 순이익/공제 사용분을 분리하고 연250만원 공제를 한 번만 적용한다. FIFO/평균 및 한국 세법·명세 미확정 범위는 E의 교육용 잠정 모델로 유지. USD 배당/매매와 KRW 세액 혼합 금지.
- spotlight는 scroll/다음 프레임 후에만 대상 좌표를 공개하여 기존 간헐 픽셀 실패의 경합 수정. 기존 UI 전체 재설계 없음.
- 게이트: disposable PostgreSQL17의 기존 금융/RLS/중복·동시 주문/배당·세금 검사, v2 2사용자·2독립 연결 CAS, 실제 SQL snapshot→클라이언트 replay, populated004→007 금융 해시 보존/실패 rollback, clean install, 실제 격리 pg_cron 자동/반복/중단/재시작/재개 검증. 독립 연결 검사는 실제 두 물리 기기/운영 Auth 검증을 대신하지 않는다.
- 운영 DB migration·실운영 Cron·main·Pages는 이번 실행에서 금지. 실제 Advisor/운영 이력·백업/두 초대 계정 기기 smoke와 별도 사용자 승인 전 운영 전환 NO-GO. 공개 프론트의 새 비밀키 불필요, DB/관리 키는 trusted operator 환경에만 보관. 단계별 전환/중단·복구는 감사 문서 참조.
- 재검증: `VITE_ENABLE_MARKET_FX=true VITE_ENABLE_TREASURY_STATS=true npm run build`, `npm test`, `npm run test:auth`, `python3 scripts/test-server.py`, `python3 scripts/test-dividend-cron.py`. `supabase/operations/finance-audit-check.sql`은 별도 승인된 설치 뒤 읽기 전용 운영 검사 준비물이며 Advisor 대체가 아니다.

## v0.7-A1 차트 실습실 UI 체크포인트
- 학습 상단에서 자체 합성 일봉 차트, 초급·중급·고급 설명, 선/캔들, 5·20·60봉 SMA와 별도 RSI(14) 표시를 제공한다. RSI 30·70은 참고선이며 매매 신호가 아니다. 차트는 생성 후 해제하며 실제 시세나 수기 주문에 전달하지 않는다.
- 기존 종목 상세 합성 차트와 금융 데이터 계약은 유지한다. 거래량, 지지·저항 실습과 종목별 차트 이전은 후속 단계다.

## v0.7-A1b 단계별 차트 실습
- 초급은 가상 OHLC·양봉/음봉·결정론적 가상 거래량과 마우스 차트 선택 및 키보드/터치 봉 선택을 제공한다. 가격과 거래량의 방향은 필연적으로 일치하지 않는다.
- 중급부터 5/20/60봉 SMA의 범례·선택 봉 값과 사용자 지정 지지/저항 후보선을 제공한다. 고급에서는 별도 RSI(14) 패널·0~100 축·30/70 참고선과 선택 봉 값을 추가한다. 낮은 단계에서는 상위 지표를 숨기고 재진입 시 기존 선택을 복원한다.
- 모든 데이터는 학습용 합성이며 주문·실제 시세와 분리한다. 종목 상세 차트 이전은 A1c 후속이다.

## v0.7-A1c 합성 차트 학습실 통합
- 종목 상세의 합성 차트를 학습탭으로 이전하고 기존 외부 시세 확인 컴포넌트 및 종목별 학습실 링크를 제공한다. 확인되지 않은 네이버 VOO 링크는 계속 숨긴다. 외부 가격 추출·새 시세 API 없음.
- `#learn/{symbol}`은 8개 기존 합성 시나리오를 선택하며 새로고침·뒤로 가기를 지원한다. 1·5·15·30분, 1시간, 일·주·월은 기존 chartRows와 chart.period 설정을 사용한다. 선택 종목/주기의 마지막 봉을 초기 표시하고 SMA/RSI를 해당 봉으로 계산한다. 분봉 시각은 뉴욕 현지 시각이다.
- 종목 전환 시 선택 봉과 지지·저항 후보를 초기화하고 지표의 표시 선택은 유지한다. 저장 실패 시 기존 차트 주기 보관값을 보존한다. 실제 시세·수기 주문가격과 합성 학습 데이터는 독립이다.
- 기존 금융 계산·원장·RPC·DB는 변경하지 않는다. 실제 기업 사례(A2)와 상세 기업 분석(B)은 후속이다.

## v0.7-B0 외부 시세 중복 생성 정리
- 종목 상세의 외부 시세는 합성 모드에서만 생성하며, 수기 모드는 ManualWorkspace의 기존 인스턴스를 사용한다. 기존 수기 상세 CSS와 금융 흐름은 그대로 유지한다.

## v0.7-B1 공식 기업정보 계약 (UI 미연결)
- `companyData.ts`는 AAPL/MSFT/NVDA/AMZN/GOOGL만 기업으로 검증한다. 이름/심볼/CIK/SIC 산업, 사업·사업부·수익구조·10초 요약·위험요인에 공식 SEC 프로필 및 10-K 출처를 연결한다. 한국어 문장은 원문을 바탕으로 한 편집 요약이며 인용문/투자 의견이 아니다.
- `companyProfiles.ts`는 개발 시점에 수동 검토한 정적 최소 프로필이다. 재무 표의 숫자와 배당 금액·일정은 미대조이므로 financialCoverage=not-reviewed, financials=[], dividends=not-reviewed로 명시한다. 빈 목록은 0/무배당을 뜻하지 않는다. B2 UI 및 브라우저 SEC 호출 없음.
- 재무 계약: 매출/영업·순이익/EPS, 자산/부채/자본/현금/차입금, OCF/Capex/FCF. 각 관측값은 십진 문자열 또는 명시적 null, 단위/통화, 회계연도·분기·기간구분·시작/종료일, 공시/확인시각·원문/확인상태 참조를 갖는다. 금액은 배율 없는 USD, EPS는 USD/share이며 백만/천 단위는 수입 전에 명시적 정규화·원문 대조가 필요하다.
- annual/quarter/ytd/instant는 서로 다른 관측이다. 기간 범위·연도·분기 유효성을 검사하며 자산류는 시점값만 허용한다. 분기 단독값을 누적값으로 대체/합산하지 않는다. 52/53주와 기업 회계연도는 달력연도로 추측하지 않고 공시 라벨로 입력한다. 검증기는 원문 회계정책의 진위까지 자동 인증하지 않는다.
- 결측은 status=missing/value=null/reason 필수, 0은 보고값이다. 보고값과 계산값은 origin으로 구별한다. 지원 계산은 FCF=검증된 동일 기간 OCF−Capex(양수 현금유출)뿐이며 입력 ID/공식/출처를 보존하고 BigInt 6자리 고정소수점으로 검산한다. 과거 원본을 덮지 않고 정정 공시 amends 및 fact.supersedes를 기록한다. 같은 관측 중복·이전 버전 입력 FCF·미확인 출처 계산은 거절한다.
- URL은 공식 SEC 또는 기업 도메인·HTTPS만 허용한다. 접근 성공과 금액 검토는 별개이며 status는 검토자가 확정하는 메타데이터다. 본 모듈은 네트워크/비밀키/DB를 사용하지 않는다. 개발 자료 수집은 SEC 원문 5건의 제한적 읽기만 수행했고 서비스 공급·자동 수집 권한을 의미하지 않는다.
- ETF는 별도 EtfInformationContract(kind=etf, 추종지수/보수/구성/분배금)만 정의했다. VOO/QQQ/SCHD 실제 프로필·수치 미구축, 기업 실적 계약에는 넣지 않는다. PER/PBR/배당수익률 등 가격 의존 지표 미제공. 기존 8종목·합성 가격·계좌/금융/RLS/마이그레이션 불변.
- SEC-profile은 제출 공시가 아니므로 filedAt=null이다. 실제 재무값에는 제출일이 있는 문서를 필수로 요구하며, 출처 확인만 된 문서에서 숫자를 자동으로 검증했다고 표시하지 않는다.

## v0.7-B2 기업 상세 UI
- AAPL/MSFT/NVDA/AMZN/GOOGL의 B1 프로필을 공식 공시 기반 편집 요약으로 표시한다. 사업·사업부·수익구조·위험·SEC 원문/제출·확인일을 제공하며, 종목 가격과 지수는 교육용 합성 데이터로 별도 표시한다. VOO/QQQ/SCHD는 기존 ETF 설명을 유지한다.
- 검증된 재무값만 지표·재무건전성에 단위/기간/관측 유형/출처를 붙여 표시한다. 현재 5개 기업의 재무값과 배당은 미검토이며 0이나 무배당으로 표시하지 않는다. 영업이익률은 원문/산식 검증 전 미제공이다. 연간/단독분기 매출 그래프는 각각의 관측만 사용하며 YTD를 섞지 않는다. UI 테스트 fixture 숫자는 운영 데이터에 포함하지 않는다.
- 수기와 합성 모두 기업 정보·학습실 링크를 표시하며 외부 시세 컴포넌트는 한 개만 렌더링한다. 기업정보와 시세·주문을 넓은 화면에서 분리하고 작은 화면에서는 순차 배치한다. 수기 스냅샷/주문/원장 로직은 유지하고 합성 보유손익은 기존 valuation 함수를 재사용한다.
- 수기 모드의 합성 가격은 보조 문구로 표시하며 사용자 입력 가격 및 외부 시세와 구분한다.

## v0.7-B3-A Apple·Microsoft 공식 재무자료 (기준 2026-11-01)
- 근거·기간·원문/계산/미제공 목록: `docs/company-data/B3_A_OFFICIAL_FINANCIALS_20261101.md`. Apple FY2023~25, Microsoft FY2024~26의 매출·영업/순이익·희석EPS·OCF·현금Capex·FCF와 각 회사의 최근 직접 보고 10-Q 4분기 손익을 제공한다. Q4 역산/추정·YTD의 단독 분기 대체·EPS 차감 없음. 분기 목록은 연속4분기/TTM이 아니다.
- 최신 재무상태: Apple 2026-06-27, Microsoft 2026-09-30. 총부채와 차입금을 분리하며 Apple 차입금만 유동/비유동 term debt+commercial paper의 장부금액 합계로 계산한다. 이를 위한 세 입력 metric·고정 공식만 계약에 추가했다. Microsoft는 원문 Total debt 보고값 사용.
- FinancialFact.evidence는 원문 tag/context·rawValue/scale/unit·XBRL FY/FP/frame·기간/accession을 추적한다. OfficialSource.accession과 financialAsOf로 제출 기준일을 확인한다. 원문80개 값과 계산7개는 cached HTML/Company Facts/독립 Decimal 검산으로 일치 확인. 재무 정규화 USD 문자열·BigInt 계산, 정정 이력/기존 FCF 보존 계약 유지.
- 기본 투자지표는 선택된 연간/단독분기 동일 기간에 맞추고, 없는 단독분기 OCF/Capex/FCF는 연간 값으로 대체하지 않는다. 재무상태는 별도 최신 시점, 그래프는 FY/Q와 정확한 USD 원값 및 백만 USD 표시를 제공한다. 원문 및 계산 입력값을 펼쳐 볼 수 있다.
- 배당의 주당액·배당락/기준/지급일 전체 대조가 없어 두 기업 모두 not-reviewed 유지. IR/8-K Q4 추가 확인·영업이익률·PER/PBR/배당수익률은 미제공. NVIDIA·Amazon·Alphabet 수치/프로필 원본 및 ETF·합성 계좌·수기 원장은 변경하지 않았다. B3-B/전체 금융 통합 감사/운영 반영은 수행하지 않는다.

## v0.7-B3-B1 NVIDIA 공식 재무자료 (기준 2026-11-01)
- 근거: `docs/company-data/B3_B1_NVIDIA_20261101.md`. FY2024~26 연간3개년 GAAP 매출·영업/순이익·분할 반영 희석EPS·OCF·현금Capex·FCF, 직접 보고10-Q4개 단독분기와2026-07-26 재무상태를 추가했다. 보고39개+FCF계산3개이며 Q4/YTD 전환·EPS 재산정·TTM 없음.
- NVIDIA의 revenue=Revenues, capitalExpenditure=PaymentsToAcquireProductiveAssets만 기업별 매핑으로 추가했다. 후자는 공시의 설비·무형자산 현금 지출이며 인수·증권 매수·전체 투자활동 지출과 다르다. 다른 기업의 concept 규칙은 변경하지 않는다.
- FY2026 10-K의 EPS 비교 열과10:1 분할 소급 반영 문구를 원문·해시로 검증했다. 선택3개 연도는52주이며 FY2027 Q2는 달력2026-07-26 종료다. 현금22,443백만USD/시장성증권, 총부채91,288백만USD/차입금33,366백만USD를 구분한다. 차입금은 debt note의 Net carrying amount 보고값이다.
- 기존 Apple·Microsoft87개 관측/80개 원문 근거의 내용 해시를 보존한다. 기존 원문 스크립트 전수 검사에 NVIDIA와 분할/Capex 인용문 검사를 추가했다. 기존 CompanyDetail/기간 선택을 그대로 사용한다. AMZN·GOOGL, 배당 상세·영업이익률·주가 의존 지표는 미검토/미제공 유지. 운영 DB/금융 RPC/RLS/SQL/Cron·main/Pages 및 B3-B2·5기업 통합 감사는 변경/수행하지 않는다.

## v0.7-B3-B2 Amazon·Alphabet 공식 재무자료 (기준 2026-11-01)
- 근거·최신 공시·계산·예외: `docs/company-data/B3_B2_AMAZON_ALPHABET_20261101.md`. 두 기업 FY2023~25 연간3개년, FY2025Q3/FY2026Q1~Q3 직접 단독분기 및2026-09-30 재무상태를 추가한다. AMZN보고40+계산5, GOOGL보고41+계산4; 기존129개 관측과119개 원문증거 내용 해시를 보존한다.
- Amazon 현금Capex는 gross 설비취득 PaymentsToAcquireProductiveAssets. 앱 FCF=OCF−현금Capex로 회사 발표(매각대금·인센티브 차감)와 정의가 다름을 표시한다. 총부채는 검증된 자산−자기자본, 차입금은 유동+비유동 장부가액+본문 확인 단기차입380백만USD(리스 제외)로 계산하며 원금과 구분한다.
- Alphabet은 연결 Revenues/NetIncomeLoss와 공시 연결 열 희석EPS를 사용한다. GOOGL Class A/GOOG Class C의 개별EPS와 다를 수 있음을 표시한다. 우선주 배당 차감 전 연결순이익을 유지하고 보통주 귀속순이익·if-converted 가산/희석주식 증가와 혼합하지 않는다. CP0은 원문 ixt:fixed-zero/no 및 Company Facts를 대조한 보고값으로 결측 대체가 아니다.
- 신규 회사별 concept 예외·두 계산 공식만 제한 추가. 기존 원문 verifier/정정 공시 FCF 계약을 보존하고 본문 주석·EPS/차입금 정의와 단위/form/filed까지 대조한다. BigInt 및 독립 Decimal 검산. CompanyDetail/기간 선택/외부 시세/계좌·주문 상태는 재사용한다.
- Q4/TTM·YTD 분기 전환·EPS 역산 없음. 분기 현금흐름·공식 배당 전체 날짜/금액·영업이익률·PER/PBR/배당수익률은 미제공. 금융 RPC/원장/수수료·배당·세금/RLS/SQL/운영 DB/Cron·main/Pages 변경 없음. B3-C 통합 감사·UI 개편은 별도 후속 범위다.

## v0.7-B3-C 재무정보 통합 감사 (2026-11-01)
- `docs/company-data/B3_C_INTEGRATION_AUDIT_20261101.md`: 5기업219관측/200원문증거/19계산의 기준 내용 해시 보존, 원문25건·Company Facts·context CIK·기간·단위·FY/FP/frame·공식 계산 전수 재검증. SEC verified 보고값은 evidence 필수. 캐시 누락은 명시적 미수행 오류이며 미래 미검토 정정은 실패 처리한다.
- CompanyDetail의 긴 회계 정의는 펼침 영역으로, AMZN FCF/GOOGL EPS/NVDA 회계 기준 핵심은 상시 표시한다. 그래프의 비연속 fiscal 기간은 실제 봉만 유지하고 간격·점선·라벨로 구분한다. 0/음수·정확값/단위 및 기존 결측 처리 유지. 금융 가격·주문·원장·학습 데이터와 연결하지 않는다.
- PC1440/태블릿768/모바일390·320의5기업·3ETF 및 인증 mock 기반 수기 화면, 기존 주문/복구/사용자격리·fixture·SQL/Cron 회귀를 검증한다. main 통합 준비와 운영 배포 준비를 분리한다. v0.6-F 운영004~007/Advisor·백업·allowlist/Cron·실기기 smoke·별도 승인 전 운영 배포 NO-GO. main/Pages·운영 DB 변경 없음.

## v0.8-A1~A3 종목 상세·외부 차트
- 종목 상세의 상단에 기업명·심볼·거래소와 검증된 사업 요약을 두고, 1440px에서는 외부 차트/가상 주문을 약 60:40으로, 작은 화면에서는 세로로 배치한다. 기업 개요·핵심 지표·연간/분기·재무건전성·배당은 아래에 두고 긴 원문 근거는 펼침 상태로 둔다. ETF는 기업 재무 계약에 합치지 않는다.
- 차트는 기본 비활성 상태다. 사용자 선택 시 공식 TradingView 위젯을 생성하고 종료·종목 변경 시 정리한다. 외부 제공자 선택 후 별도 창/탭 또는 안전한 대체 링크를 제공한다. 외부 가격을 주문에 자동 입력하지 않는다. 학습실 합성 차트는 별도로 유지한다.
- 기존 8개 종목만 검색·거래 대상으로 유지한다. 미국 상장증권 전체 카탈로그와 검색 확장은 미구현이며, 신규 종목의 거래 허용·합성 가격 생성은 하지 않는다.

## v0.8-A3.1 헤더 주요 지표
- HeaderTools는 기존 시장정보의 indicators와 선택 모드를 전달받아 S&P 500/NASDAQ/Dow Jones/USD-KRW/KOSPI/KOSDAQ를 5초마다 순환한다. 400ms CSS 세로 전환, hover/focus/팝업 중 정지, reduced-motion에서는 애니메이션 없이 갱신한다. 시계 타이머와 독립적으로 관리한다.
- 헤더 버튼은 기존 Modal로 6개 지표를 표시하고 기존 #indices로 연결한다. 합성 지표에는 합성 예시·자체 생성과 기준시각을 표시한다. 공식 대기 모드에서는 합성 잔여 값을 숨기고 값·등락률·기준시각 미제공으로 표시한다. 별도 실제 일별 참고환율은 #indices에서 확인하며 헤더에서 새로 요청하거나 금융 계산에 사용하지 않는다.
- PC에서는 로고/지표판/시장 시계/헤더 버튼 순서, 작은 화면에서는 행을 재배치한다. 계좌·거래·원장 및 기업 재무자료 계약과 A4/A5 미완료 상태를 유지한다.

## v0.8-A4-C1 카탈로그 기반
- 기존 8종목 금융 배열과 별도 `catalog.ts`에 SEC 매핑 정규화·제한 검색을 제공한다. 거래소+원본 표기 심볼을 후보 ID로 사용하며 CIK는 발행인 ID로만 보관한다. 동명 충돌은 전체 보류하고 완전히 동일한 중복만 제거한다. 구두점은 합치지 않는다.
- SEC 매핑만으로 증권 유형·상장 상태를 확정하지 않는다. 모든 후보는 unknown/unverified, 신규 거래 불가이며 상세는 기본 메타데이터만 제공한다. 기존 종목 조회는 별도 참고 계약이고 거래 권한 판정이 아니다. UI·기존 금융 경로는 연결하지 않는다.
- 생성은 로컬 파일 입력·명시적 기준시각 기반 오프라인 작업이다. 브라우저에서 SEC를 요청하지 않으며 카탈로그는 아직 앱에 포함하지 않는다. fixture는 실제 증권이 아니다. A4-C2에서 공식 데이터 취득 및 데이터 사용 조건·식별자/거래소 이력 검증이 필요하다.

## v0.8-UX0 독립 디자인 미리보기
- `prototype/ux0.html`은 별도 React 진입점과 CSS, `vite.ux0.config.ts`를 사용한다. 운영 `src/main.tsx` 및 빌드 진입점에서 import하지 않는다. 계좌·주문 실행·저장소·운영 API와 연결하지 않고 기존 검증 데이터의 읽기 전용 표현만 제안한다.
- 홈/기업 개요·차트거래·재무·근거/ETF/학습 2진입/문맥 도움말/공통 컨트롤을 검토한다. 실적 단위·회계기간·원문·산식과 합성 라벨을 유지한다. ETF 미검증 값은 미제공이다. 상세 설계·현재 기능 이동표·UX1~UX3는 docs/ui/UX0.md. 승인 전 운영 화면 대체는 하지 않는다.

## v0.8-UX1-A 공통 UI·도움말
- 운영 앱의 ui-foundation 범위에서 색상·컨트롤·포커스·모바일 가독성 토큰을 적용한다. 헤더의 시계/6지표/알림/계정/기존 사용 방법을 유지하고 화면 제목과 ? 도움말을 제공한다. 계좌 모드 위치와 각 화면 콘텐츠/금융 계약은 유지한다.
- 도움말은 열 때 현재 경로의 주제로 시작하고 사용자 주제 전환을 허용한다. 기존 Modal 종료 후 실제 Tour를 시작해 중첩을 피한다. Tour의 원래 경로/스크롤/포커스 복원 유지. 도움말/알림/Tour 중 배경 지표는 일시 정지한다. 데이터/계좌/주문을 생성하는 로직은 추가하지 않는다.

## v0.8-UX1-B1 핵심 조작 UI
- 계좌 유형 선택은 포트폴리오 제목 아래와 설정에서 제공한다. 홈·시장·학습 등 전역 상단에서는 제거하고 종목 주문 영역에 현재 계좌 유형/소유 범위와 포트폴리오·설정 이동 링크를 표시한다. 기존 Workspace 계좌 모드 상태·사용자별 로컬 선호·로그인 소유권·수기 구현 및 false 게이트를 유지한다. 비활성 상태에서 저장된 수기 선호를 삭제하거나 수기 금융 RPC를 호출하지 않는다.
- 차트 실습실 native select는 기존 8종목의 이름·심볼을 표시한다. #learn/{symbol}·차트 데이터·기간 저장 계약은 유지한다. 기간·난이도·모양·이동평균·RSI 선택을 라벨 있는 그룹으로 정렬하며 aria-pressed/키보드/슬라이더·기존 난이도별 기능을 보존한다.
- 일반 선택·관심종목·보조 조작은 중립색, 현재 선택은 배경·굵은 글자, 주문 주요 행동은 브랜드 파란색, 초기화는 위험색, disabled는 회색과 사유 설명으로 구분한다. 핵심 이동 링크의 밑줄/방향 표시·44px 타깃·focus-visible·reduced-motion을 적용한다. 모바일 줄바꿈을 허용하고 기존 금융/학습/도움말/알림/헤더 지표 기능을 유지한다.
- 상세 구현·검증·PC/모바일 캡처는 docs/ui/UX1_B1.md. 외부 자료 카드/출처·재조회 전체 정리는 UX1-B2, 기업 4탭·홈/학습 정보 구조는 UX2/UX3로 보류한다. 금융 계산·상태 소유권·서버 저장·SQL/RPC/RLS·운영 DB/Auth/Cron·main/Pages 계약은 변경하지 않는다.

## v0.8-UX1-B2 자료 카드·보조 조작
- USD/KRW 실제 참고환율과 재무부 공식 통계는 제목/상태/기준일·작은 재조회, 주요 수치·날짜·조회시각, 설명, 제공자·출처 순서로 표시한다. 기존 수치·단위·날짜/포맷·공식 출처·실시간 환전가격/10년물 시장수익률과의 구분을 보존한다.
- 재조회 중 이전 성공 자료와 원래 날짜를 유지하고 이전 자료/재조회 중임을 표시한다. 중복 클릭은 카드별 잠금으로 막으며, 실패 시 기존처럼 수치를 비우고 오류/재시도 안내를 제공한다. unavailable 환율은 수치 없이 미제공으로 표시한다. endpoint/feature flag/parser/타임아웃/오래된 응답 cleanup·자동 요청 횟수는 유지한다. 신규 API·공유 요청 계층·저장은 추가하지 않는다.
- 지표 추이·일정 상세·재조회·외부 차트 조작은 버튼, 내부 화면/외부 공식 자료/SEC 원문은 링크로 구분한다. 중립색 보조 조작·밑줄/새 탭 안내·44px 타깃·키보드/focus-visible·reduced-motion을 적용한다. 기업/ETF/홈 정보 구조, 금융/인증/시계/헤더 슬라이더/도움말/Tour/수기 게이트는 변경하지 않는다. 상세와 검증/캡처는 docs/ui/UX1_B2.md.

## v0.8-UX2-A 기업·ETF 상세 통합
- 기존 #stock/{symbol}에 개요 기본 선택과 차트·거래/재무/근거 4탭을 적용한다. 기업명·심볼·거래소·소개, 사업/위험, 검증된 최근 실적3개·공식 매출 그래프를 먼저 제공한다. 재무의 연간/직접 단독분기·시점 잔액·자산/부채/자본·현금흐름·배당과 전체219관측(200원문·19계산)의 정확값/기간/단위/원문/산식/입력 접근을 보존한다. 기존 financial presentation/그래프·자료를 재사용하며 보간·TTM·미검증 비율을 만들지 않는다.
- VOO/QQQ/SCHD는 별도 ETF 화면에서 개요/차트·거래/상품정보/출처를 제공한다. 기존 운용사 상품 설명·공식 URL을 유지하고 검증되지 않은 보유종목·구성·보수·분배금은 미제공/미확인으로 표시한다. 임의 구성 그래프·0 대체 없음.
- 실제 tablist/tabpanel·방향키/Home/End·roving focus·44px·reduced-motion을 지원한다. 종목/hash·학습 링크를 유지하고 주문 이동과 Tour 주문 단계에서 거래 탭을 실제 활성화한다. 거래 subtree는 첫 방문 후 유지하여 주문/수기 입력을 보존하고 외부 위젯은 탭 이탈 시 cleanup한다. 제공자는 유지하고 위젯은 자동 재시작하지 않는다. Tour 종료 시 원래 탭·스크롤·초점을 복원한다.
- OrderPanel/금융 상태·사용자 격리·계좌 선택·원장·가격·배당/세금·8종목·수기 게이트·Auth·SQL/RPC/RLS·운영 계약 불변. 홈/학습 UX3·카탈로그 확장·신규 API/DB는 범위 밖이다. 구현/검증/PC·모바일12캡처는 docs/ui/UX2_A.md.

## v0.8-UX3-A 홈 정보 위계·시장 요약
- #home은 나의 모의투자 현황→미국 시장3지수→관심종목→학습/시장 자료·중요 일정 순서로 제공한다. 기존 AccountSummary/AccountView·Allocation·로컬/서버 구분·로딩/오류/재조회·수기 Workspace를 재사용하고 #portfolio 상세로 연결한다. valuation·통화/반올림·금융 상태 소유권은 변경하지 않는다.
- S&P500/NASDAQ/Dow는 기존 useMarketInfo 결과의 값/단위·등락·상태·원래 기준시각만 표시한다. 합성은 실제 시세와 구분하고 공식 대기·값/시각 미제공 시 숫자를 만들지 않는다. 과거 자료를 현재 날짜로 갱신하지 않는다. 전체6지표/추이·일별 참고환율·재무부 카드와 재조회/오류 조작은 기존 #indices에 유지한다. 홈 요약은 요청을 추가하지 않으며 참고 API는 #indices 카드에서 기존 계약대로 호출한다.
- 관심종목은 기존 사용자별 상태/종목 행·합성 가격·등락·관심 해제·#stock/{symbol}를 유지하고 #market의 기존8종목 검색/관심 추가로 연결한다. 빈 안내와 #learn/#calendar/#news/#indices 탐색, 기존 중요 일정 상태·결과·닫기 기능을 제공한다. 44px·키보드·focus-visible·reduced-motion·모바일 재배치를 적용한다.
- 기존 금융/원장/합성 가격·8종목·Auth/격리·수기 false 게이트·헤더 시계/슬라이더/알림·기업/ETF4탭·학습/차트·7단계 Tour 첫 계좌 대상과 도움말 계약을 유지한다. 학습 경로 분리는 UX3-B, 전체 검색·실제 시세·운영 금융 전환은 별도 범위다. 구현·검증·production 캡처6장은 docs/ui/UX3_A.md.

## v0.8-UX3-B 학습 목적별 진입
- #learn은 투자 수업/차트 실습실 두 카드의 랜딩, #learn/lessons는 기존10개 수업·단계/필터·펼침/본문/직접 해보기, #learn/lab은 기본AAPL 실습실이다. 기존8개 #learn/{symbol}과 홈/사이드바/상세 링크를 유지한다. 경로를 정확히 판정하고 잘못된 하위 경로는 AAPL로 바꾸지 않고 실제 이동 안내를 제공한다. 기존 lesson 쿼리/필터 URL 구현은 없었으므로 새 호환 코드를 만들지 않는다. lesson ID와 lesson-{id} DOM 식별자·원문10개는 보존한다.
- ChartLab·기간 변환·SMA/Wilder RSI·합성 가격/거래량 계산은 변경하지 않는다. 종목 변경의 봉/후보선 초기화·나머지 선택 유지, chart.period 저장/복원, 실습실 이탈 시 기존 chart.remove cleanup을 유지한다. 수업 단계/펼침은 학습 하위 화면 사이 메모리에 유지하며 새 저장 키는 추가하지 않는다.
- 랜딩/수업은 학습 도움말, 기본/종목 실습실은 차트 도움말로 연결한다. Tour3단계는 #learn/AAPL의 실제 차트,7단계는 #learn/lessons의 실제 수업 단계 필터를 대상으로 한다. 기존7단계의 스크롤/측정/초점·원래 경로 복원과 공통 Modal은 유지한다. 학습 화면 종류 변경은 새 제목 초점, 같은 실습실 종목 변경은 select 초점을 유지한다.
- PC2열/모바일1열 진입 카드·명확한 단계/확장 상태·44px·키보드/focus-visible/reduced-motion 적용. 금융·원장·Auth/사용자 격리·RPC/RLS/SQL·운영 수기 false 게이트·기존8종목·시장정보/기업·ETF/헤더 계약 불변. 상세 검증/production6캡처는 docs/ui/UX3_B.md. A4-C2 자료 취득/검증·전체 검색·실제 시세·운영 금융 전환은 후속 범위다.

## v0.8-A4-C2 공식 카탈로그 수집 기반
- Node24 개발 명령 `npm run catalog:collect`는 연락 가능한 실제 담당자/조직·이메일을 `SEC_USER_AGENT` 환경변수로 명시한 경우에만 고정 SEC company_tickers_exchange HTTPS 주소를 요청한다. 신원 값은 로그/파일에 기록하지 않는다. 2초 간격·15초 timeout·20MiB 한도·5xx 최대3회, 403/429·Retry-After가 있는 5xx와 모든 redirect 즉시 중단, JSON/UTF-8/schema/길이와 보수적 입력·유효 후보 각각 최소1,000행을 확인한다. 다른 호스트·정기 수집·브라우저 SEC 요청은 추가하지 않는다.
- 기존 normalizeSec 계약·C1 fixture와 거래소+심볼 후보 ID·구두점·동일 CIK 복수 클래스를 유지한다. 정규화된 전체 행이 같은 경우만 중복, 같은 ID의 다른 내용은 전체 보류한다. 손상 행·중복·보류의 0기반 행 번호/사유를 기록한다. 증권 유형 unknown·상장 unverified·tradeEligible=false, 기존8종목 금융 계약과 자동 병합 없음. 원본 기준일은 SEC 자료에 없으므로 null, checkedAt은 실제 수신 완료 UTC다.
- 기본 Git 제외 work/catalog-snapshots에 원본/결과/manifest를 별도 디렉터리로 기록한다. SHA-256·원본 크기·수집시각·원본 기준일·건수·검증 상태를 보존하고 manifest를 마지막에 쓴다. 기존 스냅샷을 덮어쓰지 않으며 Node 로더는 원본/결과 해시와 재정규화 결과를 대조한다. SHA는 파일 일치성이지 출처 진위/재배포 권한을 보증하지 않는다. 브라우저 번들/A5 UI에는 연결하지 않는다.
- Nasdaq 정의의 ETF/Test Issue/거래소/생성시각을 검토했으나 별도 데이터 라이선스·재배포 권한은 미확인이며 보조 원본을 수집/공개하지 않는다. 실제 SEC 연락처가 제공되지 않아 실수집은 NOT VERIFIED다. fixture·테스트·보존/복구·A5의 남은 전제는 docs/catalog/A4_C2.md. 금융/DB·8종목·Auth·운영 설정은 불변이다.


## v0.8-A5-A 개인 로컬 카탈로그 후보 탐색
- #market 기본 모의투자8종목의 검색/관심/합성 시세/상세/주문은 보존하고, 별도 모드에서 사용자가 직접 선택한 로컬 파일의 후보만 검색한다. 정확 심볼→부분 심볼→이름 순서, 거래소별 ID/복수 클래스/구두점 유지, 50개 페이지 분할과 자료 없음/빈 검색/결과 없음/오류 상태를 구분한다.
- Node catalog:export는 A4-C2 loadSecSnapshot으로 raw/manifest/catalog를 재검증하고 work/ 아래 새 파일만 생성한다. 원본 불변, 기존 출력 덮어쓰기 금지. 후보/건수/출처/수집시각/원본 해시/검증 상태와 payload SHA-256을 포함한다. 해시는 SEC 인증·최신성·상장/재배포 권한 증명이 아니다.
- 브라우저는 최대32MiB/50,000후보·필수 구조·메타데이터·해시·건수·재정규화/모든 필드·중복 ID를 검사한다. 임의 tradeEligible=true/검증 승격/출처 변조는 거부하고 실패 자료를 표시하지 않는다. 세션 메모리만 사용하며 업로드/자동 저장/SEC 요청/자동 재수집은 없다. 새로고침/로그인 사용자 변경/로그아웃/명시적 해제 시 자료를 다시 가져와야 한다.
- 읽기 전용 상세는 이름/심볼/거래소/CIK/출처/UTC·KST 수집시각/기준일 미확인/unknown·unverified/거래 불가 사유만 제공한다. 검증된 숫자 CIK로 SEC 새 탭 링크만 생성한다. 후보에 가격/수익률/금융 상세/주문/관심 편입을 추가하지 않으며 기존 심볼과 같아도 자동 연결하지 않는다.
- 금융·8종목·합성 가격/캔들·Auth/계좌/관심 저장·SQL/RPC/RLS·운영 수기 false 게이트 불변. 실제 SEC 자료와 배포 가능한 전체 카탈로그는 여전히 NOT VERIFIED, fixture는 화면에 명시한다. 상세 검증·production 캡처·후속 전제는 docs/catalog/A5_A.md.


## v0.8 최종 프론트엔드 통합
- UX0~UX3·A4-C1/C2·A5-A와 기존 금융/학습/시장정보를 보존하여 승인된 main/Pages 반영을 준비한다. 패키지/lock은0.8.0, 앱의 후보 표기는 모의투자로 정리한다. README의 현재 화면/후보 탐색/운영 제한을 갱신하며 과거 검증 문서는 유지한다.
- Pages는 기존 수동 workflow, Node24, 수기 false, FX/Treasury true와 공개 Supabase 설정을 그대로 사용한다. 금융004~007·DB/RLS/RPC·Auth/SMTP·Cron·신규 거래 허용은 승인 범위 밖이다. 개인 후보/SEC fixture를 실제 전체 카탈로그로 배포하지 않는다.
- 이번 통합의 신규 검증·main/배포 실적·롤백 대상·미검증 범위는 docs/release/V0_8_FINAL.md에 실제 결과대로 기록한다. 로컬 회귀 PASS와 CI/Pages 성공을 구분한다.

### UX4-F1a financial presentation

Company financials prioritize four period-aligned metrics, then the existing revenue graph and verified statement comparison tables. Display abbreviations retain original decimal facts in disclosures. Missing quarterly cash flow stays unavailable. Statement cells and summaries retain FinancialFact IDs for F1b evidence navigation; financial data and account behavior are unchanged.

### UX4-F1b evidence navigation

Evidence filters operate on existing observations without modifying them. Financial links open the corresponding fact in the same company's evidence tab; all facts are visible by default.

Evidence observation summaries remain reachable in the native keyboard Tab order and support Enter and Space, including after filtering and financial-to-evidence navigation.

### UX4-F2 supported instrument discovery

Market browsing applies a display-only fixed sector mapping to the eight existing supported instruments. Sector, name/ticker search and watchlist filters combine; external quote links remain references and do not change trading prices. SEC catalog candidates stay separate and non-tradable.

### UX4-F3a financial display

Korean dollar abbreviations are display-only, with exact decimal strings retained in evidence. Unit selection and half-up rounding use integer arithmetic and never affect account or order calculations.

### UX5-A1 learning foundation

The original ten lesson records and learning routes remain intact. Separate structured stock and ETF units provide explanations, hypothetical examples, practice links and per-answer feedback. Quiz state is in-memory only and practice links do not submit orders.

### UX4-F3b peer data

SEC-sourced peer observations are separate from the supported trading universe and existing company financials. The curated comparison requires matching definitions and exact accounting periods; mismatches withhold differences and do not imply investment merit. Supplied registries are trust inputs, not source authentication.

### UX4-F3c peer reference presentation

Only NVDA's financial tab offers the AMD peer reference. A period mismatch displays separate sourced cards and withholds relative bars and differences. An eligible shared-axis chart is governed by the F3b comparison result; fixture values are not production data.

### UX4-F4 currency selection

Market and instrument-detail currency buttons use the existing account-scoped display currency context. Supported instrument prices remain synthetic and use the same display conversion as home and portfolio. Order execution, ledgers, SEC financial data and external chart currency stay independent.

## UX3-R1/R2 개발 플래그 및 데이터 격리 (2026-12-02)
- 초기 R1/R2 브랜치의 실험 진입은 ?ux3=1이었으며, 릴리스 후보에서 UX3가 기본 UI로 승격됐다. ?ux3=0으로 이전 BT1/BT2 화면을 확인할 수 있다.
- S0~S7 디자인 fixture는 고정 데이터이며 화면 메모리에만 존재하고 가격, 계좌, 로컬 원장, 인증, 학습진도 및 서버에 쓰지 않는다. 명시적 선택과 시연 중 출처 표시가 필수이며 새로고침 시 데모가 해제된다.
- R2 통합 백테스팅은 기존 BT2 계산 함수와 전문 지표를 변경하지 않고 재사용한다. 기본에는 종목/비중, 날짜, 투자금/월납입, 포트폴리오 가져오기, 4개 KPI와 수익률 차트만 우선 제시한다. A/B와 비용, 리밸런싱, 전문 분석은 심화에서 선택한다.
- 시연 중 계좌 가져오기와 내보내기를 비활성화한다. 다른 탭은 현재 R1 단계에서 별도의 읽기 전용 UI fixture preview만 제공하며 실화면 데이터 주입은 R3~R5까지 금지한다.
- R1/R2는 개발 브랜치 no-deploy CI, PC/모바일 시각 검토, 사용자 승인 전 main 또는 Pages 운영 배포 금지.


## UX3-R1/R2 기본 노출 계약 (2026-12-02 릴리스 후보)
- 운영 기본 UI는 UX3 공통 스타일과 통합 백테스팅을 사용한다. `?ux3=0`은 UX3 UI만 이전 화면으로 되돌리는 비교/복구 경로다. `?ui=legacy`와 `VITE_UI_REFERENCE=1`은 기존 레거시 UI 회귀용으로 유지한다.
- `?ux3=1`은 UX3 강제 선택 링크로 계속 동작한다. S0~S7 데모 시나리오는 별도 미리보기 빌드(`VITE_UX3_DEMO=true`)에서만 노출한다. 일반 운영 빌드는 데모 선택기를 숨긴다. 시연 선택은 메모리 전용이며 계좌/원장/학습 기록과 분리한다.
- 기존 BT1/BT2 이전 화면 회귀 테스트는 `?ux3=0`이나 역사적 reference build를 통해 보존한다. 신규 기본 UI와 고급 지표·A/B 비교 회귀는 UX3 테스트로 검증한다.
- 실제 시장 데이터 공급/라이선스는 여전히 차단되며, 디자인 데모와 합성 백테스트는 실제 시세가 아니다.
