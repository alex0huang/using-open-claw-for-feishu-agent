/**
 * Format One Pager for Feishu-readable text
 */
import type { OnePager } from "../types.js";

export function formatOnePagerForFeishu(p: OnePager): string {
  const lines: string[] = [];

  lines.push(`📊 **${p.companyName}** One Pager`);
  if (p.stockCode) lines.push(`Stock Code: ${p.stockCode}`);
  lines.push("");

  lines.push("---");
  lines.push("**Business Overview**");
  lines.push(p.business.mainBusiness);
  lines.push(`Core Products: ${p.business.coreProducts.join(", ")}`);
  lines.push(`Market Position: ${p.business.marketPosition}`);
  lines.push(`Competitive Advantage: ${p.business.competitiveAdvantage}`);
  lines.push("");

  lines.push("---");
  lines.push("**Financial Summary**");
  if (p.financial.revenue != null) lines.push(`Revenue: ${p.financial.revenue} (100M CNY)`);
  if (p.financial.revenueGrowth) lines.push(`Revenue YoY: ${p.financial.revenueGrowth}`);
  if (p.financial.netProfit != null) lines.push(`Net Profit: ${p.financial.netProfit} (100M CNY)`);
  if (p.financial.profitGrowth) lines.push(`Profit YoY: ${p.financial.profitGrowth}`);
  if (p.financial.grossMargin) lines.push(`Gross Margin: ${p.financial.grossMargin}`);
  if (p.financial.netMargin) lines.push(`Net Margin: ${p.financial.netMargin}`);
  if (p.financial.roe) lines.push(`ROE: ${p.financial.roe}`);
  if (p.financial.eps != null) lines.push(`EPS: ${p.financial.eps} CNY`);
  if (p.financial.debtRatio) lines.push(`Debt Ratio: ${p.financial.debtRatio}`);
  if (p.financial.operatingCashFlow != null)
    lines.push(`Operating Cash Flow: ${p.financial.operatingCashFlow} (100M CNY)`);
  if (p.financial.note) lines.push(`Note: ${p.financial.note}`);
  lines.push("");

  lines.push("---");
  lines.push("**Highlights**");
  p.highlights.forEach((h, i) => lines.push(`${i + 1}. ${h}`));
  lines.push("");

  lines.push("---");
  lines.push("**Risks**");
  p.risks.forEach((r, i) => lines.push(`${i + 1}. ${r}`));
  lines.push("");

  lines.push(`_Generated: ${p.generatedAt}_`);

  return lines.join("\n");
}
