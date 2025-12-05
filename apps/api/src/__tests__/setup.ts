/**
 * Test Setup
 *
 * Global setup for Vitest tests.
 * Mocks the Temporal client to avoid external dependencies.
 */
import { vi, beforeEach } from 'vitest';

// Mock the entire temporal-client module
vi.mock('../temporal-client', () => {
  const mockWorkflows = new Map();

  return {
    getTemporalClient: vi.fn().mockResolvedValue({
      workflow: {
        list: vi.fn().mockReturnValue([]),
        start: vi.fn(),
        getHandle: vi.fn(),
      },
      connection: {
        close: vi.fn(),
      },
    }),
    closeTemporalClient: vi.fn().mockResolvedValue(undefined),
    listWorkflowExecutions: vi.fn().mockResolvedValue([]),
    getWorkflowHandle: vi.fn().mockImplementation((workflowId: string) => {
      const workflow = mockWorkflows.get(workflowId);
      if (!workflow) {
        return Promise.reject(new Error(`Workflow ${workflowId} not found`));
      }
      return Promise.resolve({
        describe: vi.fn().mockResolvedValue({
          type: 'agentSessionWorkflow',
          status: { name: workflow.status || 'RUNNING' },
          startTime: new Date(),
          closeTime: workflow.closeTime,
        }),
        query: vi.fn().mockImplementation((queryName: string) => {
          if (queryName === 'getAgentSession') {
            return Promise.resolve(workflow.agentSession || null);
          }
          if (queryName === 'getAgentOutput') {
            return Promise.resolve(workflow.output || []);
          }
          return Promise.resolve(null);
        }),
        signal: vi.fn().mockResolvedValue(undefined),
      });
    }),
    startWorkflow: vi.fn().mockImplementation((workflowId: string) => {
      const workflow = {
        workflowId,
        status: 'RUNNING',
        agentSession: null,
        output: [],
        closeTime: undefined,
      };
      mockWorkflows.set(workflowId, workflow);
      return Promise.resolve({
        workflowId,
        runId: `run-${Date.now()}`,
      });
    }),
    // Export for tests to manipulate
    __mockWorkflows: mockWorkflows,
  };
});

// Reset mocks between tests
beforeEach(() => {
  vi.clearAllMocks();
});
