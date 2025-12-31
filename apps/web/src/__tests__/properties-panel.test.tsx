/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import type { Edge, Node } from 'reactflow';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { PropertiesPanel } from '../components/editor/PropertiesPanel';
import type { NodeData } from '../components/editor/FlowCanvas';
import { theme } from '../design-system/theme';

// Mock the API module
vi.mock('../lib/api', () => ({
  agentApi: {
    list: vi.fn().mockResolvedValue({
      agents: [
        { name: 'claude', description: 'Claude AI agent' },
        { name: 'echo', description: 'Echo agent for testing' },
      ],
    }),
  },
}));

// Helper to wrap components with theme
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
};

describe('PropertiesPanel', () => {
  const mockOnNodeUpdate = vi.fn();
  const mockOnEdgeUpdate = vi.fn();
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Empty State', () => {
    it('should show empty state when no selection', () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={null}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={false}
        />
      );

      // Panel is in DOM but hidden (isOpen=false and no selection)
      expect(screen.getByText(/Select a node or edge/i)).toBeInTheDocument();
    });

    it('should show empty state when panel is open but no selection', () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={null}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      // Panel should show empty state when no selection
      expect(screen.getByText(/Select a node or edge/i)).toBeInTheDocument();
    });
  });

  describe('Agent Task Node Properties', () => {
    const agentNode: Node<NodeData> = {
      id: 'node-1',
      type: 'agent',
      position: { x: 0, y: 0 },
      data: {
        name: 'Test Task',
        prompt: 'Do something',
        agentType: 'claude',
        model: 'claude-sonnet-4',
        timeout: '30m',
      },
    };

    it('should display agent node properties', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={agentNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('Test Task')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Do something')).toBeInTheDocument();
        expect(screen.getByDisplayValue('30m')).toBeInTheDocument();
      });
    });

    it('should update node name when changed', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={agentNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const nameInput = await screen.findByDisplayValue('Test Task');
      fireEvent.change(nameInput, { target: { value: 'Updated Task' } });

      expect(mockOnNodeUpdate).toHaveBeenCalledWith('node-1', { name: 'Updated Task' });
    });

    it('should update node prompt when changed', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={agentNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const promptInput = await screen.findByDisplayValue('Do something');
      fireEvent.change(promptInput, { target: { value: 'Updated prompt' } });

      expect(mockOnNodeUpdate).toHaveBeenCalledWith('node-1', { prompt: 'Updated prompt' });
    });

    it('should close panel when close button clicked', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={agentNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const closeButton = screen.getByText('✕');
      fireEvent.click(closeButton);

      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Tool Node Properties', () => {
    const toolNode: Node<NodeData> = {
      id: 'node-2',
      type: 'tool',
      position: { x: 0, y: 0 },
      data: {
        name: 'read-config',
        toolType: 'Read',
        serverName: 'filesystem',
        description: 'Read configuration files',
      },
    };

    it('should display tool node properties', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={toolNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('read-config')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Read')).toBeInTheDocument();
        expect(screen.getByDisplayValue('filesystem')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Read configuration files')).toBeInTheDocument();
      });
    });

    it('should update tool name when changed', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={toolNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const nameInput = await screen.findByDisplayValue('read-config');
      fireEvent.change(nameInput, { target: { value: 'write-config' } });

      expect(mockOnNodeUpdate).toHaveBeenCalledWith('node-2', { name: 'write-config' });
    });
  });

  describe('Container Node Properties', () => {
    const containerNode: Node<NodeData> = {
      id: 'node-3',
      type: 'sequenceContainer',
      position: { x: 0, y: 0 },
      data: {
        name: 'Sequential Tasks',
        description: 'Run tasks in sequence',
      },
    };

    it('should display container node properties', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={containerNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('Sequential Tasks')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Run tasks in sequence')).toBeInTheDocument();
      });
    });

    it('should update container name when changed', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={containerNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const nameInput = await screen.findByDisplayValue('Sequential Tasks');
      fireEvent.change(nameInput, { target: { value: 'Updated Container' } });

      expect(mockOnNodeUpdate).toHaveBeenCalledWith('node-3', { name: 'Updated Container' });
    });
  });

  describe('Edge Properties', () => {
    const toolAgentEdge: Edge = {
      id: 'edge-1',
      source: 'tool-1',
      target: 'agent-1',
      type: 'toolAgent',
      data: {
        requiresPermission: false,
        toolName: 'Read',
        description: '',
      },
    };

    it('should display edge properties', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={null}
          selectedEdge={toolAgentEdge}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Free to Use')).toBeInTheDocument();
        expect(screen.getByText('Requires Permission')).toBeInTheDocument();
      });
    });

    it('should update permission level when changed', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={null}
          selectedEdge={toolAgentEdge}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const requiresPermissionRadio = screen.getByLabelText(/Requires Permission/i);
      fireEvent.click(requiresPermissionRadio);

      await waitFor(() => {
        expect(mockOnEdgeUpdate).toHaveBeenCalledWith(
          'edge-1',
          expect.objectContaining({ requiresPermission: true })
        );
      });
    });

    it('should update edge description when changed', async () => {
      renderWithTheme(
        <PropertiesPanel
          selectedNode={null}
          selectedEdge={toolAgentEdge}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      const descriptionInput = screen.getByPlaceholderText(/Add notes about this tool permission/i);
      fireEvent.change(descriptionInput, { target: { value: 'This tool needs approval' } });

      expect(mockOnEdgeUpdate).toHaveBeenCalledWith(
        'edge-1',
        expect.objectContaining({ description: 'This tool needs approval' })
      );
    });
  });

  describe('Panel Behavior', () => {
    it('should be hidden when isOpen is false', () => {
      const agentNode: Node<NodeData> = {
        id: 'node-1',
        type: 'agent',
        position: { x: 0, y: 0 },
        data: { name: 'Test', prompt: 'Test prompt', agentType: 'claude' },
      };

      renderWithTheme(
        <PropertiesPanel
          selectedNode={agentNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={false}
        />
      );

      // Panel content should still be in DOM (even when hidden via CSS transform)
      expect(screen.getByText(/Properties/i)).toBeInTheDocument();
    });

    it('should show correct title for node selection', async () => {
      const agentNode: Node<NodeData> = {
        id: 'node-1',
        type: 'agent',
        position: { x: 0, y: 0 },
        data: { name: 'Test', prompt: 'Test prompt', agentType: 'claude' },
      };

      renderWithTheme(
        <PropertiesPanel
          selectedNode={agentNode}
          selectedEdge={null}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      expect(screen.getByText('agent Properties')).toBeInTheDocument();
    });

    it('should show correct title for edge selection', async () => {
      const edge: Edge = {
        id: 'edge-1',
        source: 'tool-1',
        target: 'agent-1',
        type: 'toolAgent',
        data: { requiresPermission: false },
      };

      renderWithTheme(
        <PropertiesPanel
          selectedNode={null}
          selectedEdge={edge}
          onNodeUpdate={mockOnNodeUpdate}
          onEdgeUpdate={mockOnEdgeUpdate}
          onClose={mockOnClose}
          isOpen={true}
        />
      );

      expect(screen.getByText('Edge Properties')).toBeInTheDocument();
    });
  });
});
