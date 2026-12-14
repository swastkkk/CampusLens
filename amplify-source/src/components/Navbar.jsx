
import { Bell, Search, UserCircle } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Event Management
        </h2>
        <p className="text-sm text-slate-500">
          Welcome to EventVision AI
        </p>
      </div>

      <div className="flex items-center gap-5">
        <button className="text-slate-500 hover:text-blue-600">
          <Search size={21} />
        </button>

        <button className="text-slate-500 hover:text-blue-600">
          <Bell size={21} />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={30} className="text-blue-600" />
          <span className="font-medium text-slate-700">Admin</span>
        </div>
      </div>
    </header>
  );
}
