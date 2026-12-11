import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Trophy, User } from 'lucide-react';

const navItems = [
  { to: '/', icon: Home, label: 'Trang chủ' },
  { to: '/learn', icon: BookOpen, label: 'Học' },
  { to: '/leaderboard', icon: Trophy, label: 'Xếp hạng' },
  { to: '/profile', icon: User, label: 'Hồ sơ' },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 dark:bg-gray-800 dark:border-gray-700 z-50 safe-area-bottom">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
