---
description: "생산 품질 대시보드 구현 작업"
---

# 작업: 생산 품질 대시보드

**입력**: [명세](spec.md), [계획](plan.md), [설계 결정](research.md),
[자료 구조](data-model.md), [연결 약속](contracts/interfaces.md), [빠른 확인](quickstart.md)

## 1. 준비

- [ ] T001 `app/package.json`, `ui/package.json`, `yarn.lock`에서 기존 워크스페이스를 유지하고 Copilot SDK 및 JSON UI 패키지 호환 버전을 확인해 고정한다.
- [ ] T002 `app/.env.example`, `app/src/config/env.ts`, `app/next.config.mjs`에 서버 전용 MES·DB·모델 설정을 연결하고 실제 토큰을 파일에 쓰지 않는다.

## 2. 공통 기반

- [ ] T003 [P] `db/init/001-schema.sql`, `db/init/002-load.sql`에서 원본 CSV를 적재한다. [자료 구조](data-model.md#배치-품질-quality_batches)의 `quality_batches.batch_id`, `quality_batches.production_volume`, `quality_batches.delivery_delay`, `quality_batches.maintenance_hours`, `quality_batches.safety_incidents`, `quality_batches.defect_status`, `quality_batches.production_cost`, `quality_batches.supplier_quality`, `quality_batches.defect_rate`, `quality_batches.quality_score`, `quality_batches.downtime_percentage`, `quality_batches.inventory_turnover`, `quality_batches.stockout_rate`, `quality_batches.worker_productivity`, `quality_batches.energy_consumption`, `quality_batches.energy_efficiency`, `quality_batches.additive_process_time`, `quality_batches.additive_material_cost`를 따른다.
- [ ] T004 [P] `scripts/generate-mes-fixture.mjs`, `mocks/api/mappings/quality-batches.json`, `mocks/api/__files/quality-batches.json`에서 같은 원본의 `GET /quality/batches` 응답을 생성한다. [자료 구조](data-model.md#배치-품질-quality_batches)의 `quality_batches.batch_id`, `quality_batches.quality_score`, `quality_batches.defect_rate`, `quality_batches.defect_status`와 일치시킨다.
- [ ] T005 `compose.yaml`, `scripts/demo.sh`에서 대역·DB 준비와 포트 3000 앱 응답을 확인하는 시연 실행을 구성한다.

## 3. US1 — 품질 현황과 위험 배치 (P1)

**독립 확인**: 네 요약값을 원본과 비교하고 위험 필터가 목록 다음 페이지에도 적용되는지 본다.

- [ ] T006 [US1] `app/src/lib/mes.ts`에서 대역 응답을 검증하고 전체 요약·위험 필터·고정 순서 페이지를 계산한다.
- [ ] T007 [US1] `app/src/app/page.tsx`, `app/src/app/error.tsx`에서 요약 카드·위험 배지·배치 표·페이지 이동과 조회 실패 안내를 기존 `ui/`로 제공한다.

## 4. US2 — 배치에 시정조치 기록 (P2)

**독립 확인**: 같은 배치에 한 번 등록하고 수정한다. 다시 열었을 때 수정 값이 남고 다른 배치에 영향을 주지 않는지 본다.

- [ ] T008 [US2] `db/init/001-schema.sql`에 [자료 구조](data-model.md#시정조치-capa_records)의 `capa_records.batch_id`, `capa_records.issue`, `capa_records.action`, `capa_records.status`를 구현한다.
- [ ] T009 [US2] `app/src/lib/capa.ts`, `app/src/app/api/capa/[batchId]/route.ts`에 배치별 조회와 한 건 갱신을 구현한다. 입력 검증은 [자료 구조](data-model.md#시정조치-capa_records)의 `capa_records.batch_id`, `capa_records.issue`, `capa_records.action`, `capa_records.status`를 따른다.
- [ ] T010 [US2] `app/src/app/capa-form.tsx`, `app/src/app/page.tsx`에서 배치별 등록·수정과 오류 시 입력 보존을 구현한다.

## 5. US3 — 품질 데이터에 질문 (P3)

**독립 확인**: 품질 집계와 표를 DB 결과와 비교하고 표를 넘겨 본다. CAPA 질문은 답하지 않고 읽기 역할도 CAPA를 읽거나 쓸 수 없는지 확인한다.

- [ ] T011 [US3] `db/init/000-readonly-role.sql`, `db/init/001-schema.sql`에서 읽기 전용 역할을 만들고 `quality_batches`에만 조회 권한을 부여한다.
- [ ] T012 [P] [US3] `app/src/lib/readonly-db.ts`, `app/src/lib/saved-queries.ts`에 정해진 매개변수 조회와 임시 ID 기반 표 페이지를 구현한다.
- [ ] T013 [P] [US3] `ui/src/components/generative-catalog/`, `ui/src/components/generative-view/`, `ui/src/components/chat-widget/`, `ui/package.json`에 카탈로그와 기존 디자인 시스템 기반 하단 챗봇을 추가한다.
- [ ] T014 [US3] `app/src/lib/ui-notes.ts`, `app/src/lib/generate-ui.ts`, `app/src/app/api/chat/route.ts`, `app/src/app/api/rows/route.ts`, `app/src/app/layout.tsx`에 질문 해석·서버 수치 채우기·범위 밖 및 오류 안내·표 페이징을 연결한다.

## 6. 시연 확인과 인계

- [ ] T015 [P] `docs/ARCHITECTURE.md`, `docs/FEATURE_MAP.md`에서 실제 설정과 화면 동작에 맞춰 계획 설명을 갱신한다.
- [ ] T016 `specs/001-production-quality/quickstart.md` 순서로 빌드·타입·린트·서비스 건강·데이터 행 수·F-01~F-04·화면 폭·챗봇 권한과 표를 확인하고 문제를 해결한다.
- [ ] T017 검증한 변경을 커밋·푸시하고 풀 리퀘스트와 `.scratch/handback.md`에 시연 방법을 적는다.

## 의존성과 병렬 작업

- 준비 → 공통 기반 → US1·US2·US3 → 시연·인계. 배치 선택 화면에 CAPA를 연결하는 T010은 T007과 T009 뒤에 한다. 챗봇 경로 연결 T014는 T011~T013 뒤에 한다. T005는 T003·T004 뒤에 실행한다.
- **US1**: MES 응답(T004)과 DB 적재(T003)를 나란히 준비한 뒤 대시보드를 연결한다.
- **US2**: US1 화면 작업과 별도로 저장 테이블·경로를 준비한 뒤 배치 화면에 붙인다.
- **US3**: 권한 설계 후 조회 서버(T012)와 디자인 블록(T013)을 나란히 준비한다.

## 구현 순서

첫 동작 단위는 US1이다. 원본과 비교한 다음 US2 저장·수정, US3 숫자·표 순으로 확인한다.
업무 범위 전체를 한 번에 시연한다. 별도 테스트 모음은 추가하지 않는다.
