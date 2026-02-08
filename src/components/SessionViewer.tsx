import { MousePointer, ArrowRight, Keyboard, StickyNote, Image, AlertTriangle } from 'lucide-react'
import type { Session, SessionEvent } from '@/lib/types'

const eventIcons: Record<SessionEvent['type'], React.ReactNode> = {
  click: <MousePointer className="w-3.5 h-3.5 text-cyan" />,
  navigation: <ArrowRight className="w-3.5 h-3.5 text-amber" />,
  input: <Keyboard className="w-3.5 h-3.5 text-purple" />,
  note: <StickyNote className="w-3.5 h-3.5 text-green" />,
  screenshot: <Image className="w-3.5 h-3.5 text-text-dim" />,
  error: <AlertTriangle className="w-3.5 h-3.5 text-red" />,
}

function eventLabel(event: SessionEvent): string {
  switch (event.type) {
    case 'click':
      return `Clicked ${event.data.selector ?? event.data.description ?? 'element'}`
    case 'navigation':
      return `Navigated to ${event.data.url ?? 'page'}`
    case 'input':
      return `Input: ${event.data.value ?? event.data.description ?? '...'}`
    case 'note':
      return event.data.value ?? event.data.description ?? 'Note'
    case 'screenshot':
      return event.data.description ?? 'Screenshot captured'
    case 'error':
      return event.data.description ?? event.data.value ?? 'Error occurred'
  }
}

export function SessionViewer({ session }: { session: Session }) {
  const startTime = session.startedAt

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs uppercase tracking-widest text-text-dim font-semibold">
          Session Timeline
        </h3>
        <span className="text-[0.65rem] text-text-dim font-mono">
          {session.id}
        </span>
      </div>

      {session.events.length === 0 ? (
        <p className="text-xs text-text-dim py-4 text-center">No events recorded yet</p>
      ) : (
        <div className="relative pl-6 border-l border-border">
          {session.events.map((event, i) => {
            const elapsed = ((event.timestamp - startTime) / 1000).toFixed(1)
            return (
              <div key={i} className="relative mb-4 last:mb-0">
                <div className="absolute -left-[1.6rem] top-0.5 w-3 h-3 flex items-center justify-center bg-base">
                  {eventIcons[event.type]}
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-[0.65rem] text-text-dim font-mono shrink-0 w-12 text-right">
                    +{elapsed}s
                  </span>
                  <span className="text-xs text-text">
                    {eventLabel(event)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {session.status === 'submitted' && session.report && (
        <div className="mt-4 pt-4 border-t border-border">
          <h4 className="text-xs uppercase tracking-widest text-text-dim font-semibold mb-2">
            Report
          </h4>
          <p className="text-xs text-text leading-relaxed whitespace-pre-wrap">
            {session.report}
          </p>
        </div>
      )}
    </div>
  )
}
