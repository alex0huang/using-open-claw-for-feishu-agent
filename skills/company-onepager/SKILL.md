---
name: company-onepager
description: Get real-time financial One Pager for listed companies (business, financials, highlights, risks). Uses AKShare real data, A-shares supported. Use when user @ mentions the bot with company name (e.g. BYD, CATL, Kweichow Moutai).
metadata:
  openclaw:
    emoji: 📊
    requires:
      bins: ["mcporter"]
---

# Company Financial One Pager

Get **real-time financial** One Pager for listed companies. Data from AKShare (East Money), not model memory.

## When to Use

✅ **Must use** when user:
- @ bot + company name (BYD, CATL, Kweichow Moutai, etc.)
- Asks "XX's financial report", "XX One Pager", "XX financial summary"

❌ **Do not use** when user:
- Just chatting, no specific company
- Asks about US/HK stocks (A-shares only for now)

## Command

```bash
mcporter call feishu-financial.get_company_onepager company_name="Company Name"
```

## Examples

```bash
# BYD
mcporter call feishu-financial.get_company_onepager company_name=BYD

# CATL
mcporter call feishu-financial.get_company_onepager company_name=CATL

# Kweichow Moutai
mcporter call feishu-financial.get_company_onepager company_name=Kweichow Moutai
```

## Output Format

Returns JSON with:
- `companyName` / `stockCode`: Company name, stock code
- `business`: Main business, core products, market position
- `financial`: Revenue, net profit, gross margin, ROE, etc. (**real-time data**)
- `highlights`: Highlights
- `risks`: Risks

## When Replying to User

Convert JSON to readable Feishu message format, emphasize financial data and highlights/risks. Feishu doesn't support markdown tables; use lists instead.
