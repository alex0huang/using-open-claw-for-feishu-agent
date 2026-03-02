#!/usr/bin/env python3
"""
AKShare financial data fetch script
Fetches stock code and financial data by company name, outputs JSON for Node.js
Usage: python akshare_fetch.py "Kweichow Moutai"
"""
import sys
import json
from typing import Optional, Tuple


def get_stock_code(company_name: str) -> Tuple[Optional[str], Optional[str]]:
    """Fuzzy match stock code by company name, returns (code, name)"""
    import akshare as ak

    df = ak.stock_info_a_code_name()
    name = company_name.strip()
    # Exact match
    match = df[df["name"] == name]
    if not match.empty:
        return match.iloc[0]["code"], match.iloc[0]["name"]
    # Fuzzy match
    match = df[df["name"].str.contains(name, na=False)]
    if not match.empty:
        return match.iloc[0]["code"], match.iloc[0]["name"]
    return None, None


def format_symbol(code: str) -> str:
    """Format as 600519.SH or 000001.SZ"""
    if code.startswith("6"):
        return f"{code}.SH"
    if code.startswith(("0", "3")):
        return f"{code}.SZ"
    return f"{code}.BJ"


def fetch_financial_data(symbol: str) -> dict:
    """Fetch financial report data"""
    import akshare as ak

    df = ak.stock_financial_analysis_indicator_em(symbol=symbol, indicator="按报告期")
    if df is None or df.empty:
        return {}

    # Latest period
    row = df.iloc[0]
    # Unit conversion: CNY -> 100M CNY
    revenue = row.get("TOTALOPERATEREVE")
    net_profit = row.get("PARENTNETPROFIT")
    if revenue is not None and not (isinstance(revenue, float) and str(revenue) == "nan"):
        revenue = revenue / 1e8
    else:
        revenue = None
    if net_profit is not None and not (isinstance(net_profit, float) and str(net_profit) == "nan"):
        net_profit = net_profit / 1e8
    else:
        net_profit = None

    def safe_val(v):
        if v is None or (isinstance(v, float) and str(v) == "nan"):
            return None
        return v

    return {
        "report_date": str(row.get("REPORT_DATE_NAME", "")),
        "revenue": round(revenue, 2) if revenue is not None else None,
        "revenue_growth": safe_val(row.get("TOTALOPERATEREVETZ")),
        "net_profit": round(net_profit, 2) if net_profit is not None else None,
        "profit_growth": safe_val(row.get("PARENTNETPROFITTZ")),
        "eps": safe_val(row.get("EPSJB")),
        "roe": safe_val(row.get("ROEJQ")),
        "gross_margin": safe_val(row.get("XSMLL")),
        "net_margin": safe_val(row.get("XSJLL")),
        "debt_ratio": safe_val(row.get("ZCFZL")),
        "operating_cash_flow": safe_val(row.get("MGJYXJJE")),  # Operating cash flow per share
    }


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Please provide company name"}))
        sys.exit(1)

    company_name = sys.argv[1]
    code, name = get_stock_code(company_name)
    if not code:
        print(json.dumps({"error": f"Company not found: {company_name}"}))
        sys.exit(1)

    symbol = format_symbol(code)
    try:
        data = fetch_financial_data(symbol)
        result = {
            "stock_code": symbol,
            "company_name": name,
            "financial": data,
        }
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except Exception as e:
        print(json.dumps({"error": str(e), "stock_code": symbol, "company_name": name}))


if __name__ == "__main__":
    main()
