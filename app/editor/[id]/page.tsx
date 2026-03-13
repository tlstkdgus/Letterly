"use client";

import { useState, useEffect, use } from "react";

const DEFAULT_RESUME = {
  basic: { name: "신상현", school: "한국외국어대학교", major: "Global Business & Technology / Software & AI", graduation: "재학 중" },
  skills: { technical: ["React", "TypeScript", "Next.js", "Python", "Spring Boot"], language: ["OPIc IH (영어)"], certifications: ["SQLD", "ADsP"] },
  experiences: [
    { type: "운영진", name: "멋쟁이사자처럼 13기 운영진", organization: "한국외국어대학교", period: "2025.01~현재", role: "운영진", tasks: ["Notion 시스템 구축", "세션 기획"], achievements: ["교내 미니프로젝트 최우수상", "중앙해커톤 2차 예선 진출 (247팀 중 상위 12%)"], skills_used: ["Notion", "기획", "팀 관리"] }
  ],
  strengths: ["PM/PO 실전 경험 다수", "AI 서비스 개발 경험", "비즈니스·기술 이중 역량"]
};

type QuestionItem = {
  id: string;
  question: string;
  charLimit: number;
  loading: boolean;
  coverletter: any;
  error: string;
  tab: "draft" | "feedback";
};

function newQuestion(): QuestionItem {
  return {
    id: Math.random().toString(36).slice(2),
    question: "",
    charLimit: 1000,
    loading: false,
    coverletter: null,
    error: "",
    tab: "draft",
  };
}

const scoreItems = [
  { key: "logic", label: "논리성" },
  { key: "specificity", label: "구체성" },
  { key: "differentiation", label: "차별성" },
  { key: "company_fit", label: "기업 적합도" },
  { key: "readability", label: "가독성" },
];

export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [jobRole, setJobRole] = useState("");
  const [companyData, setCompanyData] = useState<any>(null);
  const [items, setItems] = useState<QuestionItem[]>([newQuestion()]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setJobRole(p.get("job") || "");

    fetch(`/api/company/get?id=${id}`)
      .then((r) => r.json())
      .then((d) => { if (d.company) setCompanyData(d.company); })
      .catch(() => {});
  }, [id]);

  function update(id: string, patch: Partial<QuestionItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  function addQuestion() {
    setItems((prev) => [...prev, newQuestion()]);
  }

  function removeQuestion(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  async function handleGenerate(item: QuestionItem) {
    if (!item.question.trim()) return;
    update(item.id, { loading: true, error: "" });
    try {
      const res = await fetch("/api/coverletter/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: item.question,
          charLimit: item.charLimit,
          jobRole,
          resumeJson: DEFAULT_RESUME,
          companyJson: companyData?.analysis ?? { company: { name: "지원 기업" }, recruitment: { core_values: [] } },
          companyId: id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      update(item.id, { coverletter: data.coverletter, tab: "draft" });
    } catch (e: any) {
      update(item.id, { error: e.message });
    } finally {
      update(item.id, { loading: false });
    }
  }

  async function handleApprove(item: QuestionItem) {
    if (!item.coverletter) return;
    await fetch("/api/coverletter/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.coverletter.id }),
    });
    alert("저장되었습니다!");
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="mb-10 anim-1">
          <h1 className="text-[28px] font-bold tracking-tight mb-1.5">자소서 편집기</h1>
          {jobRole && (
            <div className="flex items-center gap-2 text-sm text-[#444]">
              <span className="w-1 h-1 rounded-full bg-[#a78bfa]" />
              {jobRole}
            </div>
          )}
        </div>

        {/* Question list */}
        <div className="space-y-6">
          {items.map((item, idx) => (
            <QuestionCard
              key={item.id}
              item={item}
              index={idx}
              total={items.length}
              onUpdate={(patch) => update(item.id, patch)}
              onGenerate={() => handleGenerate(item)}
              onApprove={() => handleApprove(item)}
              onRemove={() => removeQuestion(item.id)}
            />
          ))}
        </div>

        {/* Add question */}
        <button
          onClick={addQuestion}
          className="mt-4 w-full h-11 rounded-xl border border-dashed border-[#2a2a2a] text-[#555] text-sm hover:border-[#444] hover:text-[#888] transition-all flex items-center justify-center gap-2"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          문항 추가
        </button>
      </div>
    </main>
  );
}

function QuestionCard({
  item, index, total, onUpdate, onGenerate, onApprove, onRemove,
}: {
  item: QuestionItem;
  index: number;
  total: number;
  onUpdate: (patch: Partial<QuestionItem>) => void;
  onGenerate: () => void;
  onApprove: () => void;
  onRemove: () => void;
}) {
  const scores = item.coverletter?.feedback?.scores;

  return (
    <div className="anim-1">
      {/* Input card */}
      <div className="p-6 rounded-2xl border border-[#161616] bg-[#0a0a0a]">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#333] font-medium">
            문항 {index + 1}
          </p>
          {total > 1 && (
            <button
              onClick={onRemove}
              className="text-[#2a2a2a] hover:text-[#555] transition-colors text-xs"
            >
              삭제
            </button>
          )}
        </div>
        <textarea
          value={item.question}
          onChange={(e) => onUpdate({ question: e.target.value })}
          placeholder="문항을 입력하세요. 예: 지원 동기와 입사 후 포부를 작성하세요."
          className="w-full bg-transparent text-sm text-[#ccc] placeholder-[#2a2a2a] focus:outline-none resize-none min-h-[72px] leading-relaxed"
        />
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#111]">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] text-[#333]">글자수</span>
            <input
              type="number"
              value={item.charLimit}
              onChange={(e) => onUpdate({ charLimit: Number(e.target.value) })}
              className="w-16 h-7 bg-[#111] border border-[#1a1a1a] rounded-lg px-2 text-xs text-[#888] text-center focus:outline-none focus:border-[#333] transition-colors"
            />
            <span className="text-[11px] text-[#2a2a2a]">자</span>
          </div>
          <button
            onClick={onGenerate}
            disabled={item.loading || !item.question.trim()}
            className="h-9 px-5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-[#e8e8e8] disabled:opacity-20 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {item.loading ? (
              <>
                <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                생성 중
              </>
            ) : item.coverletter ? "재생성" : "생성하기"}
          </button>
        </div>
      </div>

      {item.error && (
        <div className="mt-2 px-4 py-3 rounded-xl bg-[#1a0a0a] border border-[#2a1010] text-[#f87171] text-sm">
          {item.error}
        </div>
      )}

      {/* Result */}
      {item.coverletter && (
        <div className="mt-3">
          {/* Tab bar */}
          <div className="flex items-center gap-1 mb-4 border-b border-[#111]">
            {(["draft", "feedback"] as const).map((t) => (
              <button
                key={t}
                onClick={() => onUpdate({ tab: t })}
                className={`px-4 py-2.5 text-[13px] font-medium transition-colors border-b-2 -mb-px ${
                  item.tab === t
                    ? "text-white border-white"
                    : "text-[#444] border-transparent hover:text-[#888]"
                }`}
              >
                {t === "draft" ? "초안" : "AI 피드백"}
                {t === "feedback" && scores && (
                  <span className={`ml-2 text-xs ${
                    scores.total >= 18 ? "text-[#4ade80]" : scores.total >= 13 ? "text-[#fbbf24]" : "text-[#f87171]"
                  }`}>
                    {scores.total}/25
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Draft */}
          {item.tab === "draft" && (
            <div className="space-y-3">
              <div className="p-6 rounded-2xl border border-[#161616] bg-[#0a0a0a]">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#333] font-medium">초안</p>
                  <span className="px-2.5 py-1 rounded-md bg-[#111] border border-[#1a1a1a] text-[#444] text-xs">
                    {item.coverletter.draft?.char_count}자
                  </span>
                </div>
                <p className="text-[#999] text-sm leading-[2] whitespace-pre-wrap">
                  {item.coverletter.draft?.answer}
                </p>
              </div>

              {item.coverletter.draft?.appeal_strategy && (
                <div className="px-5 py-4 rounded-xl border border-[#1a1530] bg-[#0d0b1a]">
                  <p className="text-[11px] text-[#4a3a7a] uppercase tracking-wider font-medium mb-1.5">어필 전략</p>
                  <p className="text-[#6b5fa0] text-sm">{item.coverletter.draft.appeal_strategy}</p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  onClick={onGenerate}
                  className="flex-1 h-11 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] text-[#555] text-sm hover:border-[#2a2a2a] hover:text-[#888] transition-all"
                >
                  재생성
                </button>
                <button
                  onClick={onApprove}
                  className="flex-1 h-11 rounded-xl bg-white text-black text-sm font-semibold hover:bg-[#e8e8e8] transition-colors"
                >
                  승인·저장
                </button>
              </div>
            </div>
          )}

          {/* Feedback */}
          {item.tab === "feedback" && scores && (
            <div className="space-y-3">
              <div className="p-6 rounded-2xl border border-[#161616] bg-[#0a0a0a]">
                <div className="flex items-end justify-between mb-7">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#333] font-medium">종합 점수</p>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-bold tracking-tight ${
                      scores.total >= 18 ? "text-[#4ade80]" : scores.total >= 13 ? "text-[#fbbf24]" : "text-[#f87171]"
                    }`}>
                      {scores.total}
                    </span>
                    <span className="text-[#2a2a2a] text-base">/25</span>
                  </div>
                </div>
                <div className="space-y-3.5">
                  {scoreItems.map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-4">
                      <span className="text-[#333] text-xs w-20 shrink-0">{label}</span>
                      <div className="flex-1 h-1 rounded-full bg-[#111] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#a78bfa] transition-all duration-700"
                          style={{ width: `${(scores[key] / 5) * 100}%`, opacity: 0.6 + (scores[key] / 5) * 0.4 }}
                        />
                      </div>
                      <span className="text-[#333] text-xs w-4 text-right">{scores[key]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {item.coverletter.feedback?.strengths?.length > 0 && (
                <div className="p-6 rounded-2xl border border-[#0f1a14] bg-[#080f0a]">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#1a3a22] font-medium mb-4">잘된 점</p>
                  <ul className="space-y-2.5">
                    {item.coverletter.feedback.strengths.map((s: string, i: number) => (
                      <li key={i} className="flex gap-3 text-[#3d6b3d] text-sm">
                        <span className="shrink-0 text-[#2a4a2a]">✓</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {item.coverletter.feedback?.improvements?.length > 0 && (
                <div className="p-6 rounded-2xl border border-[#1a1500] bg-[#0d0b00]">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#3a2e00] font-medium mb-4">개선 사항</p>
                  <div className="space-y-4">
                    {item.coverletter.feedback.improvements.map((imp: any, i: number) => (
                      <div key={i}>
                        <p className="text-[#7a6020] text-sm font-medium mb-1">{imp.issue}</p>
                        <p className="text-[#4a3a10] text-xs leading-relaxed">{imp.suggestion}</p>
                        {imp.example && (
                          <p className="text-[#2a2010] text-xs italic mt-1.5 pl-3 border-l border-[#1a1500]">
                            예시: {imp.example}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {item.coverletter.feedback?.overall_comment && (
                <div className="px-5 py-4 rounded-xl border border-[#161616] bg-[#0a0a0a]">
                  <p className="text-[11px] text-[#2a2a2a] uppercase tracking-wider font-medium mb-2">총평</p>
                  <p className="text-[#444] text-sm leading-relaxed">{item.coverletter.feedback.overall_comment}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
