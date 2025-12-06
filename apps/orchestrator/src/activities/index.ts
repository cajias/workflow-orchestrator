/**
 * Temporal Activities
 *
 * Activities are the building blocks of workflows - they perform the actual work
 * like calling APIs, executing tools, or interacting with external systems.
 */

// Re-export agent execution activities
export {
  executeAgent,
  executeAgentWithSession,
  interruptAgent,
  checkAgentHealth,
  getAgentAttachInfo,
  listActiveSessions,
  getSessionByTaskId,
  type AgentExecutionInput,
  type AgentExecutionResult,
  type AgentSessionInput,
  type AgentSessionResult,
} from './agent';
