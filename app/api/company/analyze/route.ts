import { NextRequest, NextResponse } from "next/server";
import { analyzeCompany } from "@/lib/claude";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { companyName, jobRole, jobPosting } = await req.json();
    if (!companyName) {
      return NextResponse.json({ error: "기업명을 입력하세요." }, { status: 400 });
    }

    const analysis = await analyzeCompany(companyName, jobRole || "", jobPosting);

    const { data, error } = await supabase
      .from("companies")
      .insert({ name: companyName, analysis })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ company: data });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || "기업 분석에 실패했습니다." }, { status: 500 });
  }
}
