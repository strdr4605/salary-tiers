export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-4">📊</div>
      <h3 className="text-lg font-medium text-gray-700 mb-1">No tiers yet</h3>
      <p className="text-sm text-gray-500">
        Add your first salary tier to get started
      </p>
    </div>
  )
}
