import React, { useState } from 'react';
import { db } from '../db/db';
import { Download, Upload, Database, AlertCircle } from 'lucide-react';
import { exportDB, importInto } from 'dexie-export-import';

export function Settings() {
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [confirmReset, setConfirmReset] = useState(0);
  const [confirmImport, setConfirmImport] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  const handleExport = async () => {
    try {
      const blob = await exportDB(db, { prettyJson: true });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `institute_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage({ text: 'تم تصدير النسخة الاحتياطية بنجاح.', type: 'success' });
    } catch (error) {
      console.error(error);
      setMessage({ text: 'حدث خطأ أثناء التصدير.', type: 'error' });
    }
  };

  const handleImportSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFile(file);
    setConfirmImport(true);
    e.target.value = '';
  };

  const executeImport = async () => {
    if (!importFile) return;

    try {
      setConfirmImport(false);
      setImporting(true);
      setMessage({ text: 'جاري الاستيراد...', type: 'info' });
      
      await db.delete();
      await db.open();
      
      await importInto(db, importFile, {
        clearTablesBeforeImport: true,
      });
      
      setMessage({ text: 'تم استيراد البيانات بنجاح. يرجى تحديث الصفحة.', type: 'success' });
    } catch (error) {
      console.error(error);
      setMessage({ text: 'حدث خطأ أثناء الاستيراد. تأكد من صحة الملف.', type: 'error' });
    } finally {
      setImporting(false);
      setImportFile(null);
    }
  };

  const handleReset = async () => {
    if (confirmReset === 0) {
      setConfirmReset(1);
    } else if (confirmReset === 1) {
      setConfirmReset(2);
    } else if (confirmReset === 2) {
      await db.delete();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
          <Database className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">إدارة قاعدة البيانات</h2>
          <p className="text-sm text-gray-500">نسخ احتياطي للبيانات، واستعادة النسخ السابقة لضمان عدم ضياع أي معلومات.</p>
        </div>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg border ${
          message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          message.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
          'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-8">
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">تصدير البيانات (نسخ احتياطي)</h3>
          <p className="text-sm text-gray-600 mb-4">
            قم بحفظ نسخة من جميع البيانات الحالية (الحلقات، الطلاب، التفقد، السجلات) في ملف على جهازك. 
            ينصح بالقيام بهذه الخطوة بشكل دوري (مثلاً نهاية كل يوم أو كل دورة).
          </p>
          <button
            onClick={handleExport}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors"
          >
            <Download className="w-5 h-5" />
            تحميل نسخة احتياطية
          </button>
        </div>

        <div className="border-t border-gray-100 pt-8">
          <h3 className="text-lg font-bold text-gray-800 mb-2">استيراد البيانات (استعادة)</h3>
          <p className="text-sm text-gray-600 mb-4">
            استعادة بيانات من ملف نسخة احتياطية سابق. <strong className="text-red-600">تنبيه: هذه العملية ستقوم بمسح البيانات الحالية واستبدالها ببيانات الملف.</strong>
          </p>
          {confirmImport ? (
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 mb-4">
              <p className="text-amber-800 font-bold mb-4">
                تحذير: استيراد نسخة احتياطية سيؤدي إلى مسح جميع البيانات الحالية واستبدالها. هل أنت متأكد؟
              </p>
              <div className="flex gap-4">
                <button
                  onClick={executeImport}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  نعم، قم بالاستيراد
                </button>
                <button
                  onClick={() => { setConfirmImport(false); setImportFile(null); }}
                  className="bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          ) : (
            <label className={`
              flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-colors w-fit cursor-pointer
              ${importing ? 'bg-gray-400 cursor-not-allowed text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}
            `}>
              <Upload className="w-5 h-5" />
              {importing ? 'جاري الاستيراد...' : 'اختر ملف النسخة الاحتياطية'}
              <input
                type="file"
                accept=".json"
                onChange={handleImportSelect}
                disabled={importing}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="border-t border-gray-100 pt-8">
          <h3 className="text-lg font-bold text-red-600 mb-2 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            منطقة الخطر
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            مسح جميع البيانات في التطبيق بشكل نهائي للبدء بدورة جديدة. تأكد من أخذ نسخة احتياطية أولاً إذا كنت بحاجة للبيانات.
          </p>
          <button
            onClick={handleReset}
            className={`px-6 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors ${
              confirmReset === 0 
                ? 'bg-white border-2 border-red-200 text-red-600 hover:bg-red-50'
                : confirmReset === 1
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-black text-white hover:bg-gray-900'
            }`}
          >
            {confirmReset === 0 && 'مسح جميع البيانات والبدء من جديد'}
            {confirmReset === 1 && 'هل أنت متأكد تماماً؟'}
            {confirmReset === 2 && 'تأكيد نهائي: مسح كل شيء'}
          </button>
        </div>
      </div>
    </div>
  );
}
