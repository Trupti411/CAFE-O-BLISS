import React from 'react';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-50 text-sky-800 border-sky-200',
  Preparing: 'bg-orange-50 text-orange-800 border-orange-200',
  'Ready for Pickup': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Out for Delivery': 'bg-purple-50 text-purple-800 border-purple-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Arrived: 'bg-teal-50 text-teal-800 border-teal-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'In Stock': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'In Progress': 'bg-sky-50 text-sky-800 border-sky-200',
  Open: 'bg-amber-50 text-amber-800 border-amber-200',
  Cancelled: 'bg-red-50 text-red-800 border-red-200',
  Rejected: 'bg-red-50 text-red-800 border-red-200',
  Failed: 'bg-red-50 text-red-800 border-red-200',
  Refunded: 'bg-slate-100 text-slate-700 border-slate-200',
  'Out of Stock': 'bg-red-50 text-red-800 border-red-200',
  'Temporarily Unavailable': 'bg-amber-50 text-amber-800 border-amber-200',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls =
    STATUS_STYLES[status] ?? 'bg-[#FFF7EB] text-[#302019] border-[#EADCC8]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
};
