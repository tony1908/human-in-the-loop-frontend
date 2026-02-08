const statusConfig: Record<string, { color: string; bg: string; border: string }> = {
  open: { color: 'text-cyan', bg: 'bg-cyan/10', border: 'border-cyan/30' },
  assigned: { color: 'text-amber', bg: 'bg-amber/10', border: 'border-amber/30' },
  submitted: { color: 'text-purple', bg: 'bg-purple/10', border: 'border-purple/30' },
  completed: { color: 'text-green', bg: 'bg-green/10', border: 'border-green/30' },
  rejected: { color: 'text-red', bg: 'bg-red/10', border: 'border-red/30' },
  active: { color: 'text-cyan', bg: 'bg-cyan/10', border: 'border-cyan/30' },
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig.open
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-widest border ${cfg.color} ${cfg.bg} ${cfg.border}`}
    >
      {status}
    </span>
  )
}
