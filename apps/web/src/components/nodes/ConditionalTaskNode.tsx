import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

interface ConditionalTaskNodeData {
  name: string;
  condition: string;
}

export function ConditionalTaskNode({ data }: NodeProps<ConditionalTaskNodeData>) {
  return (
    <div className="px-4 py-3 shadow-lg rounded-lg bg-yellow-100 border-2 border-yellow-500 min-w-[200px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />

      <div className="flex items-center gap-2 mb-1">
        <div className="w-3 h-3 bg-yellow-500 rounded-full" />
        <div className="font-bold text-sm text-gray-800">Conditional</div>
      </div>

      <div className="text-xs font-semibold text-gray-900 mb-1">{data.name}</div>

      <div className="text-xs text-gray-600 truncate max-w-[180px]" title={data.condition}>
        If: {data.condition}
      </div>

      <Handle type="source" position={Position.Bottom} id="then" className="w-3 h-3" />
      <Handle type="source" position={Position.Bottom} id="else" className="w-3 h-3 right-4" />
    </div>
  );
}
