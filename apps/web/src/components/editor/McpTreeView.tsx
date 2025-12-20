import React, { useState } from 'react';
import styled, { css } from 'styled-components';

import { Badge, Input, Label, Spinner, SpinnerOverlay, Stack, Text } from '../../design-system';
import { useMcpData, type McpServerWithTools } from '../../hooks/useMcpData';
import type { McpTool } from '../../lib/types';

import { CollapsedMcpView } from './CollapsedMcpView';

interface McpTreeViewProps {
  mode?: 'expanded' | 'collapsed';
  showBrowseButton?: boolean;
  onBrowseClick?: () => void;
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

const ServerHeader = styled.button`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  user-select: none;
  width: 100%;
  background: none;
  border: none;
  text-align: left;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -2px;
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

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -2px;
  }

  &:focus {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryLight}40;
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
  display: inline-flex;
  align-items: center;
  gap: 4px;

  ${({ $type, theme }) =>
    $type === 'oauth' &&
    css`
      background-color: ${theme.badges.oauth.background};
      color: ${theme.badges.oauth.text};
    `}

  ${({ $type, theme }) =>
    $type === 'secret' &&
    css`
      background-color: ${theme.badges.secret.background};
      color: ${theme.badges.secret.text};
    `}

  ${({ $type, theme }) =>
    $type === 'enabled' &&
    css`
      background-color: ${theme.badges.enabled.background};
      color: ${theme.badges.enabled.text};
    `}

  ${({ $type, theme }) =>
    $type === 'disabled' &&
    css`
      background-color: ${theme.badges.disabled.background};
      color: ${theme.badges.disabled.text};
    `}
`;

const BadgeIcon = styled.span`
  display: inline-block;
  font-size: 14px;
  line-height: 1;
`;

const badgeIcons = {
  oauth: '🔐',
  secret: '🗝️',
  enabled: '✓',
  disabled: '○',
};

const SrOnly = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
`;

const SearchHelp = styled.div`
  font-size: 12px;
  margin-top: 4px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/**
 * Focus next focusable item in the tree
 */
function focusNextItem(currentElement: Element) {
  const allFocusable = document.querySelectorAll(
    '[data-testid="mcp-server-header"], [data-tool-index]'
  );
  const currentIndex = Array.from(allFocusable).indexOf(currentElement);
  if (currentIndex >= 0 && currentIndex < allFocusable.length - 1) {
    (allFocusable[currentIndex + 1] as HTMLElement).focus();
  }
}

/**
 * Focus previous focusable item in the tree
 */
function focusPreviousItem(currentElement: Element) {
  const allFocusable = document.querySelectorAll(
    '[data-testid="mcp-server-header"], [data-tool-index]'
  );
  const currentIndex = Array.from(allFocusable).indexOf(currentElement);
  if (currentIndex > 0) {
    (allFocusable[currentIndex - 1] as HTMLElement).focus();
  }
}

interface ServerItemProps {
  server: McpServerWithTools;
  onDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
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

  const handleServerClick = () => {
    setExpanded(!expanded);
  };

  const handleServerKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        setExpanded(!expanded);
        break;
      case 'ArrowDown':
        event.preventDefault();
        focusNextItem(event.currentTarget);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusPreviousItem(event.currentTarget);
        break;
      case 'ArrowRight':
        if (!expanded) {
          event.preventDefault();
          setExpanded(true);
        }
        break;
      case 'ArrowLeft':
        if (expanded) {
          event.preventDefault();
          setExpanded(false);
        }
        break;
    }
  };

  const handleToolKeyDown = (event: React.KeyboardEvent, index: number) => {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        if (index === 0) {
          // Focus the server header
          const serverHeader = event.currentTarget
            .closest('[data-testid="mcp-server-item"]')
            ?.querySelector('[data-testid="mcp-server-header"]') as HTMLElement;
          serverHeader?.focus();
        } else {
          // Focus previous tool
          const toolNodes =
            event.currentTarget.parentElement?.querySelectorAll('[data-tool-index]');
          if (toolNodes && toolNodes[index - 1]) {
            (toolNodes[index - 1] as HTMLElement).focus();
          }
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        {
          const toolNodes =
            event.currentTarget.parentElement?.querySelectorAll('[data-tool-index]');
          if (toolNodes && index < toolNodes.length - 1) {
            (toolNodes[index + 1] as HTMLElement).focus();
          } else {
            // Focus next server header
            focusNextItem(event.currentTarget);
          }
        }
        break;
    }
  };

  return (
    <ServerNode $expanded={expanded} data-testid="mcp-server-item">
      <ServerHeader
        type="button"
        onClick={handleServerClick}
        onKeyDown={handleServerKeyDown}
        aria-expanded={expanded}
        aria-controls={`tools-${server.name}`}
        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${server.name} MCP server. ${server.tools.length} tools available`}
        draggable
        onDragStart={handleServerDragStart}
        data-testid="mcp-server-header"
      >
        <ChevronIcon $expanded={expanded} aria-hidden="true" />
        <ServerInfo>
          <ServerName>{server.name}</ServerName>
        </ServerInfo>
        <ServerBadges>
          {server.oauth && (
            <StatusBadge $type="oauth" size="sm" title="OAuth authentication required">
              <BadgeIcon aria-hidden="true">{badgeIcons.oauth}</BadgeIcon>
              OAuth
            </StatusBadge>
          )}
          {server.secrets && (
            <StatusBadge $type="secret" size="sm" title="Secret credentials required">
              <BadgeIcon aria-hidden="true">{badgeIcons.secret}</BadgeIcon>
              Secret
            </StatusBadge>
          )}
          {server.enabled ? (
            <StatusBadge $type="enabled" size="sm" title="Server is enabled and operational">
              <BadgeIcon aria-hidden="true">{badgeIcons.enabled}</BadgeIcon>
              Enabled
            </StatusBadge>
          ) : (
            <StatusBadge $type="disabled" size="sm" title="Server is disabled">
              <BadgeIcon aria-hidden="true">{badgeIcons.disabled}</BadgeIcon>
              Disabled
            </StatusBadge>
          )}
        </ServerBadges>
      </ServerHeader>
      {expanded && server.tools.length > 0 && (
        <ToolsList id={`tools-${server.name}`} role="region" aria-label={`${server.name} tools`}>
          {server.tools.map((tool, index) => (
            <ToolNode
              key={tool.name}
              data-tool-index={index}
              tabIndex={0}
              onKeyDown={(event) => handleToolKeyDown(event, index)}
              draggable
              onDragStart={(e) => handleToolDragStart(e, tool)}
              data-testid="mcp-tool-item"
              title={tool.description}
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

export function McpTreeView({ mode = 'expanded', onBrowseClick, onDragStart }: McpTreeViewProps) {
  const { servers, loading, error } = useMcpData();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServers = filterServers(servers, searchQuery);
  const totalTools = filteredServers.reduce((sum, s) => sum + s.tools.length, 0);

  if (loading) {
    return <LoadingState />;
  }

  // Render collapsed view
  if (mode === 'collapsed') {
    if (!onBrowseClick) {
      console.warn('McpTreeView: onBrowseClick callback is required when mode="collapsed"');
    }
    return (
      <CollapsedMcpView
        servers={filteredServers}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onBrowseClick={onBrowseClick || (() => {})}
        onDragStart={onDragStart}
      />
    );
  }

  // Render expanded view (default)
  return (
    <TreeContainer>
      <Label htmlFor="mcp-search">MCP Tools</Label>
      {error && (
        <ErrorContainer role="alert">
          <ErrorMessage>{error}</ErrorMessage>
        </ErrorContainer>
      )}
      <SearchInput
        id="mcp-search"
        fullWidth
        placeholder="Search tools..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        aria-label="Search MCP tools by name or description"
        aria-describedby="search-help"
      />
      <SearchHelp id="search-help">Type to filter tools by name</SearchHelp>

      <SrOnly aria-live="polite" aria-atomic="true">
        {filteredServers.length} MCP server{filteredServers.length !== 1 ? 's' : ''} available
        {totalTools > 0 && (
          <>
            , containing {totalTools} tool{totalTools !== 1 ? 's' : ''}
          </>
        )}
      </SrOnly>

      {filteredServers.length === 0 ? (
        <EmptyState role="status" aria-live="polite">
          <EmptyIcon aria-hidden="true">🔍</EmptyIcon>
          <EmptyMessage>
            {searchQuery
              ? `No tools match your search "${searchQuery}"`
              : 'No MCP servers available'}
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
