# 자료 구조

## 배치 품질 (`quality_batches`)

- [원본 CSV](../../data/manufacturing_defect_dataset.csv)의 17개 열을 순서대로 적재한다. 비어 있는 셀은 없었다. 원본 필드는 모두 `NOT NULL`이다.
- 정수 필드: `production_volume`, `delivery_delay`, `maintenance_hours`, `safety_incidents`, `defect_status`.
- 소수 값을 보존하는 수치 필드: `production_cost`, `supplier_quality`, `defect_rate`, `quality_score`, `downtime_percentage`, `inventory_turnover`, `stockout_rate`, `worker_productivity`, `energy_consumption`, `energy_efficiency`, `additive_process_time`, `additive_material_cost`.
- 파일 순서를 보존하는 1부터 시작하는 번호로 `BATCH-0001` 형태의 `batch_id`를 생성한다. CSV에 없는 배치 번호·날짜·라인을 원본 값으로 취급하지 않는다.
- `defect_status`는 `0`(위험 아님) 또는 `1`(위험). `quality_score`는 원본 점수, `defect_rate`는 백분율로 읽을 값이다. 집계는 원본 정밀도로 계산하고 결과만 두 자리로 표시한다.
- MES 대역이 화면에 제공하는 배치 필드는 `batchId`, `qualityScore`, `defectRate`, `defectStatus`다. 챗봇이 해석하는 지표와 단위에 관한 설명은 `app/src/lib/ui-notes.ts`에 둔다.

## 시정조치 (`capa_records`)

- `batch_id`: 배치 품질의 키에 연결되는 기본 키. 기록이 없으면 0건, 등록하면 최대 1건이다.
- `issue`, `action`: 공백만으로 저장할 수 없는 문제·조치 내용.
- `status`: `registered`, `in_progress`, `completed`에 각각 등록·진행·완료를 표시한다. 세 상태 중 하나로 수정할 수 있다. 별도의 승인이나 전이 제한은 넣지 않는다.
- 서버는 존재하는 배치에서만 등록·수정을 허용한다. 저장이 성공하기 전에는 화면에서 성공으로 표시하지 않는다.
