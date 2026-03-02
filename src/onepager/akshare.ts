/**
 * Call AKShare Python script to fetch financial data
 */
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface AkshareResult {
  stock_code?: string;
  company_name?: string;
  financial?: {
    report_date?: string;
    revenue?: number;
    revenue_growth?: number;
    net_profit?: number;
    profit_growth?: number;
    eps?: number;
    roe?: number;
    gross_margin?: number;
    net_margin?: number;
    debt_ratio?: number;
    operating_cash_flow?: number;
  };
  error?: string;
}

export async function fetchAkshareData(companyName: string): Promise<AkshareResult | null> {
  const projectRoot = path.join(__dirname, "../..");
  const scriptPath = path.join(projectRoot, "scripts", "akshare_fetch.py");
  const python = process.env.PYTHON_PATH || "python3";

  return new Promise((resolve) => {
    const proc = spawn(python, [scriptPath, companyName], {
      cwd: projectRoot,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    proc.stdout?.on("data", (d) => (stdout += d.toString()));
    proc.stderr?.on("data", (d) => (stderr += d.toString()));

    proc.on("close", (code) => {
      if (code !== 0) {
        console.error("[akshare] stderr:", stderr);
        resolve(null);
        return;
      }
      try {
        const result = JSON.parse(stdout) as AkshareResult;
        resolve(result.error ? null : result);
      } catch {
        resolve(null);
      }
    });

    proc.on("error", (err) => {
      console.error("[akshare] spawn error:", err.message);
      resolve(null);
    });
  });
}
