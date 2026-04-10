import type { Mode } from '../types'

type Props = {
  mode: Mode
  onChange: (mode: Mode) => void
}

export function ModeToggle({ mode, onChange }: Props) {
  return (
    <div className="flex rounded-lg border border-gray-300 p-1">
      <button
        type="button"
        onClick={() => onChange('b2b')}
        className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
          mode === 'b2b'
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-700 hover:bg-gray-100'
        }`}
      >
        B2B
      </button>
      <button
        type="button"
        onClick={() => onChange('employee')}
        className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
          mode === 'employee'
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-700 hover:bg-gray-100'
        }`}
      >
        Employee
      </button>
    </div>
  )
}
