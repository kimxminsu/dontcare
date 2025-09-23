# 크롤링 API 명세서

## 1. 뉴스 크롤링 실행 및 조회 API

**Endpoint:** `GET /crawlings/news/`  
**설명:** 네이버 API를 통해 "오늘의 증권" 뉴스를 크롤링하거나 저장된 뉴스를 조회합니다.  
**인증:** JWT Bearer Token 필요  
**Rate Limit:** 5회/분 (IP 기준)

### Request

| key | 설명 | value 타입 | 옵션 | Nullable | 예시 |
| --- | --- | --- | --- | --- | --- |
| action | 수행할 작업 | string | crawl, list | N | crawl |
| display | 크롤링 시 가져올 뉴스 개수 | integer | 1-100 | N | 20 |
| start | 크롤링 시 검색 시작 위치 | integer | 1-1000 | N | 1 |
| sort | 크롤링 시 정렬 방식 | string | sim, date | N | date |
| page | 조회 시 페이지 번호 | integer | 1 이상 | N | 1 |
| page_size | 조회 시 페이지당 개수 | integer | 1-100 | N | 20 |

**Query parameter**
- `action`: 기본값 "crawl"
- `display`: 기본값 10
- `start`: 기본값 1
- `sort`: 기본값 "sim"
- `page`: 기본값 1 (action=list일 때만 사용)
- `page_size`: 기본값 20 (action=list일 때만 사용)

### Response

#### 크롤링 성공 응답 (action=crawl)

| key | 설명 | value 타입 | 옵션 | Nullable | 예시 |
| --- | --- | --- | --- | --- | --- |
| success | 요청 성공 여부 | boolean | true, false | N | true |
| action | 수행된 작업 | string | crawl, list | N | crawl |
| total_found | 검색된 전체 뉴스 개수 | integer | - | N | 150 |
| total_crawled | 크롤링된 뉴스 개수 | integer | - | N | 20 |
| total_saved | 저장된 뉴스 개수 | integer | - | N | 18 |
| duplicate_count | 중복 제거된 뉴스 개수 | integer | - | N | 2 |
| items | 저장된 뉴스 목록 | array | - | N | [] |
| log_id | 크롤링 로그 ID | integer | - | N | 456 |

#### 뉴스 목록 조회 응답 (action=list)

| key | 설명 | value 타입 | 옵션 | Nullable | 예시 |
| --- | --- | --- | --- | --- | --- |
| success | 요청 성공 여부 | boolean | true, false | N | true |
| action | 수행된 작업 | string | crawl, list | N | list |
| total_count | 전체 뉴스 개수 | integer | - | N | 1500 |
| page | 현재 페이지 번호 | integer | - | N | 1 |
| page_size | 페이지당 개수 | integer | - | N | 20 |
| has_next | 다음 페이지 존재 여부 | boolean | true, false | N | true |
| items | 뉴스 목록 | array | - | N | [] |

#### 뉴스 아이템 구조 (items 내부 객체)

| key | 설명 | value 타입 | 옵션 | Nullable | 예시 |
| --- | --- | --- | --- | --- | --- |
| id | 뉴스 ID | integer | - | N | 123 |
| title | 뉴스 제목 | string | - | N | "오늘의 증권시장 동향" |
| description | 뉴스 요약 | string | - | N | "증권시장이 상승세를..." |
| link | 네이버 뉴스 링크 | string | - | N | "https://news.naver.com/..." |
| original_link | 원본 언론사 링크 | string | - | Y | "https://www.chosun.com/..." |
| pub_date | 발행일시 | string | - | N | "Mon, 23 Sep 2025 10:30:00 +0900" |
| publisher | 발행처 | string | - | Y | "조선일보" |
| created_at | 생성일시 | string | - | N | "2025-09-23T10:35:00.123456Z" |
| updated_at | 수정일시 | string | - | N | "2025-09-23T10:35:00.123456Z" |

**Example**

```json
// 크롤링 실행 응답 (action=crawl)
{
    "success": true,
    "action": "crawl",
    "total_found": 150,
    "total_crawled": 20,
    "total_saved": 18,
    "duplicate_count": 2,
    "items": [
        {
            "id": 123,
            "title": "오늘의 증권시장 동향",
            "description": "증권시장이 상승세를 보이고 있습니다...",
            "link": "https://news.naver.com/main/read.nhn?mode=LSD&mid=sec&sid1=101&oid=001&aid=0012345678",
            "original_link": "https://www.chosun.com/economy/stock/2025/09/23/...",
            "pub_date": "Mon, 23 Sep 2025 10:30:00 +0900",
            "publisher": "조선일보",
            "created_at": "2025-09-23T10:35:00.123456Z",
            "updated_at": "2025-09-23T10:35:00.123456Z"
        }
    ],
    "log_id": 456
}

// 뉴스 목록 조회 응답 (action=list)
{
    "success": true,
    "action": "list",
    "total_count": 1500,
    "page": 1,
    "page_size": 20,
    "has_next": true,
    "items": [
        {
            "id": 123,
            "title": "오늘의 증권시장 동향",
            "description": "증권시장이 상승세를 보이고 있습니다...",
            "link": "https://news.naver.com/main/read.nhn?mode=LSD&mid=sec&sid1=101&oid=001&aid=0012345678",
            "original_link": "https://www.chosun.com/economy/stock/2025/09/23/...",
            "pub_date": "Mon, 23 Sep 2025 10:30:00 +0900",
            "publisher": "조선일보",
            "created_at": "2025-09-23T10:35:00.123456Z",
            "updated_at": "2025-09-23T10:35:00.123456Z"
        }
    ]
}
```

### Status

| status | response content |
| --- | --- |
| 200 | 요청 성공 |
| 400 | 잘못된 요청 파라미터 |
| 401 | 인증 실패 (JWT 토큰 누락 또는 만료) |
| 403 | 권한 없음 |
| 429 | Rate Limit 초과 (5회/분) |
| 500 | 서버 내부 오류 (API 키 설정 오류 등) |

---

## 2. 뉴스 크롤링 실행 및 조회 API (POST)

**Endpoint:** `POST /crawlings/news/`  
**설명:** JSON 형태로 크롤링 조건을 받아 뉴스를 크롤링하거나 조회합니다.  
**인증:** JWT Bearer Token 필요  
**Rate Limit:** 5회/분 (IP 기준)

### Request

| key | 설명 | value 타입 | 옵션 | Nullable | 예시 |
| --- | --- | --- | --- | --- | --- |
| action | 수행할 작업 | string | crawl, list | N | crawl |
| display | 크롤링 시 가져올 뉴스 개수 | integer | 1-100 | N | 20 |
| start | 크롤링 시 검색 시작 위치 | integer | 1-1000 | N | 1 |
| sort | 크롤링 시 정렬 방식 | string | sim, date | N | date |
| page | 조회 시 페이지 번호 | integer | 1 이상 | N | 1 |
| page_size | 조회 시 페이지당 개수 | integer | 1-100 | N | 20 |

**Request Body (JSON)**

### Response

**GET 요청과 동일한 응답 구조**

**Example**

```json
// 요청 예시
{
    "action": "crawl",
    "display": 50,
    "start": 1,
    "sort": "date"
}

// 응답 예시 (GET과 동일)
{
    "success": true,
    "action": "crawl",
    "total_found": 200,
    "total_crawled": 50,
    "total_saved": 45,
    "duplicate_count": 5,
    "items": [...],
    "log_id": 789
}
```

### Status

| status | response content |
| --- | --- |
| 200 | 요청 성공 |
| 400 | 잘못된 요청 파라미터 또는 JSON 형식 오류 |
| 401 | 인증 실패 (JWT 토큰 누락 또는 만료) |
| 403 | 권한 없음 |
| 429 | Rate Limit 초과 (5회/분) |
| 500 | 서버 내부 오류 (API 키 설정 오류 등) |

---

## 3. 에러 응답 구조

### Error Response

| key | 설명 | value 타입 | 옵션 | Nullable | 예시 |
| --- | --- | --- | --- | --- | --- |
| success | 요청 성공 여부 | boolean | false | N | false |
| error | 오류 유형 | string | - | N | "입력 파라미터 오류" |
| message | 상세 오류 메시지 | string | - | N | "display 값은 1 이상이어야 합니다." |
| details | 세부 오류 정보 | object | - | Y | {"display": ["이 값이 100 이하인지 확인하십시오."]} |
| log_id | 크롤링 로그 ID | integer | - | Y | 123 |

**Example**

```json
{
    "success": false,
    "error": "입력 파라미터 오류",
    "message": "display 값은 1 이상 100 이하여야 합니다.",
    "details": {
        "display": ["이 값이 100 이하인지 확인하십시오."]
    }
}
```

---

## 4. 사용 예시

### 크롤링 실행 (GET)
```bash
curl -X GET "http://localhost:8000/crawlings/news/?action=crawl&display=20&sort=date" \
     -H "Authorization: Bearer your_jwt_token"
```

### 뉴스 목록 조회 (GET)
```bash
curl -X GET "http://localhost:8000/crawlings/news/?action=list&page=2&page_size=10" \
     -H "Authorization: Bearer your_jwt_token"
```

### 크롤링 실행 (POST)
```bash
curl -X POST "http://localhost:8000/crawlings/news/" \
     -H "Authorization: Bearer your_jwt_token" \
     -H "Content-Type: application/json" \
     -d '{"action": "crawl", "display": 30, "sort": "sim"}'
```