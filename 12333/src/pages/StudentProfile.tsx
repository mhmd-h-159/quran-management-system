import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, calculateRecordPoints } from '../db/db';
import { ArrowRight, User, Award, Calendar, BookOpen, CheckCircle, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface StudentProfileProps {
  studentId: number;
  onBack: () => void;
}

export function StudentProfile({ studentId, onBack }: StudentProfileProps) {
  const student = useLiveQuery(() => db.students.get(studentId), [studentId]);
  const group = useLiveQuery(async () => {
    if (!student) return null;
    return await db.groups.get(student.groupId);
  }, [student]);
  const records = useLiveQuery(() => db.records.where('studentId').equals(studentId).reverse().sortBy('date'), [studentId]) || [];

  const stats = useMemo(() => {
    if (!records.length) return null;

    const attendance = records.filter(r => r.attendance).length;
    const behavior = records.filter(r => r.behavior).length;
    const lessonAttendance = records.filter(r => r.lessonAttendance).length;
    const memorization = records.reduce((sum, r) => sum + (r.pagesCount || 0), 0);
    const points = records.reduce((sum, r) => sum + calculateRecordPoints(r), 0);
    const challenges = records.filter(r => r.challenge).length;

    return {
      attendance,
      behavior,
      lessonAttendance,
      memorization,
      points,
      challenges,
      totalDays: records.length
    };
  }, [records]);

  if (!student) {
    return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowRight className="w-6 h-6 text-gray-600" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800">ملف الطالب</h2>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 items-start md:items-center">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
          <User className="w-12 h-12" />
        </div>
        <div className="flex-1 space-y-2">
          <h3 className="text-2xl font-bold text-gray-900">{student.name}</h3>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <span className="font-semibold">الحلقة:</span>
              <span className="bg-gray-100 px-2 py-1 rounded-md">{group?.name || 'غير معروف'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold">العمر/الصف:</span>
              <span>{student.ageGrade || '-'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold">الجوال:</span>
              <span dir="ltr">{student.phone || '-'}</span>
            </div>
          </div>
        </div>
        {stats && (
          <div className="text-center bg-amber-50 p-4 rounded-xl border border-amber-100 min-w-[120px]">
            <p className="text-sm font-bold text-amber-800 mb-1">إجمالي النقاط</p>
            <p className="text-3xl font-black text-amber-600">{stats.points}</p>
          </div>
        )}
      </div>

      {stats ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <Calendar className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium mb-1">أيام الحضور</p>
            <p className="text-xl font-bold text-gray-900">{stats.attendance} <span className="text-sm font-normal text-gray-400">/ {stats.totalDays}</span></p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <CheckCircle className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium mb-1">الأدب</p>
            <p className="text-xl font-bold text-gray-900">{stats.behavior} <span className="text-sm font-normal text-gray-400">/ {stats.totalDays}</span></p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <BookOpen className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium mb-1">الحفظ (صفحات)</p>
            <p className="text-xl font-bold text-gray-900">{stats.memorization}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <Activity className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium mb-1">حضور الدرس</p>
            <p className="text-xl font-bold text-gray-900">{stats.lessonAttendance} <span className="text-sm font-normal text-gray-400">/ {stats.totalDays}</span></p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <Award className="w-6 h-6 text-pink-500 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium mb-1">تحدي الأسبوع</p>
            <p className="text-xl font-bold text-gray-900">{stats.challenges}</p>
          </div>
        </div>
      ) : (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center text-gray-500">
          لا يوجد سجلات لهذا الطالب حتى الآن.
        </div>
      )}

      {records.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-100">
            <h3 className="font-bold text-gray-800">سجل التفقد التفصيلي</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">المعلم</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">الحضور</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">الأدب</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">حضور الدرس</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">سؤال الحلقة</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">تحدي الأسبوع</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">الحفظ (صفحات)</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-amber-600 uppercase">النقاط</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                      {format(new Date(record.date), 'dd MMMM yyyy', { locale: ar })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{record.teacherName || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {record.attendance ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" /> : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {record.behavior ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" /> : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {record.lessonAttendance ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" /> : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {record.groupQuestion ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" /> : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {record.challenge ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" /> : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium text-indigo-600">
                      {record.pagesCount || '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-bold text-amber-600 bg-amber-50">
                      {calculateRecordPoints(record)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
