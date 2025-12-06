import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

interface SequenceTaskNodeData {
  name: string;
  taskCount: number;
}

export function SequenceTaskNode({ data }: NodeProps<SequenceTaskNodeData>) {
  return (
    <div className="px-4 py-3 shadow-lg rounded-lg bg-green-100 border-2 border-green-500 min-w-[200px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />

      <div className="flex items-center gap-2 mb-1">
        <div className="w-3 h-3 bg-green-500 rounded-full" />
        <div className="font-bold text-sm text-gray-800">Sequence</div>
      </div>

      <div className="text-xs font-semibold text-gray-900 mb-1">{data.name}</div>

      <div className="text-xs text-gray-600">
        {data.taskCount} task{data.taskCount !== 1 ? 's' : ''} in sequence
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  );
}
