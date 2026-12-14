
import { NavLink } from 'react-router-dom';

import {
  LayoutDashboard,
  FolderKanban,
  Upload,
  Images,
  Search,
  Activity,
  Camera,
  BarChart3,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Events', path: '/events', icon: FolderKanban },
  { name: 'Upload Photos', path: '/upload', icon: Upload },
  { name: 'Gallery', path: '/gallery', icon: Images },
  { name: 'AI Search', path: '/search', icon: Search },
  { name: 'Processing', path: '/processing', icon: Activity },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white p-5">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Camera size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold">EventVision</h1>
          <p className="text-xs text-slate-400">
            AI Photography Platform
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 uppercase mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-12 p-4 bg-slate-900 rounded-xl">
        <p className="text-sm font-semibold">EventVision AI</p>
        <p className="text-xs text-slate-400 mt-2">
          Intelligent event photo discovery.
        </p>
      </div>
    </aside>
  );
}
