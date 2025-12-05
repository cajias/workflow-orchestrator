import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styled from 'styled-components';

interface AgentTaskNodeData {
  name: string;
  prompt: string;
  agentType?: string;
  model?: string;
  timeout?: string;
}

const NodeContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: #dbeafe;
  border: 2px solid #3b82f6;
  min-width: 200px;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    box-shadow: ${({ theme }) => theme.shadows.lg};
    transform: translateY(-2px);
  }
`;

const NodeHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const NodeIcon = styled.div`
  width: 12px;
  height: 12px;
  background-color: #3b82f6;
  border-radius: 50%;
`;

const NodeLabel = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: #1f2937;
`;

const NodeTitle = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: #111827;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const NodePrompt = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: #4b5563;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const NodeMeta = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: #6b7280;
  margin-top: ${({ theme }) => theme.spacing.xs};
`;

const StyledHandle = styled(Handle)`
  width: 12px;
  height: 12px;
  background-color: #3b82f6;
  border: 2px solid white;
`;

export function AgentTaskNode({ data }: NodeProps<AgentTaskNodeData>) {
  return (
    <NodeContainer>
      <StyledHandle type="target" position={Position.Top} />

      <NodeHeader>
        <NodeIcon />
        <NodeLabel>Agent Task</NodeLabel>
      </NodeHeader>

      <NodeTitle>{data.name}</NodeTitle>

      <NodePrompt title={data.prompt}>{data.prompt}</NodePrompt>

      {data.agentType && <NodeMeta>Agent: {data.agentType}</NodeMeta>}
      {data.model && <NodeMeta>Model: {data.model}</NodeMeta>}
      {data.timeout && <NodeMeta>Timeout: {data.timeout}</NodeMeta>}

      <StyledHandle type="source" position={Position.Bottom} />
    </NodeContainer>
  );
}
