import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Home, BookOpen, Trophy, User, Sun, Moon, LogOut, Settings } from 'lucide-react';
import { Button } from '../ui';

const navItems = [
  { to: '/', icon: Home, label: 'Trang chủ' },
  { to: '/learn', icon: BookOpen, label: 'Học' },
  { to: '/leaderboard', icon: Trophy, label: 'Xếp hạng' },
  { to: '/profile', icon: User, label: 'Hồ sơ' },
];

export function Navbar() {
  const { profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 dark:bg-gray-800/80 dark:border-gray-700">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 font-bold text-lg dark:text-white">
          <img src="./icon.png" alt="" className="w-8 h-8" />
          <span className="hidden sm:inline">CodeNest</span>
        </NavLink>

        {/* Nav links (desktop only) */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {profile && (
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:inline">
              ⚡ {profile.total_xp} XP
            </span>
          )}
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Đổi giao diện">
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/settings')}
            aria-label="Cài đặt"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Đăng xuất">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
