import React, { useState } from 'react';
import styled, { css } from 'styled-components';

import { Badge, Input, Label, Spinner, SpinnerOverlay, Stack, Text } from '../../design-system';
import { useMcpData, type McpServerWithTools } from '../../hooks/useMcpData';
import type { McpTool } from '../../lib/types';

interface McpTreeViewProps {
  onDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
}

const TreeContainer = styled.div`
  margin-top: ${({ theme }) => theme.spacing.lg};
`;

const SearchInput = styled(Input)`
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const TreeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ServerNode = styled.div<{ $expanded: boolean }>`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  overflow: hidden;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderLight};
  }
`;

const ServerHeader = styled.div`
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

  ${({ $expanded }) =>
    $expanded
      ? css`
          transform: rotate(90deg);
        `
      : css`
          transform: rotate(0deg);
        `}

  &::before {
    content: '▶';
  }
`;

const ServerInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ServerName = styled(Text)`
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ServerBadges = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  margin-left: ${({ theme }) => theme.spacing.sm};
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

const EmptyIcon = styled.div`
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  opacity: 0.5;
`;

const EmptyMessage = styled(Text)`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const ErrorContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.errorLight};
  border-radius: ${({ theme }) => theme.radii.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ErrorMessage = styled(Text)`
  color: ${({ theme }) => theme.colors.errorDark};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const StatusBadge = styled(Badge)<{ $type: 'oauth' | 'secret' | 'enabled' | 'disabled' }>`
  ${({ $type }) =>
    $type === 'oauth' &&
    css`
      background-color: #dbeafe;
      color: #1e40af;
    `}

  ${({ $type }) =>
    $type === 'secret' &&
    css`
      background-color: #fef3c7;
      color: #92400e;
    `}

  ${({ $type }) =>
    $type === 'enabled' &&
    css`
      background-color: #d1fae5;
      color: #065f46;
    `}

  ${({ $type }) =>
    $type === 'disabled' &&
    css`
      background-color: #f3f4f6;
      color: #374151;
    `}
`;

interface ServerItemProps {
  server: McpServerWithTools;
  onDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
}

function ServerBadgesComponent({ server }: { server: McpServerWithTools }) {
  return (
    <ServerBadges>
      {server.oauth && (
        <StatusBadge $type="oauth" size="sm">
          OAuth
        </StatusBadge>
      )}
      {server.secrets && (
        <StatusBadge $type="secret" size="sm">
          Secret
        </StatusBadge>
      )}
      {server.enabled ? (
        <StatusBadge $type="enabled" size="sm">
          Enabled
        </StatusBadge>
      ) : (
        <StatusBadge $type="disabled" size="sm">
          Disabled
        </StatusBadge>
      )}
    </ServerBadges>
  );
}

function ServerItem({ server, onDragStart }: ServerItemProps) {
  const [expanded, setExpanded] = useState(true);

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
    <ServerNode $expanded={expanded} data-testid="mcp-server-item">
      <ServerHeader
        onClick={() => setExpanded(!expanded)}
        draggable
        onDragStart={handleServerDragStart}
        data-testid="mcp-server-header"
      >
        <ChevronIcon $expanded={expanded} />
        <ServerInfo>
          <ServerName>{server.name}</ServerName>
        </ServerInfo>
        <ServerBadgesComponent server={server} />
      </ServerHeader>
      {expanded && server.tools.length > 0 && (
        <ToolsList>
          {server.tools.map((tool) => (
            <ToolNode
              key={tool.name}
              draggable
              onDragStart={(e) => handleToolDragStart(e, tool)}
              data-testid="mcp-tool-item"
            >
              <ToolName>{tool.name}</ToolName>
              <ToolDescription>{tool.description}</ToolDescription>
            </ToolNode>
          ))}
        </ToolsList>
      )}
    </ServerNode>
  );
}

/**
 * Filter servers and their tools based on search query
 */
function filterServers(servers: McpServerWithTools[], searchQuery: string): McpServerWithTools[] {
  return servers
    .map((server) => ({
      ...server,
      tools: server.tools.filter((tool) =>
        tool.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((server) => server.tools.length > 0 || searchQuery === '');
}

/**
 * Loading state component for MCP tree view
 */
function LoadingState() {
  return (
    <TreeContainer>
      <Label>MCP Tools</Label>
      <SpinnerOverlay>
        <Spinner size="md" />
      </SpinnerOverlay>
    </TreeContainer>
  );
}

export function McpTreeView({ onDragStart }: McpTreeViewProps) {
  const { servers, loading, error } = useMcpData();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServers = filterServers(servers, searchQuery);

  if (loading) {
    return <LoadingState />;
  }

  return (
    <TreeContainer>
      <Label>MCP Tools</Label>
      {error && (
        <ErrorContainer>
          <ErrorMessage>{error}</ErrorMessage>
        </ErrorContainer>
      )}
      <SearchInput
        fullWidth
        placeholder="Search tools..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {filteredServers.length === 0 ? (
        <EmptyState>
          <EmptyIcon>🔍</EmptyIcon>
          <EmptyMessage>
            {searchQuery ? 'No tools match your search' : 'No MCP servers available'}
          </EmptyMessage>
        </EmptyState>
      ) : (
        <TreeList data-testid="mcp-server-list">
          <Stack gap="xs">
            {filteredServers.map((server) => (
              <ServerItem key={server.name} server={server} onDragStart={onDragStart} />
            ))}
          </Stack>
        </TreeList>
      )}
    </TreeContainer>
  );
}
