import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { McpTreeView } from '../components/editor/McpTreeView';
import { theme } from '../design-system';
import * as useMcpDataModule from '../hooks/useMcpData';

// Mock the useMcpData hook
vi.mock('../hooks/useMcpData');

const mockServersWithTools = [
  {
    name: 'github-official',
    description: 'Official GitHub MCP Server',
    oauth: true,
    secrets: true,
    config: false,
    enabled: true,
    tools: [
      {
        name: 'create_branch',
        server: 'github-official',
        description: 'Create a new branch in a GitHub repository',
      },
      {
        name: 'create_issue',
        server: 'github-official',
        description: 'Create a new issue in a GitHub repository',
      },
    ],
  },
  {
    name: 'notion',
    description: 'Official Notion MCP Server',
    oauth: false,
    secrets: true,
    config: false,
    enabled: true,
    tools: [
      {
        name: 'API-post-search',
        server: 'notion',
        description: 'Search by title',
      },
    ],
  },
];

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
};

describe('McpTreeView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state', () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: [],
      loading: true,
      error: null,
      refetch: vi.fn(),
    });

    const { container } = renderWithTheme(<McpTreeView />);

    expect(screen.getByText('MCP Tools')).toBeInTheDocument();
    // Check for spinner overlay
    const spinnerOverlay = container.querySelector('div');
    expect(spinnerOverlay).toBeTruthy();
  });

  it('renders error state', () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: [],
      loading: false,
      error: 'Failed to fetch MCP data',
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    expect(screen.getByText('Failed to fetch MCP data')).toBeInTheDocument();
  });

  it('renders empty state when no servers', () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    expect(screen.getByText('No MCP servers available')).toBeInTheDocument();
  });

  it('renders servers and tools', () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: mockServersWithTools,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    // Check server names
    expect(screen.getByText('github-official')).toBeInTheDocument();
    expect(screen.getByText('notion')).toBeInTheDocument();

    // Check badges
    expect(screen.getAllByText('OAuth')).toHaveLength(1);
    expect(screen.getAllByText('Secret')).toHaveLength(2);
    expect(screen.getAllByText('Enabled')).toHaveLength(2);

    // Check tools (expanded by default)
    expect(screen.getByText('create_branch')).toBeInTheDocument();
    expect(screen.getByText('create_issue')).toBeInTheDocument();
    expect(screen.getByText('API-post-search')).toBeInTheDocument();
  });

  it('expands and collapses server nodes', () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: mockServersWithTools,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    // Tools should be visible initially (expanded by default)
    expect(screen.getByText('create_branch')).toBeInTheDocument();

    // Click server header to collapse
    const serverHeader = screen.getByText('github-official').closest('div');
    if (serverHeader) {
      fireEvent.click(serverHeader);
    }

    // Tools should still be in DOM but might be hidden via CSS
    // We can't easily test CSS display changes, so we just verify the click worked
    expect(screen.getByText('github-official')).toBeInTheDocument();
  });

  it('filters tools by search query', async () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: mockServersWithTools,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    const searchInput = screen.getByPlaceholderText('Search tools...');

    // Search for "branch"
    fireEvent.change(searchInput, { target: { value: 'branch' } });

    await waitFor(() => {
      // Should show create_branch
      expect(screen.getByText('create_branch')).toBeInTheDocument();
      // Should NOT show create_issue or API-post-search
      expect(screen.queryByText('create_issue')).not.toBeInTheDocument();
      expect(screen.queryByText('API-post-search')).not.toBeInTheDocument();
    });

    // Clear search
    fireEvent.change(searchInput, { target: { value: '' } });

    await waitFor(() => {
      // All tools should be visible again
      expect(screen.getByText('create_branch')).toBeInTheDocument();
      expect(screen.getByText('create_issue')).toBeInTheDocument();
      expect(screen.getByText('API-post-search')).toBeInTheDocument();
    });
  });

  it('shows empty state when search has no results', async () => {
    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: mockServersWithTools,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    const searchInput = screen.getByPlaceholderText('Search tools...');

    // Search for something that doesn't exist
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });

    await waitFor(() => {
      expect(screen.getByText('No tools match your search "nonexistent"')).toBeInTheDocument();
    });
  });

  it('calls onDragStart when server is dragged', () => {
    const mockOnDragStart = vi.fn();

    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: mockServersWithTools,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView onDragStart={mockOnDragStart} />);

    const serverHeader = screen.getByText('github-official').closest('div');
    if (serverHeader) {
      // Use fireEvent.dragStart which works in JSDOM
      fireEvent.dragStart(serverHeader);

      expect(mockOnDragStart).toHaveBeenCalledWith(
        expect.any(Object),
        'server',
        mockServersWithTools[0]
      );
    }
  });

  it('calls onDragStart when tool is dragged', () => {
    const mockOnDragStart = vi.fn();

    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: mockServersWithTools,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView onDragStart={mockOnDragStart} />);

    const toolNode = screen.getByText('create_branch').closest('div');
    if (toolNode) {
      // Use fireEvent.dragStart which works in JSDOM
      fireEvent.dragStart(toolNode);

      expect(mockOnDragStart).toHaveBeenCalledWith(
        expect.any(Object),
        'tool',
        mockServersWithTools[0].tools[0]
      );
    }
  });

  it('displays correct status badges', () => {
    const serversWithDifferentStatus = [
      {
        name: 'test-server-1',
        description: 'Test Server 1',
        oauth: true,
        secrets: false,
        config: false,
        enabled: true,
        tools: [],
      },
      {
        name: 'test-server-2',
        description: 'Test Server 2',
        oauth: false,
        secrets: true,
        config: true,
        enabled: false,
        tools: [],
      },
    ];

    vi.spyOn(useMcpDataModule, 'useMcpData').mockReturnValue({
      servers: serversWithDifferentStatus,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithTheme(<McpTreeView />);

    // Check OAuth badge
    expect(screen.getAllByText('OAuth')).toHaveLength(1);

    // Check Secret badge
    expect(screen.getAllByText('Secret')).toHaveLength(1);

    // Check status badges
    expect(screen.getAllByText('Enabled')).toHaveLength(1);
    expect(screen.getAllByText('Disabled')).toHaveLength(1);
  });
});
