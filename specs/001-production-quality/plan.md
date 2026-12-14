# 구현 계획: 생산 품질 대시보드

**브랜치**: `proto/production-quality` | **날짜**: 2026-12-14 | **명세**: [spec.md](spec.md)

## 요약

기존 Codespace 앱에 한국어 대시보드를 추가한다. 화면은 WireMock의 MES 응답으로
요약과 배치 목록을 표시한다. Postgres에 배치별 CAPA 한 건을 남긴다. 오른쪽 아래
챗봇은 앱 안에서 품질 질문의 의도를 판별하고, 품질 전용 읽기 연결로 숫자·표를 만든다.
Copilot에는 질문이나 조회값 없이 답변 블록의 배치만 요청한다.

## 기술 환경

| 항목 | 계획 |
|---|---|
| 언어·의존성 | Node.js 22 이상, TypeScript 6.0.3, Next.js 16.5.1 App Router, React 19.3.1, `pg` 8.23.1, 기존 `@repo/ui`. Copilot SDK와 JSON UI 패키지 설치 시 고정 |
| 데이터·대역 | Postgres 17.12, WireMock 3.13.2, 원본 CSV 한 개(3,240행), CAPA 최대 배치당 한 건 |
| 실행 | 이 저장소의 Codespace, `bash scripts/demo.sh`, 첫 전달 포트 3000 |
| 화면 선택 | 제목 한 개, 네 개의 요약 카드, 배치 번호 순 페이지(20행)와 위험 필터, 배치를 선택하면 CAPA 입력창. 한국어 레이블과 소수 둘째 자리 표시. 1280px·390px에서 주요 조작을 가리지 않음 |
| 오류 처리 | 조회 실패를 0건으로 표시하지 않고 재시도 제공. 저장 실패 시 입력 유지. 지원하지 않는 챗봇 질문이나 서비스 오류에는 해당 이유를 안내 |
| 검증 | 별도 테스트 모음 없이 빌드·타입·린트, `psql`, `curl`과 사용 가능한 브라우저로 [빠른 확인](quickstart.md) 수행 |

## 헌장 점검

| 원칙 | 설계 전·후 점검 |
|---|---|
| 승인 후 한 번에 구현 | 기준을 명세에 반영했다. 승인 전에는 계획 자료만 커밋한다. |
| 외부 업무 시스템 대역 | 실제 MES 연결 대신 WireMock. 화면과 챗봇 모두 같은 CSV를 기준으로 한다. |
| 디자인 시스템 | 기존 `ui/`의 카드·표·버튼·폼을 재사용하고, 빠진 챗봇 블록을 `ui/`에 추가한다. |
| 시연 검증 | F-01~F-04, 두 화면 폭, CAPA 지속 저장, 챗봇 품질 전용 권한을 검증한다. |

## 프로젝트 구조

| 경로 | 책임 |
|---|---|
| `specs/001-production-quality/` | 명세, [설계 결정](research.md), [자료 구조](data-model.md), [인터페이스](contracts/interfaces.md), [빠른 확인](quickstart.md), 작업 목록 |
| `data/`, `db/init/` | 원본 CSV, PostgreSQL 권한·테이블·적재 |
| `mocks/api/`, `scripts/generate-mes-fixture.mjs` | 같은 CSV로 생성하는 MES 응답과 WireMock 매핑 |
| `app/src/app/`, `app/src/lib/`, `app/src/config/` | 대시보드·API, MES 연결·CAPA·읽기 전용 챗봇 처리, 환경 설정 |
| `ui/src/components/` | 기존 디자인 시스템 및 챗봇에 필요한 블록 |
| `compose.yaml`, `scripts/demo.sh`, `app/.env.example` | 서비스 설정, 실행, 예시 환경 변수 |

기존 `app/`과 `ui/` 워크스페이스를 확장한다. 새 프런트엔드나 별도 데이터 서비스는 추가하지 않는다.
