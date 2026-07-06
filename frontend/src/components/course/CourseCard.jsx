import { Link } from 'react-router-dom';
import { FiStar, FiUsers, FiBookOpen, FiZap, FiUnlock } from 'react-icons/fi';

const difficultyColors = {
  beginner: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  intermediate: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  advanced: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function CourseCard({ course }) {
  const totalLessons = course.sections?.reduce((acc, s) => acc + s.lessons?.length, 0) || 0;
  const isFree = course.price === 0;

  return (
    <Link
      to={`/courses/${course._id}`}
      className={`card hover:shadow-lg transition-all duration-200 group overflow-hidden flex flex-col border-2 border-transparent ${
        isFree
          ? 'hover:border-emerald-400 dark:hover:border-emerald-600'
          : 'hover:border-indigo-400 dark:hover:border-indigo-600'
      }`}
    >
      <div className="relative overflow-hidden">
        <img
          src={course.thumbnail || `https://picsum.photos/seed/${course._id}/400/225`}
          alt={course.title}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Difficulty badge */}
        <span className={`absolute top-2 left-2 badge ${difficultyColors[course.difficulty]}`}>
          {course.difficulty}
        </span>
        {/* Free / Premium badge */}
        {isFree ? (
          <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white shadow">
            <FiUnlock size={10} /> Free
          </span>
        ) : (
          <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow">
            <FiZap size={10} /> Premium
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mb-1">{course.category?.name}</p>
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
          {course.title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{course.instructor?.name}</p>

        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span className="flex items-center gap-1"><FiStar className="text-yellow-400 fill-yellow-400" />{Number(course.averageRating).toFixed(1)}</span>
          <span className="flex items-center gap-1"><FiUsers size={12} />{course.totalEnrollments}</span>
          <span className="flex items-center gap-1"><FiBookOpen size={12} />{totalLessons} lessons</span>
        </div>

        <div className={`mt-auto rounded-xl px-3 py-2 flex items-center justify-between ${
          isFree
            ? 'bg-emerald-50 dark:bg-emerald-900/20'
            : 'bg-indigo-50 dark:bg-indigo-900/20'
        }`}>
          <span className={`font-bold text-lg ${isFree ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
            {isFree ? 'Free' : `₹${course.price}`}
          </span>
          <span className={`text-xs font-semibold ${isFree ? 'text-emerald-500' : 'text-indigo-500'}`}>
            {isFree ? 'Enroll Free →' : 'Get Access →'}
          </span>
        </div>
      </div>
    </Link>
  );
}
