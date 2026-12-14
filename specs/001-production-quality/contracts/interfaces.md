# 화면과 연결 약속

| 화면 또는 요청 | 입력 | 정상 결과 |
|---|---|---|
| `GET /` | `risk=1`(선택), `page`(1부터) | 요약과 해당 페이지의 배치. 위험 필터는 다음 페이지에도 유지되며 요약은 전체 기준 |
| MES 대역 `GET /quality/batches` | 없음 | `batches` 배열: `batchId`, `qualityScore`, `defectRate`, `defectStatus`. 앱 서버가 검증하고 필터·페이지 적용 |
| `GET /api/capa/{batchId}` | 유효한 배치 번호 | `record`에 해당 기록 또는 아직 등록하지 않은 경우 `null` |
| `PUT /api/capa/{batchId}` | `issue`, `action`, `status` | 반영된 한 건의 `record` |
| `POST /api/chat` | `question`, 최근 질문 `history` | 검증된 답변 블록 명세. 수치는 서버 DB 조회 결과를 사용하고 표에는 조회 ID만 포함 |
| `GET /api/rows?id=…&page=…` | 서버가 발급한 조회 ID, 0부터 시작하는 페이지 | `rows`, `total`, `page`. 페이지당 20행 |

잘못된 배치 번호·입력에는 400, 존재하지 않는 배치 또는 만료된 조회 ID에는 404를
반환한다. 대역·DB 오류는 빈 데이터로 바꾸지 않는다. 앱이 지원 범위 밖 질문으로
판단하면 이유를 표시하고 DB 조회를 실행하지 않는다. Copilot 화면 배치가 실패하면
응답에 안내를 포함하고 앱이 검증된 DB 결과를 기본 형식으로 표시한다.
