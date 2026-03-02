#!/usr/bin/env node
/**
 * Financial MCP service
 * Tools: get company financial info, generate One Pager
 * Run: pnpm mcp or npx tsx src/mcp/server.ts
 */
import "dotenv/config";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { generateOnePager } from "../onepager/generator.js";
import type { OnePager } from "../types.js";

const server = new Server(
  {
    name: "feishu-financial-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_company_onepager",
      description:
        "Generate a structured One Pager for a listed company by name. Includes business overview, financial summary, highlights, risks. Input full or common name, e.g. Kweichow Moutai, Alibaba, CATL",
      inputSchema: {
        type: "object",
        properties: {
          company_name: {
            type: "string",
            description: "Listed company name (full or common name)",
          },
        },
        required: ["company_name"],
      },
    },
    {
      name: "get_company_financial_summary",
      description: "Get financial summary for a listed company (revenue, profit, ROE, etc.)",
      inputSchema: {
        type: "object",
        properties: {
          company_name: {
            type: "string",
            description: "Listed company name",
          },
        },
        required: ["company_name"],
      },
    },
  ],
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "get_company_onepager") {
    const companyName = (args?.company_name as string) || "";
    if (!companyName.trim()) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ error: "Please provide company name" }),
          },
        ],
      };
    }
    try {
      const onepager = await generateOnePager(companyName.trim());
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(onepager, null, 2),
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              error: err instanceof Error ? err.message : "Generation failed",
            }),
          },
        ],
      };
    }
  }

  if (name === "get_company_financial_summary") {
    const companyName = (args?.company_name as string) || "";
    if (!companyName.trim()) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ error: "Please provide company name" }),
          },
        ],
      };
    }
    try {
      const onepager: OnePager = await generateOnePager(companyName.trim());
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(onepager.financial, null, 2),
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              error: err instanceof Error ? err.message : "Failed to fetch",
            }),
          },
        ],
      };
    }
  }

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({ error: `Unknown tool: ${name}` }),
      },
    ],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Feishu Financial MCP Server running on stdio");
}

main().catch(console.error);
