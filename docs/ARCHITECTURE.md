# 구성

Codespace에서 실행하는 한국어 생산 품질 시제품이다.

## 스택
- Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1 (기존 고정 버전)
- 화면은 `ui/` 디자인 라이브러리(`@repo/ui`). 챗봇 답변 화면은 `@github/copilot-sdk` 1.0.34와 `@json-render/core`·`@json-render/react` 0.24.0을 사용한다.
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
| db | postgres:17.12 | 5432 (내부) | 원본 품질 행과 시정조치 저장. `quality-db`에 보존 | |
| api | wiremock/wiremock:3.13.2 | 8080 (내부) | 파일에서 만든 MES 대역 | 실제 MES 연결은 이번 범위 밖 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | postgres://app:app@localhost:5432/app | DB |
| API_BASE_URL | http://localhost:8080 | 품질 화면이 읽는 MES 대역 |
| READONLY_DATABASE_URL | postgres://app_readonly:app_readonly@localhost:5432/app | 챗봇의 품질 전용 연결. CAPA 읽기나 데이터 쓰기 권한 없음 |
| GENERATIVE_UI_MODEL | `claude-haiku-5.5` | 답변을 배치하는 Copilot 모델 |
| COPILOT_GITHUB_TOKEN | Codespace 비밀 설정 사용, 예시 값 없음 | 모델 접근 키. `GITHUB_TOKEN`은 권한이 있을 때만 대체 |

`app/.env.example`의 접속 값과 `compose.yaml`의 DB 계정은 연습용이다.
질문과 최근 여섯 질문은 앱 안에서 해석한다. 배치 수, 평균, 위험 여부와 품질 점수·불량률 조건,
배치 번호 및 정렬을 지원한다. Copilot에는 화면 조각의 이름만 보내고 질문 원문·조회값·CAPA는 보내지
않는다. 모델을 쓸 수 없으면 안내와 함께 기본 형식으로 같은 조회 결과를 보여 준다. 표는 20행씩 표시하며
표 번호는 15분 뒤 또는 앱을 다시 시작하면 만료된다.

## 실행
`bash scripts/demo.sh` → Codespace의 비공개 포트 3000. 실행 기록은 `.scratch/app.log`에 남는다.
원본 파일을 바꿀 때는 `node scripts/generate-mes-fixture.mjs`로 대역 응답을 다시 만든다.
DB 원본 적재는 새 볼륨에서만 실행되므로 이미 시정조치가 있는 볼륨은 임의로 지우지 않는다.
