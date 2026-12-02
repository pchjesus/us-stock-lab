# D1-B1 — 공급자 재검토와 역사 가격 커버리지 계약
2026-12-02 KST. 기준 D1-A 8f5af7c2bda2cb67ad94a38b199449b4065bc711 (PR #58; Actions #46662590507 SUCCESS; Codex review 0 findings). Stacked branch: D1-A를 먼저 승인/병합하기 전 main 변경 금지.

## 공급자 재검토
공식 공개 문서만 재확인. API 키 발급/호출, 실제 샘플 수집, 구독, 계약, 견적은 수행하지 않았다.

| 공급자 | 무료 접근/이력/갱신 | 사용 권리 및 결정 |
|---|---|---|
| Massive | Stocks Basic 2년, 5회/분. 무료 REST의 당일 데이터는 ET 자정 이전 불가; split-adjusted bars와 raw 가능, dividend-adjusted bars 미지원 | 개인 구독의 타인 표시 불가; 별도 권리 협의. 공개/친구 NO-GO |
| Alpha Vantage | 25회/일, DAILY compact 100개, full/DAILY_ADJUSTED 유료 범위. 교육/오픈소스 예외는 검증받아야 함 | 약관 §2~3 개인·사적 연구, 비양도·비재허가. 별도 서면 허가 전 NO-GO |
| Twelve Data | Basic 8 credits/분, 800/일, internal non-display. 미국 EOD는 다음 거래일 ET 자정 이후 안내. 심볼당 과금 및 최종 확정 여부 별도 | EOD 외부 배포는 Redistribution Rights 또는 별도 서면 계약. Basic으로 친구 표시 금지 |
| Finnhub | 기존 A1 기준 candle 유료. 이번 docs 본문 렌더링 불가로 현재 candle entitlement/요금 확정하지 못함 | 약관상 구독 종료시 데이터 삭제; 별도 사용 허가 미확보. NO-GO |

개별 심볼/ETF 범위, 보존 기간, 원천 피드, 실제 거래일·기업행위 품질, 파생 통계/그래프 표시·재배포 권리는 미확정. 공급자 미선정. 무료 또는 교육용 프로젝트라는 사실만으로 권리가 생기지 않는다.

## 역사 데이터 계약 (D1-B1)
- src/eod/history.ts: 외부 의존성 없는 fixture 전용 가격 커버리지. 하나의 종목·식별자 매핑 버전·USD·조정 기준/버전·원천/피드·권리 범위만 처리.
- 독립적으로 제공된 달력은 요청 범위의 ET 민간 날짜를 하루도 빠짐없이 나열. 정규장과 휴장을 명시, 세션 연쇄 및 New York 시간대 날짜 검증. 실제 시장 달력 구축/확인 완료를 의미하지 않음.
- 독립 상장 기간은 최초 거래일과 마지막 거래일(없으면 null), 종목 매핑 버전으로 표현. 범위 밖 가격은 거부, 상장 전/후는 not_listed. 상장폐지 후 청산·합병·현금정산 가정 없음.
- 누락, 미마감, 격리, 휴장, 미상장을 구분. 미래 가격/휴장 가격/다른 식별자/조정/출처/충돌 중복은 요청 차단. 정확 중복만 제거. 누락 이후 직전 가격으로 수익률을 건너뛰지 않음.
- complete는 가격 커버리지 완전성일 뿐 투자 전략 실행 가능 여부가 아님. 기업행위 연속성 미확인 시 등락률 null. raw 가격은 배당·분할 원장과 함께 처리해야 하며 split-adjusted 가격은 분할 이중 반영 금지; split_dividend_adjusted는 실제 주문/현금 배당과 혼용하지 않는다. 조정 가격 기반 총수익률과 실제 거래 재현을 분리.
- D1-B2에서 별도 기업행위 계약·시점 기준·배당 지급/재투자/세금·분할 수량·상폐 회수율 정책, 다종목 거래일 정렬 및 BT2 입력 경계 구현. 현재는 OHLC 전체/거래량, point-in-time 종목 유니버스, 실제 공급자 매핑, 실제 달력, 기업행위 자료, 총수익률 및 가격 실행 엔진 미구현.
- 최대 20,000 민간일/요청은 오프라인 입력 제한 정책이며 공급자 보장 범위가 아님. 실제 provider 및 offline 외 audience 무조건 차단.

## 참고 (APA 7, 2026-12-02 조회)
Massive. (n.d.). *Pricing*. https://massive.com/pricing

Massive. (n.d.). *On the free Basic plan, when can I pull the previous trading day's data?* https://massive.com/knowledge-base/article/on-the-free-basic-plan-when-can-i-pull-the-previous-trading-days-data

Massive. (n.d.). *How can I redistribute Massive's market data?* https://massive.com/knowledge-base/article/how-can-i-redistribute-massives-market-data

Massive. (n.d.). *Is Massive's stock data adjusted for splits or dividends?* https://massive.com/knowledge-base/article/is-massives-stock-data-adjusted-for-splits-or-dividends

Alpha Vantage. (n.d.). *API documentation*. https://www.alphavantage.co/documentation/

Alpha Vantage. (n.d.). *Customer support*. https://www.alphavantage.co/support/api-key/

Alpha Vantage. (n.d.). *Terms of service*. https://www.alphavantage.co/terms_of_service/

Twelve Data. (n.d.). *Individual pricing*. https://twelvedata.com/pricing

Twelve Data. (n.d.). *End of day (EOD) pricing market data*. https://support.twelvedata.com/en/articles/12682324-end-of-day-eod-pricing-market-data

Twelve Data. (n.d.). *US equities market data*. https://support.twelvedata.com/en/articles/9935903-us-equities-market-data

Twelve Data. (n.d.). *Terms of use*. https://twelvedata.com/terms

Finnhub. (n.d.). *Terms of service*. https://finnhub.io/terms-of-service

Finnhub. (n.d.). *Stock candles* [Documentation; current text not accessible]. https://finnhub.io/docs/api/stock-candles
