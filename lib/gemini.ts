import { GoogleGenerativeAI } from "@google/generative-ai";
import { loadPrompt, extractJSON } from "./prompts";

const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function getFeedback(params: {
  question: string;
  companyName: string;
  coreValues: string[];
  coverletterText: string;
}) {
  const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = loadPrompt("coverletter-feedback", {
    QUESTION: params.question,
    COMPANY_NAME: params.companyName,
    CORE_VALUES: params.coreValues.join(", "),
    COVERLETTER_TEXT: params.coverletterText,
  });

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return JSON.parse(extractJSON(text));
}
