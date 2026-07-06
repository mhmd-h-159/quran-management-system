import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, calculateRecordPoints } from '../db/db';
import { Users, Award, BookOpen, Star, Search } from 'lucide-react';

export function Dashboard() {
  const students = useLiveQuery(() => db.students.toArray()) || [];
  const records = useLiveQuery(() => db.records.toArray()) || [];
  const groups = useLiveQuery(() => db.groups.toArray()) || [];
  
  const [searchTerm, setSearchTerm] = useState('');
  const [topLimit, setTopLimit] = useState(5);

  // Calculate statistics
  const stats = useMemo(() => {
    const studentStats: Record<number, { 
      name: string, 
      behavior: number, 
      pages: number, 
      totalPoints: number,
      groupName: string
    }> = {};

    // Initialize all students
    students.forEach(s => {
      const group = groups.find(g => g.id === s.groupId);
      studentStats[s.id!] = {
        name: s.name,
        groupName: group?.name || 'غير معروف',
        behavior: 0,
        pages: 0,
        totalPoints: 0
      };
    });

    // Aggregate records
    records.forEach(r => {
      if (studentStats[r.studentId]) {
        studentStats[r.studentId].behavior += (r.behavior ? 1 : 0);
        studentStats[r.studentId].pages += (r.pagesCount || 0);
        studentStats[r.studentId].totalPoints += calculateRecordPoints(r);
      }
    });

    const studentsArray = Object.values(studentStats);

    const topBehavior = [...studentsArray].sort((a, b) => b.behavior - a.behavior).slice(0, topLimit);
    const topMemorizers = [...studentsArray].sort((a, b) => b.pages - a.pages).slice(0, topLimit);
    const topOverall = [...studentsArray].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, topLimit);

    return { topBehavior, topMemorizers, topOverall, allStudents: studentsArray };
  }, [students, records, groups, topLimit]);

  const filteredStudents = stats.allStudents.filter(s => 
    s.name.includes(searchTerm) || s.groupName.includes(searchTerm)
  ).sort((a, b) => b.totalPoints - a.totalPoints);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">إجمالي الطلاب</p>
            <p className="text-2xl font-bold text-gray-800">{students.length}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">إجمالي الصفحات المحفوظة</p>
            <p className="text-2xl font-bold text-gray-800">
              {records.reduce((acc, r) => acc + (r.pagesCount || 0), 0)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">إجمالي الحلقات</p>
            <p className="text-2xl font-bold text-gray-800">{groups.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex items-center gap-4">
        <label className="font-medium text-gray-700">تحديد عدد الطلاب الأوائل في الإحصائيات:</label>
        <select
          value={topLimit}
          onChange={(e) => setTopLimit(Number(e.target.value))}
          className="border border-gray-300 rounded-md p-2 focus:ring-emerald-500 focus:border-emerald-500"
        >
          <option value={5}>أول 5 طلاب</option>
          <option value={7}>أول 7 طلاب</option>
          <option value={10}>أول 10 طلاب</option>
          <option value={15}>أول 15 طالب</option>
          <option value={20}>أول 20 طالب</option>
          <option value={50}>أول 50 طالب</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Star className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-gray-800">أكثر {topLimit} طلاب التزاماً بالأدب</h2>
          </div>
          <div className="space-y-4">
            {stats.topBehavior.map((student, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.groupName}</p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="font-bold text-emerald-600">{student.behavior} يوم</p>
                </div>
              </div>
            ))}
            {stats.topBehavior.length === 0 && <p className="text-gray-500 text-sm text-center">لا توجد بيانات كافية</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <BookOpen className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-bold text-gray-800">أكثر {topLimit} طلاب حفظاً</h2>
          </div>
          <div className="space-y-4">
            {stats.topMemorizers.map((student, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.groupName}</p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="font-bold text-emerald-600">{student.pages} صفحة</p>
                </div>
              </div>
            ))}
            {stats.topMemorizers.length === 0 && <p className="text-gray-500 text-sm text-center">لا توجد بيانات كافية</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[500px]">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <h2 className="text-lg font-bold text-gray-800">سجل رصيد النقاط لجميع الطلاب</h2>
          <div className="relative">
            <Search className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="بحث عن طالب أو حلقة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 w-full sm:w-64"
            />
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الترتيب</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">اسم الطالب</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الحلقة</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">إجمالي النقاط (الرصيد)</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">إجمالي الصفحات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500">#{i + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.groupName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      {student.totalPoints} نقطة
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                    {student.pages} صفحة
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    لا يوجد نتائج مطابقة للبحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
