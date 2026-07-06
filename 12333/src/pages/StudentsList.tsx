import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, logAction, calculateRecordPoints } from '../db/db';
import { Trash2, Plus, ArrowUpDown, Filter } from 'lucide-react';

export function StudentsList({ onStudentClick }: { onStudentClick: (id: number) => void }) {
  const groups = useLiveQuery(() => db.groups.toArray()) || [];
  const records = useLiveQuery(() => db.records.toArray()) || [];
  const students = useLiveQuery(async () => {
    const allStudents = await db.students.toArray();
    const studentsWithGroup = await Promise.all(
      allStudents.map(async (student) => {
        const group = await db.groups.get(student.groupId);
        return { ...student, groupName: group?.name || 'غير معروف' };
      })
    );
    return studentsWithGroup;
  }) || [];
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [ageGrade, setAgeGrade] = useState('');
  const [groupId, setGroupId] = useState('');

  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'attendance' | 'behavior' | 'memorization' | 'points'>('name');
  const [sortDesc, setSortDesc] = useState(true);

  const studentsWithStats = useMemo(() => {
    return students.map(student => {
      const studentRecords = records.filter(r => r.studentId === student.id);
      
      const attendance = studentRecords.filter(r => r.attendance).length;
      const behavior = studentRecords.filter(r => r.behavior).length;
      const lessonAttendance = studentRecords.filter(r => r.lessonAttendance).length;
      const memorization = studentRecords.reduce((sum, r) => sum + (r.pagesCount || 0), 0);
      const points = studentRecords.reduce((sum, r) => sum + calculateRecordPoints(r), 0);
      
      return {
        ...student,
        attendance,
        behavior,
        lessonAttendance,
        memorization,
        points,
      };
    });
  }, [students, records]);

  const filteredAndSortedStudents = useMemo(() => {
    let result = studentsWithStats;

    if (filterGroup !== 'all') {
      result = result.filter(s => s.groupId.toString() === filterGroup);
    }

    result = [...result].sort((a, b) => {
      let valA, valB;
      switch (sortBy) {
        case 'name':
          valA = a.name;
          valB = b.name;
          break;
        case 'attendance':
          valA = a.attendance;
          valB = b.attendance;
          break;
        case 'behavior':
          valA = a.behavior;
          valB = b.behavior;
          break;
        case 'memorization':
          valA = a.memorization;
          valB = b.memorization;
          break;
        case 'points':
          valA = a.points;
          valB = b.points;
          break;
      }
      
      if (valA < valB) return sortDesc ? 1 : -1;
      if (valA > valB) return sortDesc ? -1 : 1;
      return 0;
    });

    return result;
  }, [studentsWithStats, filterGroup, sortBy, sortDesc]);

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortDesc(!sortDesc);
    } else {
      setSortBy(column);
      setSortDesc(true);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !groupId) return;
    
    await db.students.add({
      name: name.trim(),
      phone: phone.trim(),
      ageGrade: ageGrade.trim(),
      groupId: Number(groupId)
    });
    await logAction("إضافة طالب", `تمت إضافة طالب جديد: ${name.trim()}`);
    setName('');
    setPhone('');
    setAgeGrade('');
  };

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (deletingId === id) {
      const student = await db.students.get(id);
      await db.students.delete(id);
      const studentRecords = await db.records.where('studentId').equals(id).toArray();
      const recordIds = studentRecords.map(r => r.id).filter((i): i is number => i !== undefined);
      await db.records.bulkDelete(recordIds);
      if (student) await logAction("حذف طالب", `تم حذف الطالب: ${student.name}`);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold mb-4 text-emerald-800">إضافة طالب جديد</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الثلاثي</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">العمر / الصف</label>
            <input
              type="text"
              value={ageGrade}
              onChange={(e) => setAgeGrade(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الحلقة</label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
              required
            >
              <option value="">اختر الحلقة...</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-md flex items-center justify-center gap-2 font-medium transition-colors h-[42px]"
          >
            <Plus className="w-5 h-5" />
            إضافة
          </button>
        </form>
      </div>

      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="font-medium text-gray-700">عرض الطلاب:</span>
        </div>
        <select
          value={filterGroup}
          onChange={(e) => setFilterGroup(e.target.value)}
          className="rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500 bg-gray-50 font-medium min-w-[200px]"
        >
          <option value="all">جميع الحلقات</option>
          {groups.map(g => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-emerald-50">
            <tr>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-800 uppercase tracking-wider cursor-pointer hover:bg-emerald-100 transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">الاسم {sortBy === 'name' && <ArrowUpDown className="w-3 h-3" />}</div>
              </th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-800 uppercase tracking-wider">الحلقة</th>
              <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider cursor-pointer hover:bg-emerald-100 transition-colors" onClick={() => handleSort('attendance')}>
                <div className="flex items-center justify-center gap-1">أيام الحضور {sortBy === 'attendance' && <ArrowUpDown className="w-3 h-3" />}</div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider cursor-pointer hover:bg-emerald-100 transition-colors" onClick={() => handleSort('behavior')}>
                <div className="flex items-center justify-center gap-1">الأدب {sortBy === 'behavior' && <ArrowUpDown className="w-3 h-3" />}</div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider cursor-pointer hover:bg-emerald-100 transition-colors" onClick={() => handleSort('memorization')}>
                <div className="flex items-center justify-center gap-1">الحفظ (صفحة) {sortBy === 'memorization' && <ArrowUpDown className="w-3 h-3" />}</div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider cursor-pointer hover:bg-emerald-100 transition-colors" onClick={() => handleSort('points')}>
                <div className="flex items-center justify-center gap-1">إجمالي النقاط {sortBy === 'points' && <ArrowUpDown className="w-3 h-3" />}</div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">إجراءات</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAndSortedStudents.map((student) => (
              <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900">
                  <button 
                    onClick={() => student.id && onStudentClick(student.id)}
                    className="text-emerald-700 hover:text-emerald-900 hover:underline transition-colors text-right w-full flex items-center"
                  >
                    {student.name}
                  </button>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{student.groupName}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-center font-medium text-blue-600">{student.attendance}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-center font-medium text-emerald-600">{student.behavior}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-center font-medium text-indigo-600">{student.memorization}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-center font-bold text-amber-600 bg-amber-50">{student.points}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-center">
                  <button
                    type="button"
                    onClick={() => student.id && handleDelete(student.id)}
                    className={`p-2 rounded-lg transition-colors text-sm font-medium ${
                      deletingId === student.id
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100'
                    }`}
                  >
                    {deletingId === student.id ? 'تأكيد؟' : <Trash2 className="w-4 h-4" />}
                  </button>
                </td>
              </tr>
            ))}
            {filteredAndSortedStudents.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  لا يوجد طلاب متوافقون مع الفلتر الحالي.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
