import React from 'react';
import { LayoutDashboard, Users, UserPlus, FileSpreadsheet, History, Settings, UserCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export function Sidebar({ currentTab, setCurrentTab }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'لوحة القيادة', icon: LayoutDashboard },
    { id: 'daily-entry', label: 'التفقد اليومي', icon: FileSpreadsheet },
    { id: 'students', label: 'الطلاب', icon: Users },
    { id: 'groups', label: 'الحلقات', icon: UserPlus },
    { id: 'teachers', label: 'المعلمون', icon: UserCircle },
    { id: 'audit', label: 'سجل التغييرات', icon: History },
    { id: 'settings', label: 'النسخ الاحتياطي', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white border-l border-gray-200 h-screen flex flex-col fixed right-0 top-0">
      <div className="p-6 text-center border-b border-gray-200 bg-emerald-700 text-white">
        <h1 className="text-xl font-bold">معهد القرآن الكريم</h1>
        <p className="text-emerald-100 text-sm mt-1">نظام الإدارة الشامل</p>
      </div>
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setCurrentTab(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-right',
                  currentTab === item.id
                    ? 'bg-emerald-50 text-emerald-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-emerald-600'
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
