import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';
import { UpdateNotifier } from './UpdateNotifier';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6 pb-20 md:pb-6">
        <Outlet />
      </main>
      <UpdateNotifier />
      {/* Bottom nav cho mobile */}
      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
