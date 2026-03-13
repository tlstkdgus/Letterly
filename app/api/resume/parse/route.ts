import { NextRequest, NextResponse } from "next/server";
import { parseResume } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { resumeText } = await req.json();
    if (!resumeText) {
      return NextResponse.json({ error: "이력서 텍스트를 입력하세요." }, { status: 400 });
    }

    const parsed = await parseResume(resumeText);
    return NextResponse.json({ resume: parsed });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "이력서 파싱에 실패했습니다." }, { status: 500 });
  }
}
