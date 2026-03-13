import Anthropic from "@anthropic-ai/sdk";
import { loadPrompt, extractJSON, deepStripCitations } from "./prompts";

const claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function parseJobPosting(url: string) {
  const prompt = loadPrompt("job-posting-parse").replace(/{URL}/g, url);

  const response = await claude.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2000,
    tools: [{ type: "web_search_20250305" as any, name: "web_search" }],
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  return deepStripCitations(JSON.parse(extractJSON(text)));
}

export async function analyzeCompany(companyName: string, jobRole: string = "", jobPosting?: object) {
  let prompt = loadPrompt("company-analyze")
    .replace(/{기업명}/g, companyName)
    .replace(/{직무명}/g, jobRole);

  if (jobPosting) {
    prompt += `\n\n## 채용공고 상세 내용 (참고)\n${JSON.stringify(jobPosting, null, 2)}`;
  }

  const response = await claude.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 4000,
    tools: [{ type: "web_search_20250305" as any, name: "web_search" }],
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  return deepStripCitations(JSON.parse(extractJSON(text)));
}

export async function getCoverletterFeedback(params: {
  question: string;
  companyName: string;
  coreValues: string[];
  coverletterText: string;
}) {
  const prompt = loadPrompt("coverletter-feedback", {
    QUESTION: params.question,
    COMPANY_NAME: params.companyName,
    CORE_VALUES: params.coreValues.join(", "),
    COVERLETTER_TEXT: params.coverletterText,
  });

  const response = await claude.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  return deepStripCitations(JSON.parse(extractJSON(text)));
}

export async function parseResume(resumeText: string) {
  const prompt = loadPrompt("resume-parse", { RESUME_TEXT: resumeText });

  const response = await claude.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 3000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  return deepStripCitations(JSON.parse(extractJSON(text)));
}

export async function generateCoverletter(params: {
  question: string;
  charLimit: number;
  resumeJson: object;
  companyJson: object;
  jobRole: string;
}) {
  const prompt = loadPrompt("coverletter-generate", {
    RESUME_JSON: JSON.stringify(params.resumeJson, null, 2),
    COMPANY_JSON: JSON.stringify(params.companyJson, null, 2),
    QUESTION: params.question,
    CHAR_LIMIT: params.charLimit.toString(),
    JOB_ROLE: params.jobRole,
  });

  const response = await claude.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 3000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  return deepStripCitations(JSON.parse(extractJSON(text)));
}
