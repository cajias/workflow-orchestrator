interface NodeToolbarProps {
  onAddNode: (type: string) => void;
}

const NODE_TYPES = [
  {
    type: 'agent',
    label: '+ Agent Task',
    className: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
  },
  {
    type: 'sequence',
    label: '+ Sequence',
    className: 'bg-green-100 text-green-800 hover:bg-green-200',
  },
  {
    type: 'parallel',
    label: '+ Parallel',
    className: 'bg-purple-100 text-purple-800 hover:bg-purple-200',
  },
  {
    type: 'conditional',
    label: '+ Conditional',
    className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  },
];

export function NodeToolbar({ onAddNode }: NodeToolbarProps) {
  return (
    <div className="w-64 bg-white border-r border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Add Nodes</h3>
      <div className="space-y-2">
        {NODE_TYPES.map(({ type, label, className }) => (
          <button
            key={type}
            onClick={() => onAddNode(type)}
            className={`w-full px-3 py-2 rounded-md text-sm font-medium text-left ${className}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
