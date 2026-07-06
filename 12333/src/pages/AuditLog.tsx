import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { History, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export function AuditLog() {
  const logs = useLiveQuery(() => db.audit_logs.orderBy('timestamp').reverse().limit(100).toArray()) || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
          <History className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">سجل التغييرات</h2>
          <p className="text-sm text-gray-500">تتبع جميع العمليات والإدخالات التي تمت في النظام لضمان الدقة والمراجعة.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-bold text-gray-700">آخر العمليات</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {logs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-start gap-4">
              <div className="mt-1 bg-gray-100 p-2 rounded-full text-gray-500 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-gray-800">{log.action}</span>
                  <span className="text-xs text-gray-500" dir="ltr">
                    {format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm', { locale: ar })}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{log.details}</p>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="p-8 text-center text-gray-500">لا توجد سجلات حالياً.</div>
          )}
        </div>
      </div>
    </div>
  );
}
