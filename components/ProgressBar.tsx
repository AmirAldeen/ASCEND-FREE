// استيراد المكتبات اللازمة.
import React from 'react';

// واجهة لتحديد الخصائص (props) التي يستقبلها مكون ProgressBar.
interface ProgressBarProps {
  current: number; // القيمة الحالية للتقدم
  total: number; // القيمة الإجمالية
  colorClass?: string; // فئة CSS لتحديد اللون (اختياري)
}

// مكون وظيفي بسيط لعرض شريط تقدم.
export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total, colorClass = 'bg-blue-600' }) => {
  // حساب النسبة المئوية للتقدم.
  const percentage = (current / total) * 100;

  // JSX الذي يتم عرضه للمكون.
  return (
    // العنصر الخارجي الذي يمثل الخلفية الكاملة للشريط.
    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
      {/* العنصر الداخلي الذي يمثل التقدم الفعلي. */}
      <div
        className={`h-3 rounded-full transition-all duration-500 ease-out ${colorClass}`}
        style={{ width: `${percentage}%` }} // يتم تحديد العرض ديناميكيًا بناءً على النسبة المئوية.
      ></div>
    </div>
  );
};
