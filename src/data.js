export const DOMAINS = [
  {
    id: "d1",
    name: "Agentic Architecture & Orchestration",
    weight: "27%",
    color: "#E8590C",
    topics: [
      "Agentic loop lifecycle (stop_reason, tool_use vs end_turn)",
      "Multi-agent coordinator-subagent patterns (hub-and-spoke)",
      "Subagent invocation, context passing & Task tool spawning",
      "Multi-step workflows with enforcement & handoff patterns",
      "Agent SDK hooks (PostToolUse, tool call interception)",
      "Task decomposition strategies (chaining vs dynamic)",
      "Session state, resumption (--resume), and fork_session",
    ],
  },
  {
    id: "d2",
    name: "Tool Design & MCP Integration",
    weight: "18%",
    color: "#2B8A3E",
    topics: [
      "Effective tool descriptions with clear boundaries",
      "Structured error responses (isError, errorCategory, isRetryable)",
      "Tool distribution across agents & tool_choice config",
      "MCP server integration (.mcp.json, ~/.claude.json)",
      "Built-in tools: Read, Write, Edit, Bash, Grep, Glob",
    ],
  },
  {
    id: "d3",
    name: "Claude Code Configuration & Workflows",
    weight: "20%",
    color: "#1971C2",
    topics: [
      "CLAUDE.md hierarchy (user / project / directory level)",
      "Custom slash commands & skills (.claude/commands/, .claude/skills/)",
      "Path-specific rules (.claude/rules/ with glob patterns)",
      "Plan mode vs direct execution decision-making",
      "Iterative refinement (examples, test-driven, interview pattern)",
      "CI/CD integration (-p flag, --output-format json, --json-schema)",
    ],
  },
  {
    id: "d4",
    name: "Prompt Engineering & Structured Output",
    weight: "20%",
    color: "#9C36B5",
    topics: [
      "Explicit criteria to reduce false positives in reviews",
      "Few-shot prompting for consistency & ambiguity handling",
      "tool_use with JSON schemas for guaranteed structured output",
      "Validation, retry & feedback loops for extraction quality",
      "Batch processing with Message Batches API (50% savings)",
      "Multi-instance & multi-pass review architectures",
    ],
  },
  {
    id: "d5",
    name: "Context Management & Reliability",
    weight: "15%",
    color: "#C92A2A",
    topics: [
      "Progressive summarization risks & fact extraction",
      "'Lost in the middle' effect & position-aware ordering",
      "Escalation & ambiguity resolution patterns",
      "Error propagation across multi-agent systems",
      "Large codebase exploration & scratchpad files",
      "Human review workflows & confidence calibration",
      "Information provenance & conflict annotation",
    ],
  },
];

export const COURSES = [
  {
    id: "c1",
    name: "Claude 101",
    url: "https://anthropic.skilljar.com/claude-101",
    duration: "~30 min",
    domains: [],
    priority: "optional",
    description: "Foundations for non-technical users. Skip if experienced.",
  },
  {
    id: "c2",
    name: "AI Fluency: Framework & Foundations",
    url: "https://anthropic.skilljar.com/ai-fluency-framework-foundations",
    duration: "~1 hr",
    domains: [],
    priority: "optional",
    description: "General AI fluency. Good baseline but not exam-specific.",
  },
  {
    id: "c3",
    name: "Building with the Claude API",
    url: "https://anthropic.skilljar.com/claude-with-the-anthropic-api",
    duration: "~8 hrs",
    domains: ["d1", "d4", "d5"],
    priority: "essential",
    description:
      "Covers tool use, JSON schemas, system prompts, agentic patterns, batch API, streaming, prompt engineering. The single most important course.",
  },
  {
    id: "c4",
    name: "Claude Code in Action",
    url: "https://anthropic.skilljar.com/claude-code-in-action",
    duration: "~1 hr",
    domains: ["d3"],
    priority: "essential",
    description:
      "CLAUDE.md configuration, plan mode, CLI flags, CI/CD integration, and development workflows.",
  },
  {
    id: "c5",
    name: "Claude Code 101",
    url: "https://anthropic.skilljar.com/claude-code-101",
    duration: "~30 min",
    domains: ["d3"],
    priority: "recommended",
    description:
      "Quick intro to Claude Code basics. Useful warm-up before the in-depth course.",
  },
  {
    id: "c6",
    name: "Introduction to Model Context Protocol",
    url: "https://anthropic.skilljar.com/introduction-to-model-context-protocol",
    duration: "~2 hrs",
    domains: ["d2"],
    priority: "essential",
    description:
      "MCP tools, resources, prompts, server/client setup. Core knowledge for Domain 2.",
  },
  {
    id: "c7",
    name: "MCP: Advanced Topics",
    url: "https://anthropic.skilljar.com/model-context-protocol-advanced-topics",
    duration: "~2 hrs",
    domains: ["d2", "d1"],
    priority: "essential",
    description:
      "Advanced MCP patterns — transport, sampling, notifications. Deepens Domain 2 mastery.",
  },
  {
    id: "c8",
    name: "Introduction to Agent Skills",
    url: "https://anthropic.skilljar.com/introduction-to-agent-skills",
    duration: "~1 hr",
    domains: ["d3", "d2"],
    priority: "essential",
    description:
      "Skills, SKILL.md frontmatter (context: fork, allowed-tools), distribution. Directly tested.",
  },
  {
    id: "c9",
    name: "Introduction to Subagents",
    url: "https://anthropic.skilljar.com/introduction-to-subagents",
    duration: "~1 hr",
    domains: ["d1", "d5"],
    priority: "essential",
    description:
      "Subagent patterns, context delegation, Explore subagent. Core for multi-agent questions.",
  },
];

export const EXERCISES = [
  {
    id: "e1",
    name: "Build a Multi-Tool Agent with Escalation Logic",
    domains: ["d1", "d2", "d5"],
    steps: [
      "Define 3-4 MCP tools with detailed, differentiating descriptions",
      "Implement agentic loop with stop_reason control flow",
      "Add structured error responses (errorCategory, isRetryable)",
      "Implement a hook enforcing a business rule (e.g., refund threshold)",
      "Test with multi-concern messages and verify unified response",
    ],
  },
  {
    id: "e2",
    name: "Configure Claude Code for a Team Workflow",
    domains: ["d3", "d2"],
    steps: [
      "Create project-level CLAUDE.md with universal standards",
      "Create .claude/rules/ files with glob-pattern path scoping",
      "Create a skill with context: fork and allowed-tools restrictions",
      "Configure MCP server in .mcp.json with env var expansion",
      "Test plan mode vs direct execution on tasks of varying complexity",
    ],
  },
  {
    id: "e3",
    name: "Build a Structured Data Extraction Pipeline",
    domains: ["d4", "d5"],
    steps: [
      "Define extraction tool with JSON schema (required, optional, nullable fields)",
      "Implement validation-retry loop with specific error feedback",
      "Add few-shot examples for varied document formats",
      "Design batch processing strategy with Message Batches API",
      "Implement human review routing with field-level confidence scores",
    ],
  },
  {
    id: "e4",
    name: "Design & Debug a Multi-Agent Research Pipeline",
    domains: ["d1", "d2", "d5"],
    steps: [
      "Build coordinator agent delegating to 2+ subagents with Task tool",
      "Implement parallel subagent execution (multiple Task calls in one turn)",
      "Design structured output with claim-source mappings",
      "Implement error propagation with structured context for recovery",
      "Test with conflicting source data and verify provenance in synthesis",
    ],
  },
];

export const MILESTONES = [
  { id: "m1", label: "Complete all Essential Skilljar courses" },
  { id: "m2", label: "Complete all Recommended Skilljar courses" },
  { id: "m3", label: "Complete all 4 hands-on exercises" },
  { id: "m4", label: "Review all 5 domain topic checklists" },
  { id: "m5", label: "Take the Practice Exam" },
  { id: "m6", label: "Score ≥720 on the Certification Exam 🎉" },
];
