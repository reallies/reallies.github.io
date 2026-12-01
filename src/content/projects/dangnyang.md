---
slug: "dangnyang"
order: 3
live: false
spark: false
meta: "2026.03 · 멋쟁이사자처럼 부트캠프 · 7인 · 서브리드 · AI 코딩으로 구현"
kind: "반려동물 동반 시설 탐색 서비스"
summary: "서브리드로 사용자 행동을 5단 퍼널로 정의하고, Streamlit 분석 대시보드와 React·Vite·TypeScript 화면 구현을 맡았습니다."
result: "어디서 이탈하는지 보이는 측정 체계 구축"
resultNote: ""
caveat: "측정 체계 구현 · 운영 실측치 아님"
name: "댕냥여지도"
links: [{"label":"시연 영상","url":"https://youtu.be/vLeeBJN0WdA"},{"label":"데이터 분석 대시보드","url":"https://youtu.be/A5QiMEJ4ZE8"}]
linksNote: "대시보드 영상의 수치는 샘플 데이터입니다. 레포는 비공개이며 코드는 요청 시 공유합니다."
tags: ["웹사이트 개발","데이터","데이터 분석","Frontend","PM","팀프로젝트"]
---


## 문제

제품 정의서에서는 ① 검색→상세 진입 병목, ② 동반 조건이 상단에 드러나지 않아 같은 시설을 반복 조회하는 문제를 가설로 세웠다. "어디서, 왜 이탈하는가"를 데이터로 보이게 만드는 것이 과제였다.

팀 브레인스토밍에서 먼저 **반려동물**이라는 테마를 정했다. 이후 조사는 그 테마 안에서 어떤 문제를 풀고 어떤 탐색 구조를 만들지 좁히는 데 사용했다.

## 조사·기획

사전조사 문서 「주제 선정 이유 + 자료조사」를 작성했다. 자료는 시장 규모, 문제 사례, 사용자 페르소나, 시장조사 요약의 네 부분으로 구성했다.

시장 규모에는 KB금융 2025 반려동물 보고서와 농식품부 2024 양육 실태조사를 인용했다. 반려인 1,546만 명이라는 외부 자료도 함께 정리했다. 이 수치는 시장을 설명하는 조사 자료로만 사용했다.

보도 사례와 공공 데이터 설명에서는 네 가지 문제를 모았다. 안내와 달리 현장에서 입장을 거부당하는 정보 불일치, 동반 가능한 식당 부족, 시설별 입장 조건의 불투명함, 공공 데이터의 한계였다.

사용 상황을 구체화하려고 사용자 페르소나 3명을 만들었다. 이어 시장 기회·핵심 문제·기회 공백·서비스 방향을 한 표로 정리했다.

조사에서 잡은 기회 공백은 명확했다. 공공 데이터는 부정확하고 부분적이며, 민간 서비스는 조건 필터링을 지원하지 않았다. 그래서 체중·견종 같은 내 반려동물 조건으로 실제 입장 가능한 시설을 찾는 방향을 검토했다.


<figure class="cfig pfig"><div class="cscope"><div class="sc"><b>공공 데이터</b><span>사람이 입력한 자료 · 일부 오류 명시</span><span>관광지·숙박·음식점 범주만</span></div><div class="sc"><b>민간 서비스</b><span>반려동물 조건으로 거르지 못함</span><span>운영 정책은 수시로 바뀜</span></div><div class="sc out"><b>기회 공백 → 방향</b><span>정확하면서 조건으로 거르는 정보가 없음</span><span>체중·견종 조건으로 실제 입장 가능한 시설 탐색</span></div></div><div class="fpart"><p class="btitle">문제 근거 문서의 페르소나 3명</p><div class="cscope"><div class="sc"><b>29세 직장인</b><span>말티즈 3kg</span></div><div class="sc"><b>36세 기혼</b><span>골든리트리버 28kg</span></div><div class="sc"><b>58세 자영업</b><span>시추 5kg</span></div><div class="sc out"><b>공통 불편</b><span>헛걸음</span><span>가기 전 전화 확인</span><span>내 반려동물 조건으로 거르고 싶음</span></div></div></div><ol class="ctl" style="grid-template-columns:repeat(5, minmax(0, 1fr));--n:5"><li class=""><b>테마</b><span>반려동물</span><span>팀 브레인스토밍</span></li><li class=""><b>자료조사</b><span>보도 사례 · 입장 조건</span><span>공공 데이터 확인</span></li><li class=""><b>방향 제안</b><span>조건으로 찾는 탐색</span><span>페르소나 3명</span></li><li class=" end"><b>팀 합의</b><i class="ctd">03.08</i><span>MVP 범위 포함</span></li><li class=""><b>지표</b><span>상세 진입률</span><span>검색 → 상세</span></li></ol></figure>

## 내린 결정

- **조건 기반 탐색을 MVP 범위에 넣었다**\
  조사에서 좁힌 방향은 3월 8일 팀 회의 합의로 이어졌다. 팀은 **조건 기반 탐색 구조를 MVP 범위에 넣는 것**으로 합의했다.
- **측정을 5단 퍼널과 지표로 정의했다**\
  사용자 행동을 5단 퍼널로 정의했다. 단계별 전환율 외에 루프 완주율과 재사용 지수를 수식으로 설계했다. 루프 완주율은 검색한 사람 중 방문의향 행동까지 간 비율로 정의했고, 재사용 지수는 사용자당 평균 루프 반복 횟수로 두었다.

`검색 → 상세 → 조건 확인 → 방문의향 → 재방문`

<details>
<summary>설계 단계의 목표값 보기 · 실측 아님</summary>

검증 기준으로 아래 목표값도 정했다.

- 검색→상세 ≥25%
- 상세→조건 확인 ≥50%
- 조건 확인→방문의향 ≥30%
- 재탐색률 ≤40%
- 루프 완주율 ≥0.5
- 재사용 지수 ≥0.3
- 이벤트 수집률 ≥95%

이 값들은 실제 달성 수치가 아니라 설계 단계에서 정한 **목표값**이다.

목표값의 설정 근거와 실제 달성 여부는 이 페이지에서 검증하지 않았다.

</details>


<figure class="cfig pfig"><p class="ftitle">5단 퍼널</p><div class="cflow"><div class="fbox"><b>검색</b></div><span class="farr" aria-hidden="true"><em>≥25%</em><i>→</i></span><div class="fbox"><b>상세</b></div><span class="farr" aria-hidden="true"><em>≥50%</em><i>→</i></span><div class="fbox"><b>조건 확인</b></div><span class="farr" aria-hidden="true"><em>≥30%</em><i>→</i></span><div class="fbox hi"><b>방문의향</b></div><span class="farr" aria-hidden="true"><i>→</i></span><div class="fbox"><b>재방문</b></div></div><figcaption class="fcap">화살표의 값 = 설계 단계에서 정한 목표값(실측 아님)</figcaption></figure>

## 직접 만든 것

<details>
<summary>구현 범위와 기술 상세</summary>

### 데이터 분석

- **퍼널 분석 지표 정의**: 단계별 전환율과 재탐색률·루프 완주율·재사용 지수를 정의했다.
- **Streamlit 분석 대시보드**: pandas와 Plotly로 퍼널·전환율·재탐색률·루프 완주율을 시각화했다. `streamlit_app.py`로 구현했다.
- 대시보드에 사용한 수치는 샘플 데이터이며 실제 서비스 실측값으로 해석하지 않았다.
- 이벤트 스키마와 SQL 분석 쿼리는 분석을 맡은 팀원이 작성했다. 대시보드는 그 구조에서 산출되는 값을 확인할 수 있게 만들었다.

### 프론트엔드

React·Vite·TypeScript 모노레포에서 화면 구현을 맡았다. 구조는 `apps/web`·`apps/api`·`packages/shared`로 나뉘었다.

구현 화면은 home, main(검색), detail(+review), saved(저장)였다.

### 기술 스택

| 구분 | 기술 |
| --- | --- |
| 데이터 분석 | **Python · Streamlit · pandas · Plotly · MySQL 8(SQL 분석 쿼리)** |
| Frontend | **React · Vite · TypeScript** (모노레포) |
| 데이터 모델 | event_logs 중심 이벤트 스키마 |

</details>


<figure class="cfig pfig"><p class="gsrc">시연 영상 화면</p><div class="gal"><div class="gtrack" tabindex="0" aria-label="화면 — 옆으로 넘겨 보기"><figure class="gitem"><img src="/img/dangnyang-6.jpg" width="1280" height="720" alt="검색 · 상세 필터와 지도" loading="eager" decoding="async"><figcaption>검색 · 상세 필터와 지도</figcaption></figure><figure class="gitem"><img src="/img/dangnyang-14.jpg" width="1280" height="720" alt="시설 상세" loading="lazy" decoding="async"><figcaption>시설 상세</figcaption></figure></div><div class="gnav"><button type="button" data-dir="-1" aria-label="이전 화면">←</button><span class="gcount mono"><b>1</b> / 2</span><button type="button" data-dir="1" aria-label="다음 화면">→</button></div></div></figure>

## 결과

사전조사에서 정리한 조건 기반 탐색 방향이 3월 8일 회의에서 MVP 범위에 포함됐다. 이후 사용자 행동을 5단 퍼널로 정의하고 측정 기준을 수식과 목표값으로 구체화했다.

퍼널·전환율·재탐색률·루프 완주율을 확인할 수 있는 Streamlit 대시보드를 구현했다.

프론트에서는 검색·상세·리뷰·저장 화면을 구현했다.

## 역할 구분

<details>
<summary>영역별 역할 상세</summary>

7인 팀에서 **무엇을 잴지 정하고, 그것을 잴 수 있게 만드는 일**을 맡았다.

| 영역 | 내가 맡은 것 | 팀 |
| --- | --- | --- |
| 사전조사 | 「주제 선정 이유 + 자료조사」 작성 · 시장·문제 사례·페르소나·기회 공백 정리 | 반려동물 테마는 조사 전 팀 브레인스토밍에서 결정 |
| 서비스 방향 | 조건 기반 탐색 방향 조사·구체화 | 3월 8일 회의에서 MVP 포함을 팀이 합의 |
| 지표 정의 | 사용자 행동을 5단 퍼널로 정의, 단계별 전환율·루프 완주율 수식 설계 (문제 정의서·결정 로그 저자) | 기획 논의는 7인 공동 |
| **측정 구현** | **Streamlit 대시보드**를 직접 구현 | event 스키마와 쿼리는 분석 담당 팀원 몫 |
| 프론트 | React·Vite·TypeScript 모노레포 화면 구현 주도 | 프론트 1인과 공동 |
| 서비스 기획·디자인 | — | 팀원 분담 |

</details>

## 배운 점

대시보드를 맡으며 지표 정의와 실제 산출 과정이 이어져야 한다는 점을 확인했다. **데이터로 의사결정을 하려면 지표 정의와 측정 과정이 연결돼야 한다.** 다음 프로젝트에서는 이벤트 로깅 → 지표 산출 → 대시보드를 한 줄로 이어서 구현했다.