import Link from "next/link";

export default function HomePage() {
  return (
    <main className="bg-[#000] text-white min-h-screen">

      {/* ─── HERO ─────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* Subtle noise texture via radial gradients */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(120,80,255,0.12),transparent)]" />
        </div>

        <div className="relative z-10 text-center max-w-3xl mx-auto">
          {/* Label */}
          <p className="anim-1 inline-block text-[11px] tracking-[0.18em] uppercase text-[#666] mb-10 font-medium">
            Claude × Gemini
          </p>

          {/* Main heading — Toss-style large display */}
          <h1 className="anim-2 font-bold leading-[1.06] tracking-[-0.04em] mb-7" style={{ fontSize: "clamp(52px, 8vw, 96px)" }}>
            자소서,<br />
            <span style={{ color: "#a78bfa" }}>이제 자동으로.</span>
          </h1>

          <p className="anim-3 text-[#555] mb-12 leading-relaxed" style={{ fontSize: "clamp(15px, 2vw, 18px)" }}>
            기업 분석부터 초안 생성, AI 피드백까지<br />
            채용공고 URL 하나로 전부 해결됩니다
          </p>

          <div className="anim-4 flex items-center justify-center gap-3">
            <Link href="/company">
              <button className="h-12 px-7 rounded-full bg-white text-black text-sm font-semibold hover:bg-[#e8e8e8] transition-colors">
                시작하기
              </button>
            </Link>
            <Link href="/company">
              <button className="h-12 px-7 rounded-full border border-[#222] text-[#888] text-sm hover:border-[#444] hover:text-white transition-colors">
                기업 분석 →
              </button>
            </Link>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
      </section>

      {/* ─── FEATURES ─────────────────────────────────── */}
      <section className="px-6 pb-32 max-w-5xl mx-auto">
        {/* Section label */}
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#444] mb-16 text-center font-medium">
          어떻게 작동하나요
        </p>

        <div className="grid md:grid-cols-3 gap-3">
          {[
            {
              num: "1",
              title: "기업 분석",
              body: "URL을 붙여넣거나 기업명을 입력하면 Claude가 사업 영역·인재상·최신 뉴스를 자동으로 수집합니다.",
              accent: "#a78bfa",
            },
            {
              num: "2",
              title: "자소서 생성",
              body: "문항과 글자수를 입력하면 이력서와 기업 분석을 결합해 맞춤형 초안을 즉시 생성합니다.",
              accent: "#818cf8",
            },
            {
              num: "3",
              title: "AI 피드백",
              body: "Gemini가 논리성·구체성·차별성·기업 적합도를 25점 만점으로 평가하고 개선안을 제시합니다.",
              accent: "#38bdf8",
            },
          ].map((f) => (
            <div
              key={f.num}
              className="group relative p-7 rounded-2xl border border-[#111] bg-[#0a0a0a] hover:border-[#222] transition-all duration-300"
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold mb-5"
                style={{ background: `${f.accent}18`, color: f.accent }}
              >
                {f.num}
              </div>
              <h3 className="text-white font-semibold text-base mb-2">{f.title}</h3>
              <p className="text-[#555] text-sm leading-relaxed">{f.body}</p>

              {/* Hover accent line */}
              <div
                className="absolute bottom-0 left-7 right-7 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: `linear-gradient(90deg, transparent, ${f.accent}60, transparent)` }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA STRIP ────────────────────────────────── */}
      <section className="border-t border-[#0f0f0f] px-6 py-24">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="font-bold text-3xl tracking-tight mb-4">지금 바로 써보세요</h2>
          <p className="text-[#444] text-sm mb-8">이력서가 내장되어 있어 바로 시작할 수 있습니다</p>
          <Link href="/company">
            <button className="h-12 px-8 rounded-full bg-white text-black text-sm font-semibold hover:bg-[#e8e8e8] transition-colors">
              기업 분석 시작 →
            </button>
          </Link>
        </div>
      </section>
    </main>
  );
}
