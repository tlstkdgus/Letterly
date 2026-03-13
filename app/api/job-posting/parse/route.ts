import { NextRequest, NextResponse } from "next/server";
import { parseJobPosting } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL을 입력하세요." }, { status: 400 });
    }

    const result = await parseJobPosting(url);
    return NextResponse.json({ posting: result });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || "채용공고 파싱에 실패했습니다." }, { status: 500 });
  }
}
