/**
 * One Pager generator
 * Combines AKShare financial data + LLM to produce structured One Pager
 */
import OpenAI from "openai";
import type { OnePager } from "../types.js";
import { fetchAkshareData } from "./akshare.js";

const SYSTEM_PROMPT = `You are a professional listed company analyst. Given a company name and (if available) real financial data, generate a structured One Pager summary.

Output must be valid JSON, strictly following this structure, no markdown or extra text:
{
  "companyName": "Full company name",
  "stockCode": "Stock code, e.g. 600519.SH",
  "business": {
    "mainBusiness": "Main business description (1-2 sentences)",
    "coreProducts": ["Product1", "Product2", "Product3"],
    "marketPosition": "Market positioning",
    "competitiveAdvantage": "Core competitive advantage"
  },
  "financial": {
    "revenue": number or null,
    "revenueGrowth": "YoY % or string",
    "netProfit": number or null,
    "profitGrowth": "YoY % or string",
    "grossMargin": "Gross margin %",
    "netMargin": "Net margin %",
    "roe": "ROE %",
    "eps": EPS or null,
    "debtRatio": "Debt ratio %",
    "operatingCashFlow": number or null,
    "note": "Data source or note (e.g. Based on latest annual/quarterly report)"
  },
  "highlights": ["Highlight1", "Highlight2", "Highlight3"],
  "risks": ["Risk1", "Risk2", "Risk3"]
}

Requirements:
1. If real financial data is provided, prefer using it for the financial fields; keep reasonable precision
2. If no financial data, use reasonable estimates or null, explain in note
3. 3-5 items each for highlights and risks, concise and impactful
4. Output JSON only, no markdown code blocks`;

function getOpenAIClient(): OpenAI {
  // Supports OpenAI or DashScope (Qwen)
  const apiKey =
    process.env.OPENAI_API_KEY?.trim() ||
    process.env.DASHSCOPE_API_KEY?.trim();
  const baseURL =
    process.env.OPENAI_BASE_URL ||
    (process.env.DASHSCOPE_API_KEY
      ? "https://dashscope.aliyuncs.com/compatible-mode/v1"
      : undefined);
  if (!apiKey) {
    throw new Error(
      "Please set OPENAI_API_KEY or DASHSCOPE_API_KEY in environment"
    );
  }
  return new OpenAI({
    apiKey,
    baseURL: baseURL || undefined,
  });
}

function isAkshareEnabled(): boolean {
  const v = process.env.AKSHARE_ENABLED?.toLowerCase();
  return v === "true" || v === "1" || v === "yes";
}

export async function generateOnePager(companyName: string): Promise<OnePager> {
  const client = getOpenAIClient();

  // Prefer AKShare for real financial data
  let akshareData: string = "";
  if (isAkshareEnabled()) {
    const data = await fetchAkshareData(companyName);
    if (data?.financial) {
      akshareData = `\n\n【Real financial data from AKShare, prefer using this】\n${JSON.stringify(data, null, 2)}`;
    }
  }

  const userMessage = `Generate One Pager for this listed company: ${companyName}${akshareData}`;

  const completion = await client.chat.completions.create({
    model:
      process.env.OPENAI_MODEL ||
      process.env.DASHSCOPE_MODEL ||
      "qwen-turbo",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("LLM returned no valid content");
  }

  let parsed: OnePager;
  try {
    parsed = JSON.parse(content) as OnePager;
  } catch {
    throw new Error("Failed to parse LLM JSON output");
  }

  parsed.companyName = parsed.companyName || companyName;
  parsed.generatedAt = new Date().toISOString();

  return parsed;
}
