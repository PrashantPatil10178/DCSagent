import "dotenv/config";
import { VoltAgent, VoltOpsClient, Agent, Memory } from "@voltagent/core";
import { LibSQLMemoryAdapter } from "@voltagent/libsql";
import { createPinoLogger } from "@voltagent/logger";
import { google } from "@ai-sdk/google";
import { honoServer } from "@voltagent/server-hono";
import { expenseApprovalWorkflow } from "./workflows";
import {
  weatherTool,
  getAssignmentCodeTool,
  searchDCSConceptTool,
  listAssignmentsTool,
} from "./tools";
import fs from "node:fs";
import path from "node:path";

// Create a logger instance
const logger = createPinoLogger({
  name: "dcs",
  level: "info",
});

// Configure persistent memory (LibSQL / SQLite)
const memory = new Memory({
  storage: new LibSQLMemoryAdapter({
    url: "file:./.voltagent/memory.db",
    logger: logger.child({ component: "libsql" }),
  }),
});

// Load DCS system prompt (new simplified version)
const dcsSystemPrompt = fs.readFileSync(
  path.join(process.cwd(), "src/prompts/dcs-system-prompt.md"),
  "utf-8"
);

// Load complete code database
const dcsCodeComplete = fs.readFileSync(
  path.join(process.cwd(), "src/prompts/dcs-code-complete.md"),
  "utf-8"
);

// Combine system prompt with complete code database
const dcsInstructions = `${dcsSystemPrompt}

## Complete Code Database

${dcsCodeComplete}

---

**IMPORTANT**: You have access to ALL source code above. When providing code, show the COMPLETE implementation from the database. Never use ellipsis or omit code.`;

// DCS Code Assistant Agent (NO TOOLS - just code knowledge)
const dcsAgent = new Agent({
  name: "DCS Code Assistant",
  instructions: dcsInstructions,
  model: google("gemini-2.0-flash-exp"),
  tools: [], // No tools needed - agent has all code in context
  memory,
});

// General purpose agent (original)
const agent = new Agent({
  name: "dcs",
  instructions:
    "A helpful assistant that can check weather and help with various tasks",
  model: google("gemini-flash-latest"),
  tools: [weatherTool],
  memory,
});

new VoltAgent({
  agents: {
    agent,
    dcsAgent,
  },
  workflows: {
    expenseApprovalWorkflow,
  },
  server: honoServer(),
  logger,
  voltOpsClient: new VoltOpsClient({
    publicKey: process.env.VOLTAGENT_PUBLIC_KEY || "",
    secretKey: process.env.VOLTAGENT_SECRET_KEY || "",
  }),
});
