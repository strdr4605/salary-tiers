import type { ReactNode } from 'react'

type Props = {
  text: string
  children: ReactNode
}

export function Tooltip({ text, children }: Props) {
  if (!text) return <>{children}</>
  return (
    <span className="group relative inline-flex cursor-help border-b border-dotted border-gray-400">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute left-1/2 z-20 w-max max-w-xs -translate-x-1/2 -translate-y-1 rounded-md bg-gray-900 px-2 py-1 text-xs font-normal text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100"
        style={{ bottom: '100%' }}
      >
        {text}
      </span>
    </span>
  )
}