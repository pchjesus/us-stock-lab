# D1-A — 시장 데이터 기반 재개
기준일: 2026-12-01. 기준 main: `4437ed824dcd1a1c25f012b54f28593933d854a4`. PR #57 병합 및 Actions #46657963767, #46659337441 성공 확인. 새 브랜치 전용 작업이며 main/Pages 변경 금지.

## 감사 결과
- [PR #5](https://github.com/pchjesus/us-stock-lab/pull/5): A1 공급자 계약 조사, main과 충돌. [#6](https://github.com/pchjesus/us-stock-lab/pull/6): 오프라인 코어. [#7](https://github.com/pchjesus/us-stock-lab/pull/7): 가상 어댑터 및 프로세스 내 예산, B2 미완료. 세 PR 모두 미병합. 최종 체크포인트 0cb16429e12b5b98a8a72807829a502d1e21480d에서 필요한 신규 파일만 계승하고 최신 SPEC/DEVLOG는 별도 갱신한다. 기존 PR은 이력으로 보존한다.
- src/data.ts와 src/backtest.ts: 합성 이력, 현재 고정 종목/날짜 배열. 실제 이력 연결 없음. 계좌 가져오기는 현재 합성 평가 비중/현금/총자산 복사이며 과거 거래 재생 아님.
- src/marketData.ts: Frankfurter FX 별도 참고 계약. 주식 EOD 관측 시각을 FX 날짜 관례로 대체하지 않는다. Treasury와 SEC 참고 정보도 주가·시총 근거로 자동 승격하지 않는다.
- src/catalog.ts: SEC 검색 후보와 tradeEligible=false, ticker 단독으로 종목 동일성을 보장하지 못함. 실제 상장 여부/ETF·종목 유형·가격 권리는 별도 검증 필요.
- src/performance/core.ts: 별도 CSV의 user/synthetic 평가액·외부 현금흐름 분석. 검증된 계좌 시계열 없음. AN2 전까지 혼합 금지.
- 기존 QA는 production 플래그 빌드, PC/mobile 역할별 UI, historical reference 빌드 후 전체 UI/Auth/Release/UX0를 구분한다. 이번 브랜치도 동일 회귀 체계를 사용한다.

## 이번 범위
- 기존 오프라인 EOD 계약과 테스트(코어/가상 공급자/예산) 이식. 관측 타임스탬프의 ISO UTC 소수초 1~3자리 정규화 및 식별자 verified === true 검증 추가.
- fixture 전용. 실제 provider 권리는 기본 차단이며 라이선스 필드를 만들어도 활성화되지 않는다. 공개 번들 및 계좌 코드에 연결하지 않는다.
- 예산은 단일 프로세스/credential scope의 메모리 한정; restart/동시 worker에 대한 전역 제한이 아니다. 캐시/재시도/실제 공급자 adapter는 아직 없음.
- 이전 A1 연구는 2026-11-04 당시 근거로 보존. 현재 요금/권리 재검토 및 서면 사용 승인 없이 실자료 호출/저장/표시 금지.

## 실행 순서와 완료 게이트
| 단계 | 범위 | 완료 게이트 |
|---|---|---|
| D1-A | 기존 계약/코어/모의 예산 최신 main 기준 계승 | production build, EOD fixture, 기존 UI/Auth/Release/UX0, 보호 경계 및 Codex 검토 |
| D1-B | 공급자와 권리/가격/갱신 재조사, 장기간 가격 시계열 계약·명시적 세션 목록 | raw/split/total-return 구분, 누락·중복·휴장·조기폐장·상장/상폐·ticker 재사용·통화·타임존 검증; 공급자 미선정이면 offline만 |
| D1-C | offline transport/cache/rate/retry/single-flight 및 실패 계약 | 가상 시간/실패 테스트, cache key에 원천·권리·조정·식별자·세션 포함, 권리 변경 즉시 차단; 분산 예산 별도 검증 |
| D1-D | 종목 탐색과 시총 계약 | 시총의 기준일/통화/출처·주식수 기준·결측(null)·안정적 정렬/페이지네이션. 시총과 ETF AUM 혼동 금지; 가격×임의 주식수 금지 |
| D1-E | 권한 승인 후에만 서버 읽기 전용 공급자 검증 | 승인 범위/비용/보존·삭제/출처 확인, 서버 키·호출량·오류·회귀 및 사용자 승인 |
| BT2 | 별도 역사 데이터 입력으로 일반화 | 합성/검증 이력 혼합 금지, 배당/분할 중복 반영 방지, A/B 재현성 및 계좌 무변경 |
| AN2 | 실제 검증 가능한 평가액/입출금 이력 및 위험지표 | 통화·기간·표본·무위험 수익률·벤치마크 명시, 부족하면 미제공 |

D1-B~E의 순서는 개발 판단이며 실제 공급자 선정/결제/배포 승인은 별도. 운영 main 병합 전 사용자 승인 필수. 이번 CI 결과와 독립 Codex 검토는 아직 확인되지 않음.

## 참고 (APA 7)
pchjesus. (2026, November 4). *v0.9-A1 EOD provider rights and observation contract* [Pull request #5]. GitHub. https://github.com/pchjesus/us-stock-lab/pull/5

pchjesus. (2026, November 4). *Add offline EOD data core* [Pull request #6]. GitHub. https://github.com/pchjesus/us-stock-lab/pull/6

pchjesus. (2026, November 4). *WIP: v0.9-A2-B offline mock pipeline* [Pull request #7]. GitHub. https://github.com/pchjesus/us-stock-lab/pull/7
