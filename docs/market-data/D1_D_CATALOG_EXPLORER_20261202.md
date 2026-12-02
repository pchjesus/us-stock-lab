# D1-D — 시장 종목 후보 탐색 및 시가총액 계약
기준: PR #60 수정 HEAD 9deff36bfc35973c3c27530e2c3f9882aefaa5c3. D1-B1 전체 CI SUCCESS, D1-B2/C 초기 Codex P2 수정 후 재검증 중. main/Pages 변경 금지.

- 기존 SEC 로컬 import 계약(32 MiB, 50,000 후보, 해시, 출처 진위/상장/종류 미검증, tradeEligible=false) 변경 없음. 개인이 직접 선택한 JSON만 메모리에서 탐색한다. 자동 수집·외부 업로드·실제 계좌/관심종목 연결 없음.
- 후보 검색은 정확 심볼/부분 심볼/기업명 순을 유지한다. 거래소 필터, 심볼 양방향/기업명/거래소 정렬, 명시적 전체 둘러보기, 기존 페이지 크기와 이전/다음 페이지를 지원한다. 모든 후보를 필터/정렬한 후 페이지 자르기; 동일 심볼은 거래소 및 ID로 안정 정렬. 기본 빈 검색은 결과 없음. 정렬/필터/페이지 변경 시 이전 상세를 닫는다.
- 지원 8종목 시장 화면의 합성 가격/기존 카드·목록/시총 미연동 안내는 변경하지 않는다. 후보 역시 시총 미제공, 정렬 비활성. 기존 SEC 후보는 securityType=unknown, listingStatus=unverified이므로 cap/거래 자격을 부여하지 않는다.
- 별도 오프라인 marketCap.ts: 독립 확인된 fictional common-stock share-class mapping, 기준일·통화 USD·원천·정밀도·listed-class-outstanding 정의를 검사한다. 전체 발행인 시총/float cap/ETF AUM과 혼동하지 않는다. 동일 기준일의 가상 reported 값만 허용, 실제 provider와 pilot/public/personal 모두 차단. 가격×주식수 계산은 주식수 시점 및 class mapping 확보 전 금지. BigInt 정렬, 결측은 양 방향에서 마지막, 동률 ID 안정 정렬. 실제 UI에는 연결하지 않음.
- 데이터 라이선스 및 시총 출처 미확보; D1-E 이전 실제 값 표시 불가. 실제 SEC 최신 목록 수집, 전체 미국 상장주/ETF 범위 보장 및 point-in-time 분류는 미완료. 현재 브라우저 내 일괄 검색/정렬이며 서버 인덱스/가상 스크롤은 필요 시 별도 검토.
- 테스트: 50,000개 fictional 후보 순서/페이지/필터, 시총 정밀도/권한/결측, 실제 PC/mobile 후보 UI 및 overflow. 기존 전체 EOD·UI·Auth·Release·UX0 CI와 Codex 독립 리뷰 진행. 결과 미확인.

## CI 수정
- 초기 #46809631088: 신규 8/10 PASS, PC/mobile 2 FAIL은 disabled option matcher 판정 불일치(로그에서 `<option disabled>` 확인). 실제 UI를 변경하지 않고 native disabled attribute/property 양쪽을 검증하도록 수정. 전체 회귀는 초기 실행에서 건너뛰었고 재실행 결과 미확인.
