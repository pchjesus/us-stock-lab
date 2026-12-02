# D1-B2 / D1-C — 독립 오프라인 입력·요청 관리
기준 2026-12-02, D1-B1 HEAD b51bc69ab7a173c6b331b17493f4ce43877b1517 (PR #59). Codex 0 findings, EOD/빌드/승인 UI 및 비교 회귀 PASS 확인; 전체 UI/Auth/Release/UX0는 작업 착수 시 미완료. 운영 main 병합 금지.

## D1-B2
- 독립적인 fixture 기업행위 manifest: 종목 식별/매핑 버전, 원천 ID, 검증 버전, 요청 기간, 각 eligible session의 coverage 및 이벤트. 빈 배열은 명시적으로 검증된 무행위일에만 허용. 입력 fixture의 verified 표기는 실제 데이터 검증이나 권리 승인이 아니다.
- split: 양의 정수 비율 newShares/oldShares (동일 비율 1:1 거부). cash_dividend: USD 양의 십진 문자열, ex-date와 payDate 분리. 지급일은 범위 밖일 수 있음. knownAtUtc는 as-of cutoff 이하여야 한다. 동일 일자 다중 이벤트는 순서가 구현되지 않아 거부한다.
- 다종목 입력은 동일 요청기간, cutoff, 통화, 가격 기준, 실제 제공된 세션 날짜/UTC close/early-close 일치를 요구. 누락 가격·상장 전후·중복 종목·검증되지 않은 기업행위·종료 정산 미지원은 차단. 교집합으로 기간을 몰래 줄이지 않는다.
- raw-events: 검증된 raw 가격과 명시적 이벤트를 함께 전달. adjusted-price-only: split_dividend_adjusted 가격만, 이벤트를 실행 입력으로 전달하지 않음. 조정가격에 배당/분할을 또 적용하지 않는다. ready는 검증된 fixture 입력의 구조를 의미하며 수익률·체결·재투자·세금·현금 지급·분할 수량/단주 정산은 계산하지 않는다. hindsight 데이터는 전략 신호에 사용 금지; 발표/수정 버전의 point-in-time 이력과 실제 공급자 조정방법 검증 미완료. 상폐 회수·합병·특별배당·스핀오프·배당 세금 및 지급일 거래 규칙은 BT2 연결 전 별도 계약 필요.
- 종목 유니버스의 생존편향 방지: 현재 검색 목록으로 과거 상장집합을 대체하지 않는다. 현재 오프라인 listing/identity 계약만 사용하며 실제 point-in-time 유니버스/티커 재사용/상폐 자료 미확보.

## D1-C
- FixtureHistoryPipeline은 주입된 가상 loader, sleep, clock만 사용. 실제 HTTP adapter·API 키·서버/DB/공개 UI 연결 없음.
- 모든 요청은 offline_fixture와 동일 provider budget scope, 유효한 역사 계약 사전검증 필요. 캐시 키는 전체 요청 스냅샷(원천 식별자/조정/권리/달력/상장/cutoff 포함). 완전한 coverage만 TTL 캐시; 만료 후 stale fallback 없음. LRU, in-flight 수 상한 및 동일 요청 single-flight. 입력/출력 복제. 과거 cutoff를 고정하면 TTL과 별개이며 서로 다른 cutoff는 재사용하지 않는다.
- 시도별 기존 Budget에 요청·크레딧 선예약, 실패/재시도에도 비용 환급 없음. 명시적인 transient/throttled만 지수 backoff 및 Retry-After(ms fixture) 준수, 상한 초과 시 실패. 실제 HTTP header 해석/429·5xx 매핑은 미구현. 가짜 sleep이 경과하지 않으면 차단. 예외/불완전/권리 차단은 정상값으로 캐시하지 않는다.
- 프로세스 단일 인스턴스 정책. scope별 Budget 공유, instanceId는 공유 Budget 내 유일해야 한다. 재시작·분산 worker·강제 취소/timeout·persistent cache·권리 철회 삭제·live entitlement·실제 provider rate limits 미구현. 외부 데이터 연결 전 재설계/검증 필요. 임의 loader는 테스트 전용 신뢰 코드이지 보안 샌드박스가 아니다.
- 실제 공급자 데이터 권리 및 가격 출처는 D1-B1 연구 참고. 이번에는 추가 외부 API 조사/호출/요금 확정 없음.

## 검증과 다음 게이트
- tests/eod-alignment-pipeline.spec.ts: 명시적 이벤트/상폐/다종목 검증, 중복/TTL/LRU/캐시 복제, 재시도/예산/시간/오류 처리 fixture.
- 기존 EOD/역사 테스트 및 승인 UI PC/mobile, 과거 UI reference, Auth/Release/UX0를 독립 no-deploy CI에서 실행한다. Codex 코드 리뷰는 별도 요청. 실제 PASS는 실행 기록 확인 후만 기록.
- D1-D는 종목 목록/시가총액 출처 계약 및 탐색 규모 검증. D1-E는 계약 권한 확보 및 서버 안전성 이후. BT2는 검증된 입력에서 실행 및 총수익률 정책 구현. 이번 오프라인 모듈은 기존 합성 백테스트에 연결하지 않는다.

## Codex P2 수정
- PR #60: 지연 loader가 끝난 시점에 만료 캐시를 먼저 제거해 유효한 LRU 항목의 부당한 퇴출 방지. 예산 3회 소진 시에도 유효 B가 반환되는 재현 테스트 추가. 새 CI/Codex 결과 미확인.
