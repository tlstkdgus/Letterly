import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Company = {
  id: string;
  name: string;
  analysis: object;
  created_at: string;
};

export type Coverletter = {
  id: string;
  company_id: string;
  question: string;
  char_limit: number;
  draft: object;
  feedback: object;
  status: "draft" | "approved";
  created_at: string;
};
