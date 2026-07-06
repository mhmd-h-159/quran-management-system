import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DailyRecord, logAction } from '../db/db';
import { format } from 'date-fns';
import { Save, CheckCircle } from 'lucide-react';

export function DailyEntry() {
  const groups = useLiveQuery(() => db.groups.toArray()) || [];
  const teachers = useLiveQuery(() => db.teachers.toArray()) || [];
  const [selectedGroupId, setSelectedGroupId] = useState<number | ''>('');
  const [date, setDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [recordsMap, setRecordsMap] = useState<Record<number, Partial<DailyRecord>>>({});
  const [saved, setSaved] = useState(false);
  const [modifiedIds, setModifiedIds] = useState<Set<number>>(new Set());

  const groupStudents = useLiveQuery(
    () => (selectedGroupId ? db.students.where('groupId').equals(Number(selectedGroupId)).toArray() : []),
    [selectedGroupId]
  );

  const existingRecords = useLiveQuery(
    () => {
      if (!selectedGroupId || !date) return [];
      return db.records.where('[groupId+date]').equals([Number(selectedGroupId), date]).toArray();
    },
    [selectedGroupId, date]
  );

  useEffect(() => {
    if (groupStudents && existingRecords) {
      const map: Record<number, Partial<DailyRecord>> = {};
      const currentGroup = groups.find(g => g.id === Number(selectedGroupId));
      groupStudents.forEach(student => {
        const existing = existingRecords.find(r => r.studentId === student.id);
        if (existing) {
          map[student.id!] = existing;
        } else {
          map[student.id!] = {
            studentId: student.id,
            groupId: Number(selectedGroupId),
            date,
            attendance: 1,
            behavior: 1,
            lessonAttendance: 1,
            memorizedText: '',
            pagesCount: 0,
            evaluation: 'جيد',
            recitationPoints: 0,
            question: 0,
            challenge: 0,
            notes: '',
            teacherName: currentGroup?.teacherName || ''
          };
        }
      });
      setRecordsMap(map);
      setModifiedIds(new Set());
    }
  }, [groupStudents, existingRecords, selectedGroupId, date, groups]);

  const handleInputChange = (studentId: number, field: keyof DailyRecord, value: any) => {
    setRecordsMap(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
    setModifiedIds(prev => new Set(prev).add(studentId));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!selectedGroupId) return;
    const group = await db.groups.get(Number(selectedGroupId));
    
    const recordsToSave = Object.values(recordsMap).map(r => ({
      ...r,
      teacherName: r.teacherName || group?.teacherName || ''
    })) as DailyRecord[];

    await db.transaction('rw', db.records, async () => {
      for (const record of recordsToSave) {
        if (record.id) {
          await db.records.put(record);
        } else {
          await db.records.add(record);
        }
      }
    });

    await logAction("حفظ تفقد يومي", `تم حفظ تفقد لحلقة ${group?.name || 'غير معروف'} بتاريخ ${date}`);
    setSaved(true);
    setModifiedIds(new Set());
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">الحلقة</label>
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : '')}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
            >
              <option value="">اختر الحلقة...</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {selectedGroupId && groupStudents && groupStudents.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-wrap items-center gap-6 text-sm">
            <span className="font-medium text-gray-700">حالة السجلات:</span>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-white border border-gray-300"></span>
              <span className="text-gray-600">لم يتم الإدخال</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-amber-50 border border-amber-300"></span>
              <span className="text-gray-600">قيد التعديل (غير محفوظ)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-300"></span>
              <span className="text-gray-600">تم الحفظ (مكتمل)</span>
            </div>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-emerald-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-bold text-emerald-800 uppercase tracking-wider sticky right-0 bg-emerald-50 z-10 border-l border-emerald-100">الطالب</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">المعلم</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">الحضور</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">آداب المسجد</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">درس العلم</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">المحفوظ (سورة / صفحات)</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">التقييم</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">نقاط التسميع</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">السؤال</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-emerald-800 uppercase tracking-wider">التحدي</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-emerald-800 uppercase tracking-wider">الملاحظات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {groupStudents.map((student) => {
                const record = recordsMap[student.id!];
                if (!record) return null;

                const isModified = modifiedIds.has(student.id!);
                const isSavedRecord = existingRecords?.some(r => r.studentId === student.id);
                const rowBg = isModified ? 'bg-amber-50' : (isSavedRecord ? 'bg-emerald-50' : 'bg-white');

                return (
                  <tr key={student.id} className={`${rowBg} hover:opacity-90 transition-colors`}>
                    <td className={`px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900 sticky right-0 ${rowBg} border-l border-gray-200 shadow-[inset_-1px_0_0_0_#e5e7eb]`}>{student.name}</td>
                    <td className="px-2 py-2 text-center">
                      <select
                        value={record.teacherName || ''}
                        onChange={(e) => handleInputChange(student.id!, 'teacherName', e.target.value)}
                        className="w-24 border border-gray-300 rounded p-1 text-sm bg-white focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="">المعلم...</option>
                        {teachers.map(t => (
                          <option key={t.id} value={t.name}>{t.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={!!record.attendance} onChange={(e) => handleInputChange(student.id!, 'attendance', e.target.checked ? 1 : 0)} className="w-4 h-4 text-emerald-600 rounded" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={!!record.behavior} onChange={(e) => handleInputChange(student.id!, 'behavior', e.target.checked ? 1 : 0)} className="w-4 h-4 text-emerald-600 rounded" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={!!record.lessonAttendance} onChange={(e) => handleInputChange(student.id!, 'lessonAttendance', e.target.checked ? 1 : 0)} className="w-4 h-4 text-emerald-600 rounded" />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <div className="flex flex-col gap-1 w-32">
                        <input type="text" value={record.memorizedText || ''} onChange={(e) => handleInputChange(student.id!, 'memorizedText', e.target.value)} className="w-full border border-gray-300 rounded p-1 text-sm bg-white focus:ring-emerald-500 focus:border-emerald-500" placeholder="السورة / الجزء..." />
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">عدد:</span>
                          <input type="number" min="0" value={record.pagesCount || 0} onChange={(e) => handleInputChange(student.id!, 'pagesCount', Number(e.target.value))} className="w-full border border-gray-300 rounded text-center p-1 text-sm bg-white focus:ring-emerald-500 focus:border-emerald-500" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <select value={record.evaluation || 'جيد'} onChange={(e) => handleInputChange(student.id!, 'evaluation', e.target.value)} className="border border-gray-300 rounded p-1 text-sm bg-white focus:ring-emerald-500 focus:border-emerald-500">
                        <option value="ممتاز">ممتاز</option>
                        <option value="جيد جدا">جيد جداً</option>
                        <option value="جيد">جيد</option>
                        <option value="مقبول">مقبول</option>
                        <option value="ضعيف">ضعيف</option>
                      </select>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="number" min="0" value={record.recitationPoints || 0} onChange={(e) => handleInputChange(student.id!, 'recitationPoints', Number(e.target.value))} className="w-16 border border-gray-300 rounded text-center p-1 bg-white focus:ring-emerald-500 focus:border-emerald-500" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={!!record.question} onChange={(e) => handleInputChange(student.id!, 'question', e.target.checked ? 1 : 0)} className="w-4 h-4 text-emerald-600 rounded" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={!!record.challenge} onChange={(e) => handleInputChange(student.id!, 'challenge', e.target.checked ? 1 : 0)} className="w-4 h-4 text-emerald-600 rounded" />
                    </td>
                    <td className="px-4 py-2">
                      <input type="text" value={record.notes || ''} onChange={(e) => handleInputChange(student.id!, 'notes', e.target.value)} className="w-full border border-gray-300 rounded p-1 text-sm min-w-[150px] bg-white focus:ring-emerald-500 focus:border-emerald-500" placeholder="ملاحظات..." />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end items-center gap-4">
            {saved && <span className="text-emerald-600 flex items-center gap-1 text-sm font-medium"><CheckCircle className="w-4 h-4" /> تم الحفظ بنجاح</span>}
            <button
              onClick={handleSave}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2 rounded-md flex items-center justify-center gap-2 font-medium transition-colors"
            >
              <Save className="w-5 h-5" />
              حفظ السجلات
            </button>
          </div>
        </div>
      )}

      {selectedGroupId && groupStudents && groupStudents.length === 0 && (
        <div className="text-center py-8 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
          لا يوجد طلاب في هذه الحلقة بعد.
        </div>
      )}
    </div>
  );
}
