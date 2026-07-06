import { useEffect, useState } from 'react';
import { FiAward } from 'react-icons/fi';
import { adminAPI } from '../api/services';
import Spinner from '../components/common/Spinner';

const medals = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getLeaderboard().then(r => setUsers(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <FiAward className="text-5xl text-yellow-400 mx-auto mb-3" />
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Leaderboard</h1>
        <p className="text-gray-500 dark:text-gray-400">Top learners by points</p>
      </div>

      {/* Top 3 */}
      {users.length >= 3 && (
        <div className="flex items-end justify-center gap-4 mb-8">
          {[users[1], users[0], users[2]].map((u, i) => {
            const rank = i === 1 ? 1 : i === 0 ? 2 : 3;
            const heights = ['h-24', 'h-32', 'h-20'];
            return (
              <div key={u._id} className={`flex flex-col items-center ${heights[i]}`}>
                <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold mb-2">
                  {u.name[0].toUpperCase()}
                </div>
                <p className="text-xs font-semibold text-gray-900 dark:text-white text-center">{u.name.split(' ')[0]}</p>
                <p className="text-xs text-primary-600 font-bold">{u.points}pts</p>
                <div className={`w-16 ${i === 1 ? 'bg-yellow-400' : i === 0 ? 'bg-gray-300' : 'bg-amber-600'} rounded-t-lg flex items-center justify-center text-xl mt-1 flex-1`}>
                  {medals[rank - 1]}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card overflow-hidden">
        {users.map((u, i) => (
          <div key={u._id} className={`flex items-center gap-4 p-4 ${i !== users.length - 1 ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}>
            <span className={`w-8 text-center font-bold ${i < 3 ? 'text-xl' : 'text-gray-500 dark:text-gray-400'}`}>
              {i < 3 ? medals[i] : i + 1}
            </span>
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-bold">
              {u.avatar ? <img src={u.avatar} alt={u.name} className="w-full h-full rounded-full object-cover" /> : u.name[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">{u.name}</p>
              {u.badges?.length > 0 && <p className="text-xs text-gray-500">{u.badges.map(b => b.icon).join(' ')}</p>}
            </div>
            <span className="font-bold text-primary-600">{u.points} pts</span>
          </div>
        ))}
        {users.length === 0 && <p className="text-center py-8 text-gray-500">No data yet</p>}
      </div>
    </div>
  );
}
