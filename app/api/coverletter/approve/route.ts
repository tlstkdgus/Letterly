import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { id } = await req.json();

    const { data, error } = await supabase
      .from("coverletters")
      .update({ status: "approved" })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ coverletter: data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "승인에 실패했습니다." }, { status: 500 });
  }
}
