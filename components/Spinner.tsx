// استيراد المكتبات اللازمة.
import React from 'react';

// مكون وظيفي بسيط لعرض مؤشر تحميل (spinner).
export const Spinner: React.FC = () => {
  // يتم إنشاء المؤشر باستخدام CSS فقط.
  return (
    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent border-solid rounded-full animate-spin"></div>
  );
};
