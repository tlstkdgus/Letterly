import { NextRequest, NextResponse } from "next/server";
import { generateCoverletter, getCoverletterFeedback } from "@/lib/claude";
import { supabase } from "@/lib/supabase";

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      const isRateLimit = err?.status === 429 || err?.message?.includes("rate_limit");
      if (isRateLimit && i < retries - 1) {
        const retryAfter = err?.headers?.["retry-after"] ? Number(err.headers["retry-after"]) * 1000 : 60000;
        await new Promise((r) => setTimeout(r, retryAfter));
        continue;
      }
      throw err;
    }
  }
  throw new Error("최대 재시도 횟수를 초과했습니다.");
}

export async function POST(req: NextRequest) {
  try {
    const { question, charLimit, resumeJson, companyJson, companyId, jobRole } = await req.json();

    const draft = await withRetry(() =>
      generateCoverletter({ question, charLimit, resumeJson, companyJson, jobRole: jobRole || "" })
    );

    const feedback = await withRetry(() =>
      getCoverletterFeedback({
        question,
        companyName: companyJson.company?.name || "",
        coreValues: companyJson.recruitment?.core_values || [],
        coverletterText: draft.answer,
      })
    );

    const { data, error } = await supabase
      .from("coverletters")
      .insert({
        company_id: companyId,
        question,
        char_limit: charLimit,
        draft,
        feedback,
        status: "draft",
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ coverletter: data });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || "자소서 생성에 실패했습니다." }, { status: 500 });
  }
}
