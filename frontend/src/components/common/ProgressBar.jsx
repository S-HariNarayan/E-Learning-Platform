export default function ProgressBar({ value, showLabel = true, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-600',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
  };
  return (
    <div className="w-full">
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className={`${colors[color]} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {showLabel && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{value}% complete</p>}
    </div>
  );
}
