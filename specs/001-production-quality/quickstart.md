# 구현 후 빠른 확인

1. 저장소의 Codespace에서 `bash scripts/demo.sh`를 실행한다. `docker compose ps`로
   서비스 상태를 보고 `curl -fsS http://localhost:8080/quality/batches`로 대역 응답을 확인한다.
   `yarn build`, `yarn check-types`, `yarn lint`를 실행한다.
2. `docker compose exec -T db psql -U app -d app`으로 `quality_batches`를 확인한다.
   3,240행, `defect_status=1` 2,723행, `avg(quality_score)` 80.13,
   `avg(defect_rate)` 2.75(둘 다 두 자리 표시)가 기준이다.
3. 포트 3000에서 F-01의 네 요약값을 확인한다. F-02 위험 필터를 누르고 다음 페이지로
   이동해 모두 위험인지 확인한다. 1280px·390px에서 목록·입력창·챗봇을 조작할 수 있어야 한다.
4. F-03에서 `BATCH-0001`의 CAPA를 등록한 뒤 내용을 바꾸고 진행으로 저장한다.
   새로 열어 수정 값이 남는지, 다른 배치에 같은 기록이 생기지 않았는지 확인한다.
5. F-04에서 “위험 배치는 몇 개?”와 “불량률이 높은 순으로 배치를 보여 줘”를
   `/api/chat`에 보낸다. 각각 2,723과 불량률 내림차순 표(첫 배치 `BATCH-0424`)를
   기대한다. `/api/rows`에서 표의 두 번째 페이지를 읽고 `psql` 정렬 결과와 비교한다.
   CAPA 질문을 거절하는지, `app_readonly`로 품질 조회는 되지만 CAPA 조회와 쓰기는 거부되는지 확인한다.
