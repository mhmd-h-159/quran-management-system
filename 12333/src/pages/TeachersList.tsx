import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, logAction } from '../db/db';
import { Trash2, Plus, UserCircle } from 'lucide-react';

export function TeachersList() {
  const teachers = useLiveQuery(() => db.teachers.toArray()) || [];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await db.teachers.add({ name: name.trim(), phone: phone.trim() });
    await logAction("إضافة معلم", `تمت إضافة معلم جديد: ${name.trim()}`);
    setName('');
    setPhone('');
  };

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (deletingId === id) {
      const teacher = await db.teachers.get(id);
      await db.teachers.delete(id);
      if (teacher) await logAction("حذف معلم", `تم حذف المعلم: ${teacher.name}`);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
          <UserCircle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">إدارة المعلمين</h2>
          <p className="text-sm text-gray-500">إضافة معلمين جدد وحذف المعلمين.</p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">اسم المعلم</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border-gray-300 border px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            placeholder="أدخل اسم المعلم"
          />
        </div>
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف (اختياري)</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border-gray-300 border px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            placeholder="أدخل رقم الهاتف"
            dir="ltr"
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors w-full md:w-auto justify-center h-[42px]"
        >
          <Plus className="w-5 h-5" />
          إضافة
        </button>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-4 text-right text-sm font-bold text-gray-500">اسم المعلم</th>
              <th scope="col" className="px-6 py-4 text-right text-sm font-bold text-gray-500">رقم الهاتف</th>
              <th scope="col" className="px-6 py-4 text-right text-sm font-bold text-gray-500 w-24">إجراءات</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {teachers.map((teacher) => (
              <tr key={teacher.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {teacher.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" dir="ltr">
                  {teacher.phone || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button
                    type="button"
                    onClick={() => teacher.id && handleDelete(teacher.id)}
                    className={`p-2 rounded-lg transition-colors text-sm font-medium ${
                      deletingId === teacher.id
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100'
                    }`}
                    title="حذف"
                  >
                    {deletingId === teacher.id ? 'تأكيد؟' : <Trash2 className="w-5 h-5" />}
                  </button>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  لا يوجد معلمين حالياً. قم بإضافة معلم جديد للبدء.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
