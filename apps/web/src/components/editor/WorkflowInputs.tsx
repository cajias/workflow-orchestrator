interface WorkflowInputsProps {
  name: string;
  description: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
}

export function WorkflowInputs({
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: WorkflowInputsProps) {
  return (
    <div className="flex-1 max-w-xl">
      <input
        type="text"
        placeholder="Workflow Name"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        className="text-2xl font-bold text-gray-900 border-none outline-none w-full"
      />
      <input
        type="text"
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        className="text-sm text-gray-600 border-none outline-none w-full mt-1"
      />
    </div>
  );
}
