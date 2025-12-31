import React, { useState } from 'react';
import styled from 'styled-components';

import { Badge, Input, Label, Text } from '../../design-system';
import type { McpServerWithTools } from '../../hooks/useMcpData';
import type { McpTool } from '../../lib/types';

interface CollapsedMcpViewProps {
  servers: McpServerWithTools[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onBrowseClick: () => void;
  onDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const BrowseButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.xs};
  transition: all ${({ theme }) => theme.transitions.fast};
  white-space: nowrap;

  &:hover {
    color: ${({ theme }) => theme.colors.primaryHover};
    text-decoration: underline;
  }
`;

const SearchInput = styled(Input)`
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const ServerList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ServerSummaryItem = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  overflow: hidden;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderLight};
  }
`;

const ServerSummaryHeader = styled.div`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  user-select: none;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const ChevronIcon = styled.span<{ $expanded: boolean }>`
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: ${({ theme }) => theme.spacing.xs};
  transition: transform ${({ theme }) => theme.transitions.fast};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 10px;
  transform: ${({ $expanded }) => ($expanded ? 'rotate(90deg)' : 'rotate(0deg)')};

  &::before {
    content: '▶';
  }
`;

const ServerInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ServerName = styled(Text)`
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ToolCountBadge = styled(Badge)`
  background-color: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.background};
  flex-shrink: 0;
`;

const ToolsList = styled.div`
  padding-left: ${({ theme }) => theme.spacing.lg};
  padding-right: ${({ theme }) => theme.spacing.sm};
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ToolNode = styled.div`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: ${({ theme }) => theme.radii.sm};
  cursor: grab;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }

  &:active {
    cursor: grabbing;
  }
`;

const ToolName = styled(Text)`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  margin-bottom: 2px;
`;

const ToolDescription = styled(Text)`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const EmptyState = styled.div`
  padding: ${({ theme }) => theme.spacing.xl};
  text-align: center;
`;

const EmptyMessage = styled(Text)`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

interface ServerSummaryProps {
  server: McpServerWithTools;
  onDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
}

function ServerSummary({ server, onDragStart }: ServerSummaryProps) {
  const [expanded, setExpanded] = useState(false);

  const handleServerDragStart = (event: React.DragEvent) => {
    if (onDragStart) {
      onDragStart(event, 'server', server);
    }
  };

  const handleToolDragStart = (event: React.DragEvent, tool: McpTool) => {
    if (onDragStart) {
      onDragStart(event, 'tool', tool);
    }
  };

  return (
    <ServerSummaryItem data-testid="mcp-server-summary">
      <ServerSummaryHeader
        onClick={() => setExpanded(!expanded)}
        draggable
        onDragStart={handleServerDragStart}
        data-testid="mcp-server-summary-header"
        role="button"
        aria-expanded={expanded}
        aria-label={`${server.name} - ${server.tools.length} tools`}
      >
        <ChevronIcon $expanded={expanded} aria-hidden="true" />
        <ServerInfo>
          <ServerName>{server.name}</ServerName>
          <ToolCountBadge size="sm" aria-label={`${server.tools.length} tools`}>
            {server.tools.length}
          </ToolCountBadge>
        </ServerInfo>
      </ServerSummaryHeader>
      {expanded && server.tools.length > 0 && (
        <ToolsList role="list" aria-label={`Tools from ${server.name}`}>
          {server.tools.map((tool) => (
            <ToolNode
              key={tool.name}
              draggable
              onDragStart={(e) => handleToolDragStart(e, tool)}
              data-testid="mcp-tool-item"
              role="listitem"
              aria-label={tool.name}
            >
              <ToolName>{tool.name}</ToolName>
              <ToolDescription>{tool.description}</ToolDescription>
            </ToolNode>
          ))}
        </ToolsList>
      )}
    </ServerSummaryItem>
  );
}

export function CollapsedMcpView({
  servers,
  searchQuery,
  onSearchChange,
  onBrowseClick,
  onDragStart,
}: CollapsedMcpViewProps) {
  return (
    <Container>
      <Header>
        <Label>MCP Tools</Label>
        <BrowseButton onClick={onBrowseClick} aria-label="Browse all tools">
          Browse All &gt;
        </BrowseButton>
      </Header>
      <SearchInput
        fullWidth
        placeholder="Search tools..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search MCP tools"
      />
      {servers.length === 0 ? (
        <EmptyState>
          <EmptyMessage>
            {searchQuery ? 'No tools match your search' : 'No MCP servers available'}
          </EmptyMessage>
        </EmptyState>
      ) : (
        <ServerList role="list" aria-label="MCP servers">
          {servers.map((server) => (
            <ServerSummary key={server.name} server={server} onDragStart={onDragStart} />
          ))}
        </ServerList>
      )}
    </Container>
  );
}
