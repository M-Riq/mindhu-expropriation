interface BadgeProps {
  label: string;
  variant?: 'green' | 'blue' | 'yellow' | 'red' | 'gray' | 'orange';
}

const variants = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  yellow: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  gray: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  orange: 'bg-orange-50 text-orange-700 ring-orange-600/20',
};

export function Badge({ label, variant = 'gray' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${variants[variant]}`}
    >
      {label}
    </span>
  );
}

export function roleBadge(role: string) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    administrator: { label: 'Administrateur', variant: 'red' },
    supervisor: { label: 'Superviseur', variant: 'blue' },
    field_agent: { label: 'Agent de terrain', variant: 'green' },
  };
  const config = map[role] ?? { label: role, variant: 'gray' };
  return <Badge label={config.label} variant={config.variant} />;
}
