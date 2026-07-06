import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, logAction } from '../db/db';
import { Trash2, Plus } from 'lucide-react';

export function GroupsList() {
  const groups = useLiveQuery(() => db.groups.toArray()) || [];
  const teachers = useLiveQuery(() => db.teachers.toArray()) || [];
  const [name, setName] = useState('');
  const [teacherName, setTeacherName] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !teacherName.trim()) return;
    
    await db.groups.add({ name: name.trim(), teacherName: teacherName.trim() });
    await logAction("إضافة حلقة", `تمت إضافة حلقة جديدة: ${name.trim()}`);
    setName('');
    setTeacherName('');
  };

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (deletingId === id) {
      const group = await db.groups.get(id);
      await db.groups.delete(id);
      if (group) await logAction("حذف حلقة", `تم حذف الحلقة: ${group.name}`);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold mb-4 text-emerald-800">إضافة حلقة جديدة</h2>
        <form onSubmit={handleAdd} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم الحلقة</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
              placeholder="مثال: حلقة أبو بكر الصديق"
              required
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">المعلم</label>
            <select
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-emerald-500 focus:ring-emerald-500"
              required
            >
              <option value="">اختر المعلم...</option>
              {teachers.map(t => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-md flex items-center gap-2 font-medium transition-colors h-[42px]"
          >
            <Plus className="w-5 h-5" />
            إضافة
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                اسم الحلقة
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                المعلم
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                إجراءات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {groups.map((group) => (
              <tr key={group.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {group.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {group.teacherName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => group.id && handleDelete(group.id)}
                    className={`p-2 rounded-lg transition-colors text-sm font-medium ${
                      deletingId === group.id
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100'
                    }`}
                  >
                    {deletingId === group.id ? 'تأكيد؟' : <Trash2 className="w-5 h-5" />}
                  </button>
                </td>
              </tr>
            ))}
            {groups.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  لا يوجد حلقات حالياً. قم بإضافة حلقة جديدة للبدء.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
