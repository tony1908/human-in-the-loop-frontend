import { Inbox } from 'lucide-react'

export function EmptyState({ message = 'No items found' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-text-dim">
      <Inbox className="w-10 h-10 mb-3 opacity-30" />
      <p className="text-sm">{message}</p>
    </div>
  )
}
