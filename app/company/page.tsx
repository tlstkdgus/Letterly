"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CompanyPage() {
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobPosting, setJobPosting] = useState<any>(null);
  const [urlLoading, setUrlLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleParseUrl() {
    if (!jobUrl.trim()) return;
    setUrlLoading(true);
    setError("");
    try {
      const res = await fetch("/api/job-posting/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: jobUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setJobPosting(data.posting);
      if (data.posting.company_name) setCompanyName(data.posting.company_name);
      if (data.posting.job_role) setJobRole(data.posting.job_role);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUrlLoading(false);
    }
  }

  async function handleAnalyze() {
    if (!companyName.trim() || !jobRole.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/company/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, jobRole, jobPosting }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data.company);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.analysis;

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="mb-12 anim-1">
          <h1 className="text-[28px] font-bold tracking-tight mb-2">기업 분석</h1>
          <p className="text-[#555] text-sm">채용공고 URL이나 기업명·직무를 입력하세요</p>
        </div>

        {/* Input area */}
        <div className="anim-2 space-y-3 mb-8">
          {/* URL row */}
          <div className="flex gap-2">
            <input
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="채용공고 URL (선택)"
              className="flex-1 h-11 bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl px-4 text-sm text-white placeholder-[#333] focus:outline-none focus:border-[#333] transition-colors"
              onKeyDown={(e) => e.key === "Enter" && handleParseUrl()}
            />
            <button
              onClick={handleParseUrl}
              disabled={urlLoading || !jobUrl.trim()}
              className="h-11 px-5 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] text-[#555] text-sm hover:border-[#2a2a2a] hover:text-[#888] disabled:opacity-30 disabled:cursor-not-allowed transition-all whitespace-nowrap"
            >
              {urlLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  불러오는 중
                </span>
              ) : "공고 불러오기"}
            </button>
          </div>

          {/* Posted badge */}
          {jobPosting?.company_name && (
            <div className="flex items-center gap-2 h-9 px-3.5 rounded-xl bg-[#0f1a0f] border border-[#1a2e1a] text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] shrink-0" />
              <span className="text-[#4ade80] font-medium">{jobPosting.company_name}</span>
              {jobPosting.job_role && <span className="text-[#2d4a2d]">·</span>}
              {jobPosting.job_role && <span className="text-[#3d6b3d]">{jobPosting.job_role}</span>}
              <button onClick={() => { setJobPosting(null); setJobUrl(""); }} className="ml-auto text-[#2a4a2a] hover:text-[#4ade80] transition-colors">✕</button>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-[#111]" />
            <span className="text-[11px] text-[#333] tracking-wide">또는 직접 입력</span>
            <div className="flex-1 h-px bg-[#111]" />
          </div>

          {/* Company + Role */}
          <div className="flex gap-2">
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="기업명"
              className="flex-1 h-11 bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl px-4 text-sm text-white placeholder-[#333] focus:outline-none focus:border-[#333] transition-colors"
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />
            <input
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="직무"
              className="flex-1 h-11 bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl px-4 text-sm text-white placeholder-[#333] focus:outline-none focus:border-[#333] transition-colors"
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleAnalyze}
            disabled={loading || !companyName.trim() || !jobRole.trim()}
            className="w-full h-11 rounded-xl bg-white text-black text-sm font-semibold hover:bg-[#e8e8e8] disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                분석 중…
              </span>
            ) : "분석 시작"}
          </button>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-[#1a0a0a] border border-[#2a1010] text-[#f87171] text-sm">
            {error}
          </div>
        )}

        {/* ─── Results ─────────────────────────────── */}
        {result && analysis && (
          <div className="space-y-2 anim-1">

            {/* Business */}
            <div className="p-6 rounded-2xl border border-[#161616] bg-[#0a0a0a]">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#333] mb-3 font-medium">기업 정보</p>
              <p className="text-[#888] text-sm leading-relaxed mb-4">{analysis.company?.business}</p>
              {analysis.company?.scale && (
                <p className="text-[#444] text-xs mb-4">{analysis.company.scale}</p>
              )}
              {analysis.company?.products?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.company.products.map((p: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-[#111] border border-[#1a1a1a] text-[#555] text-xs">{p}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Strategy */}
            {analysis.strategy?.growth_direction && (
              <div className="p-6 rounded-2xl border border-[#161616] bg-[#0a0a0a]">
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#333] mb-3 font-medium">최근 동향</p>
                <p className="text-[#888] text-sm leading-relaxed mb-3">{analysis.strategy.growth_direction}</p>
                {analysis.strategy.recent_news?.length > 0 && (
                  <ul className="space-y-1.5">
                    {analysis.strategy.recent_news.map((n: string, i: number) => (
                      <li key={i} className="flex gap-2 text-[#444] text-xs">
                        <span className="text-[#2a2a2a] shrink-0 mt-0.5">—</span>{n}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Recruitment */}
            <div className="p-6 rounded-2xl border border-[#161616] bg-[#0a0a0a]">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#333] mb-3 font-medium">채용 정보</p>
              {analysis.recruitment?.talent_profile && (
                <p className="text-[#888] text-sm mb-4">{analysis.recruitment.talent_profile}</p>
              )}
              {analysis.recruitment?.core_values?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {analysis.recruitment.core_values.map((v: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-[#13111f] border border-[#1e1a30] text-[#a78bfa] text-xs">{v}</span>
                  ))}
                </div>
              )}
              {analysis.recruitment?.preferred_skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.recruitment.preferred_skills.map((s: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-[#111] border border-[#1a1a1a] text-[#444] text-xs">{s}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Appeal */}
            {analysis.appeal_points?.length > 0 && (
              <div className="p-6 rounded-2xl border border-[#0f1a14] bg-[#080f0a]">
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#1a3a22] mb-3 font-medium">어필 포인트</p>
                <ul className="space-y-2.5">
                  {analysis.appeal_points.map((p: string, i: number) => (
                    <li key={i} className="flex gap-2.5 text-[#4ade80]/70 text-sm">
                      <span className="shrink-0 mt-0.5 text-[#4ade80]/40">✓</span>{p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2">
              <button
                onClick={() => router.push(`/editor/${result.id}?job=${encodeURIComponent(jobRole)}`)}
                className="w-full h-12 rounded-2xl bg-white text-black text-sm font-semibold hover:bg-[#e8e8e8] transition-colors"
              >
                자소서 작성하기 →
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
