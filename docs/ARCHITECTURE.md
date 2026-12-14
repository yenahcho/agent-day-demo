# 구성

기존 Codespace 뼈대에 아래 기능을 추가할 계획이다. 아직 대시보드 기능은 구현하지 않았다.

## 스택
- Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1 (기존 고정 버전)
- 화면은 `ui/` 디자인 라이브러리(`@repo/ui`). 챗봇용 Copilot SDK와 JSON UI 패키지는 구현 시 확인한 설치 버전을 고정한다.
- yarn workspaces: `app/`, `ui/`

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 데이터 파일(시작할 때 DB로 적재) |
| `db/init/` | DB 테이블 정의·적재 SQL |
| `mocks/api/` | WireMock 매핑(외부 API mock) |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | mock DB | |
| api | wiremock/wiremock:3.13.2 | 8080 | 파일에서 만든 MES 대역 | 실제 MES 연결은 이번 범위 밖 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | postgres://app:app@localhost:5432/app | DB |
| API_BASE_URL | http://localhost:8080 | 품질 화면이 읽는 MES 대역 |
| READONLY_DATABASE_URL (계획) | postgres://app_readonly:app_readonly@localhost:5432/app | 챗봇의 품질 전용 연결 |
| GENERATIVE_UI_MODEL (계획) | Codespace에서 사용할 수 있는 모델로 지정 | 질문을 이해하고 답변 형태를 고르는 모델 |
| COPILOT_GITHUB_TOKEN (계획) | Codespace 비밀 설정 사용, 예시 값 없음 | 모델 접근 키. `GITHUB_TOKEN`은 권한이 있을 때만 대체 |

## 실행
`bash scripts/demo.sh` → 포트 3000
