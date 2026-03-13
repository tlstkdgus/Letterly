# Letterly

AI 기반 맞춤형 자기소개서 생성 서비스. 기업 분석부터 자소서 작성, AI 피드백까지 한 흐름으로.

---

## 주요 기능

- **기업 분석** — 기업명·직무 또는 채용공고 URL 입력 → Claude web_search로 기업 정보, 인재상, 핵심가치, 어필 포인트 자동 분석
- **자소서 생성** — 분석된 기업 데이터 + 이력서 기반으로 문항별 맞춤 초안 생성
- **다중 문항 지원** — 문항을 여러 개 추가하고 각각 독립적으로 생성·관리
- **AI 피드백** — 논리성·구체성·차별성·기업 적합도·가독성 5개 항목 점수 + 강점/개선사항 제공
- **채용공고 파싱** — URL 입력 시 기업명·직무·주요업무·자격요건 자동 추출

---

## 기술 스택

| 항목 | 기술 |
|------|------|
| 프레임워크 | Next.js 15 (App Router) |
| 언어 | TypeScript |
| AI (기업 분석·자소서 생성·피드백) | Claude Sonnet (`claude-sonnet-4-5`) + web_search |
| 데이터베이스 | Supabase (PostgreSQL) |
| 스타일링 | Tailwind CSS |

---

## 시작하기

### 1. 환경 변수 설정

`.env.local` 파일을 생성하고 아래 값을 입력하세요:

```env
ANTHROPIC_API_KEY=sk-ant-...        # console.anthropic.com
GEMINI_API_KEY=AIza...              # aistudio.google.com (현재 미사용)
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 2. Supabase 테이블 생성

Supabase SQL Editor에서 실행:

```sql
create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  analysis jsonb,
  created_at timestamptz default now()
);

create table coverletters (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id),
  question text,
  char_limit int,
  draft jsonb,
  feedback jsonb,
  status text default 'draft',
  created_at timestamptz default now()
);
```

### 3. 의존성 설치 및 실행

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) 접속

---

## 사용 흐름

1. **기업 분석** (`/company`) — 채용공고 URL 붙여넣기 또는 기업명·직무 직접 입력 → 분석 시작
2. **자소서 작성** (`/editor/[id]`) — 문항 입력 → 생성하기 → 초안 확인 → AI 피드백 탭에서 점수 확인
3. **승인·저장** — 마음에 드는 초안 저장

---

## 프로젝트 구조

```
app/
  page.tsx                    # 랜딩 페이지
  company/page.tsx            # 기업 분석 페이지
  editor/[id]/page.tsx        # 자소서 편집기
  api/
    company/analyze/          # 기업 분석 API
    company/get/              # 기업 데이터 조회 API
    coverletter/generate/     # 자소서 생성 + 피드백 API
    coverletter/approve/      # 자소서 승인 저장 API
    job-posting/parse/        # 채용공고 URL 파싱 API
lib/
  claude.ts                   # Claude API 함수 모음
  prompts.ts                  # 프롬프트 로더 + 유틸
  supabase.ts                 # Supabase 클라이언트
prompts/
  company-analyze.md          # 기업 분석 프롬프트
  coverletter-generate.md     # 자소서 생성 프롬프트
  coverletter-feedback.md     # 피드백 프롬프트
  job-posting-parse.md        # 공고 파싱 프롬프트
```

---

## 주의사항

- Anthropic API Tier 1 기준 분당 30,000 토큰 제한이 있어 연속 요청 시 대기가 발생할 수 있습니다. 요청 실패 시 자동 재시도(최대 3회)됩니다.
- JS 렌더링 기반 채용공고(일부 기업 자체 시스템)는 URL 파싱이 제한될 수 있습니다.
