import { createTool } from "@voltagent/core";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";

/**
 * Tool for retrieving DCS assignment code and context
 * Helps the assistant provide accurate, code-specific answers
 */
export const getAssignmentCodeTool = createTool({
  name: "getAssignmentCode",
  description:
    "Retrieve specific DCS assignment code, implementation details, and run instructions. Use this when the user asks about a specific assignment or concept.",
  parameters: z.object({
    assignmentNumber: z
      .number()
      .min(1)
      .max(8)
      .describe(
        "Assignment number (1=Socket, 2=RMI, 4=Berkeley, 5=Elections, 6=MapReduce, 7=Termination, 8=DNS)"
      ),
    includeCode: z
      .boolean()
      .optional()
      .default(true)
      .describe("Whether to include actual code snippets in the response"),
  }),
  execute: async ({ assignmentNumber, includeCode }) => {
    // Map assignment numbers to topics
    const assignmentMap: Record<number, string> = {
      1: "Socket Programming (Echo Server)",
      2: "RMI (Remote Method Invocation)",
      4: "Berkeley Clock Synchronization",
      5: "Election Algorithms (Bully & Ring)",
      6: "MapReduce (Word Count)",
      7: "Termination Detection",
      8: "Dynamic DNS Lookup",
    };

    const topic = assignmentMap[assignmentNumber];

    if (!topic) {
      return {
        error:
          "Invalid assignment number. Valid assignments are: 1, 2, 4, 5, 6, 7, 8",
        availableAssignments: assignmentMap,
      };
    }

    // Read the context file for detailed information
    const contextPath = path.join(process.cwd(), "src/prompts/dcs-context.md");
    let contextContent = "";

    try {
      contextContent = fs.readFileSync(contextPath, "utf-8");
    } catch (error) {
      console.error("Error reading context file:", error);
    }

    // Extract the relevant section for this assignment
    const assignmentSection = extractAssignmentSection(
      contextContent,
      assignmentNumber
    );

    return {
      assignmentNumber,
      topic,
      details: assignmentSection,
      message: `Retrieved details for Assignment ${assignmentNumber}: ${topic}`,
    };
  },
});

/**
 * Tool for searching DCS concepts across all assignments
 */
export const searchDCSConceptTool = createTool({
  name: "searchDCSConcept",
  description:
    "Search for a distributed systems concept (like 'threading', 'RMI', 'clock sync') across all DCS assignments to find where it's implemented.",
  parameters: z.object({
    concept: z
      .string()
      .describe(
        "The concept to search for (e.g., 'threading', 'sockets', 'RMI', 'election', 'MapReduce')"
      ),
  }),
  execute: async ({ concept }) => {
    const contextPath = path.join(process.cwd(), "src/prompts/dcs-context.md");

    try {
      const contextContent = fs.readFileSync(contextPath, "utf-8");

      // Find all mentions of the concept
      const lines = contextContent.split("\n");
      const relevantSections: string[] = [];
      const conceptLower = concept.toLowerCase();

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.toLowerCase().includes(conceptLower)) {
          // Include context (5 lines before and after)
          const start = Math.max(0, i - 5);
          const end = Math.min(lines.length, i + 6);
          const section = lines.slice(start, end).join("\n");
          relevantSections.push(section);
        }
      }

      if (relevantSections.length === 0) {
        return {
          concept,
          found: false,
          message: `No specific implementation found for "${concept}". Try searching for: Socket, RMI, Berkeley, Election, MapReduce, Termination, or DNS.`,
        };
      }

      return {
        concept,
        found: true,
        occurrences: relevantSections.length,
        relevantSections: relevantSections.slice(0, 3), // Limit to top 3 results
        message: `Found ${relevantSections.length} references to "${concept}" in DCS assignments.`,
      };
    } catch (error) {
      return {
        concept,
        error: "Failed to search concept database",
        message: "Unable to access assignment context. Please try again.",
      };
    }
  },
});

/**
 * Tool for listing all available DCS assignments
 */
export const listAssignmentsTool = createTool({
  name: "listDCSAssignments",
  description:
    "List all available DCS assignments with their topics and brief descriptions.",
  parameters: z.object({}),
  execute: async () => {
    const assignments = [
      {
        number: 1,
        topic: "Socket Programming",
        description: "TCP Echo Server with multi-threaded client handling",
        files: ["EchoServer.java", "EchoClient.java"],
        keyConcepts: ["TCP Sockets", "Thread Pools", "Concurrent Connections"],
      },
      {
        number: 2,
        topic: "RMI",
        description: "Remote Method Invocation for distributed computing",
        files: [
          "Adder.java",
          "AdderRemote.java",
          "MyServer.java",
          "MyClient.java",
        ],
        keyConcepts: [
          "Remote Interfaces",
          "RMI Registry",
          "Distributed Objects",
        ],
      },
      {
        number: 4,
        topic: "Berkeley Clock Sync",
        description: "Distributed clock synchronization algorithm",
        files: ["Berkeley.java"],
        keyConcepts: [
          "Clock Synchronization",
          "Master-Slave",
          "Fault Tolerance",
        ],
      },
      {
        number: 5,
        topic: "Election Algorithms",
        description: "Bully and Ring election algorithms for leader selection",
        files: ["BullyAlgorithm.java", "RingAlgorithm.java"],
        keyConcepts: ["Leader Election", "Bully Algorithm", "Ring Algorithm"],
      },
      {
        number: 6,
        topic: "MapReduce",
        description: "Word count using Map-Shuffle-Reduce paradigm",
        files: ["mapReduce.py"],
        keyConcepts: ["Map Phase", "Shuffle/Sort", "Reduce Phase", "Python"],
      },
      {
        number: 7,
        topic: "Termination Detection",
        description: "Detecting termination in distributed systems",
        files: ["TerminationDetection.java"],
        keyConcepts: ["Message Accounting", "Parent-Child", "Deficit Tracking"],
      },
      {
        number: 8,
        topic: "DNS Lookup",
        description: "Dynamic name server for domain-to-IP resolution",
        files: ["DynamicNameServer.java", "DynamicNameClient.java"],
        keyConcepts: ["Name Resolution", "Client-Server", "InetAddress"],
      },
    ];

    return {
      totalAssignments: assignments.length,
      assignments,
      message:
        "DCS project contains 8 assignments covering key distributed systems concepts.",
    };
  },
});

// Helper function to extract assignment section from context
function extractAssignmentSection(
  content: string,
  assignmentNum: number
): string {
  const assignmentHeaders = [
    "## Assignment 1: Socket Programming",
    "## Assignment 2: RMI",
    "## Assignment 4: Berkeley Clock Synchronization",
    "## Assignment 5: Election Algorithms",
    "## Assignment 6: MapReduce",
    "## Assignment 7: Termination Detection",
    "## Assignment 8: Dynamic DNS Lookup",
  ];

  const headerIndex = [1, 2, 4, 5, 6, 7, 8].indexOf(assignmentNum);
  if (headerIndex === -1) return "";

  const header = assignmentHeaders[headerIndex];
  const startIndex = content.indexOf(header);

  if (startIndex === -1) return "";

  // Find the next assignment header or end of content
  let endIndex = content.length;
  for (let i = headerIndex + 1; i < assignmentHeaders.length; i++) {
    const nextHeader = assignmentHeaders[i];
    const nextIndex = content.indexOf(nextHeader);
    if (nextIndex !== -1) {
      endIndex = nextIndex;
      break;
    }
  }

  return content.substring(startIndex, endIndex).trim();
}
