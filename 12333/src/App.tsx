import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { DailyEntry } from './pages/DailyEntry';
import { StudentsList } from './pages/StudentsList';
import { GroupsList } from './pages/GroupsList';
import { TeachersList } from './pages/TeachersList';
import { AuditLog } from './pages/AuditLog';
import { Settings } from './pages/Settings';
import { StudentProfile } from './pages/StudentProfile';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  const handleStudentClick = (id: number) => {
    setSelectedStudentId(id);
    setCurrentTab('student-profile');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex" dir="rtl">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      
      <main className="flex-1 mr-64">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">
            {currentTab === 'dashboard' && 'لوحة القيادة'}
            {currentTab === 'daily-entry' && 'التفقد اليومي'}
            {currentTab === 'students' && 'إدارة الطلاب'}
            {currentTab === 'student-profile' && 'ملف الطالب'}
            {currentTab === 'groups' && 'إدارة الحلقات'}
            {currentTab === 'teachers' && 'إدارة المعلمين'}
            {currentTab === 'audit' && 'سجل التغييرات'}
            {currentTab === 'settings' && 'النسخ الاحتياطي'}
          </h2>
        </header>
        
        <div className="p-8">
          <div className="max-w-7xl mx-auto">
            {currentTab === 'dashboard' && <Dashboard />}
            {currentTab === 'daily-entry' && <DailyEntry />}
            {currentTab === 'students' && <StudentsList onStudentClick={handleStudentClick} />}
            {currentTab === 'student-profile' && selectedStudentId && (
              <StudentProfile 
                studentId={selectedStudentId} 
                onBack={() => setCurrentTab('students')} 
              />
            )}
            {currentTab === 'groups' && <GroupsList />}
            {currentTab === 'teachers' && <TeachersList />}
            {currentTab === 'audit' && <AuditLog />}
            {currentTab === 'settings' && <Settings />}
          </div>
        </div>
      </main>
    </div>
  );
}
