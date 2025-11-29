interface InfoFieldProps {
  label: string;
  value: string;
  mono?: boolean;
}

export function InfoField({ label, value, mono = false }: InfoFieldProps) {
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500">{label}</h3>
      <p className={`mt-1 text-sm text-gray-900 ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  );
}
