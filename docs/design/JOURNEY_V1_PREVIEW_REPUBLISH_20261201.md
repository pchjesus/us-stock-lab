# Journey v1 미리보기 재배포 체크포인트 — 2026-12-01

이 파일은 승인되지 않은 새 UI를 운영 `main`에 병합하지 않고 기존 GitHub Pages 호스팅 워크플로를 다시 실행하기 위한 **운영 메타데이터**다.

- 운영 기본 사이트: https://pchjesus.github.io/us-stock-lab/
- 실험 기능 브랜치: `design/journey-roles-v1-20261201`
- 검토용 PR: https://github.com/pchjesus/us-stock-lab/pull/54 (Draft, 운영 기능코드 미병합)
- 시연 URL: https://pchjesus.github.io/us-stock-lab/preview/ui-v3-journey/?journeyLab=1#home
- 동선: 위 주소에서 #home → #portfolio → #portfolio/analysis, 필요하면 #backtest.
- 제작 문서/장기 로드맵: `docs/design/JOURNEY_ROLES_V1_AND_LONG_TERM_ROADMAP_20261201.md` (실험 브랜치에 위치)

## 시각 회귀 변경사항
초기 CI에서 기능 및 크기 검사는 일부 통과했지만 실제 캡처에서 글로벌 `aside` CSS 충돌과 분석 원형 차트 스타일 미적용을 발견하여 패널 래퍼를 수정했다. 이후 390px 모바일 지수는 3열에서 1열로 변경하여 가격 숫자 줄바꿈을 방지하고, 모바일 포트폴리오 관리 화면의 기본 표시를 카드형으로 조정했다. 사용자가 직접 목록으로 전환하면 사용자 선호가 유지된다.

## 배포 보호
- 이 PR에서는 문서 파일 한 개만 main에 추가. 금융 엔진·계좌·원장·시세·인증·RLS·배포된 운영 UI 소스는 수정하지 않는다.
- 기존 `.github/workflows/journey-roles-preview-from-main.yml`은 새 실험 브랜치 정적 빌드를 `/preview/ui-v3-journey/`에 추가하고 운영 root·과거 시안 subpath를 모두 다시 패키징한다.
- 이 문서만으로 새 기능의 완성·실제 시세·자동 매매 가능을 주장하지 않는다. 사용자 피드백과 최종 전체 회귀 QA 확인 전 기능 PR은 Draft 유지한다.
