import { FiStar } from 'react-icons/fi';

export default function StarRating({ rating, onRate, size = 'md' }) {
  const sizes = { sm: 'text-sm', md: 'text-xl', lg: 'text-2xl' };
  return (
    <div className={`flex gap-1 ${sizes[size]}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onRate?.(star)}
          className={`transition-colors ${onRate ? 'cursor-pointer hover:scale-110' : 'cursor-default'} ${star <= rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`}
        >
          <FiStar className={star <= rating ? 'fill-yellow-400' : ''} />
        </button>
      ))}
    </div>
  );
}
