import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

interface AgentTaskNodeData {
  name: string;
  prompt: string;
  timeout?: string;
}

export function AgentTaskNode({ data }: NodeProps<AgentTaskNodeData>) {
  return (
    <div className="px-4 py-3 shadow-lg rounded-lg bg-blue-100 border-2 border-blue-500 min-w-[200px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />

      <div className="flex items-center gap-2 mb-1">
        <div className="w-3 h-3 bg-blue-500 rounded-full" />
        <div className="font-bold text-sm text-gray-800">Agent Task</div>
      </div>

      <div className="text-xs font-semibold text-gray-900 mb-1">{data.name}</div>

      <div className="text-xs text-gray-600 truncate max-w-[180px]" title={data.prompt}>
        {data.prompt}
      </div>

      {data.timeout && <div className="text-xs text-gray-500 mt-1">Timeout: {data.timeout}</div>}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  );
}
