import type { ContactRequest, RequestStatus } from './types';

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  completed: 'مكتمل'
};

export const REQUEST_FILTER_LABELS = {
  all: 'الكل',
  new: 'جديدة',
  contacted: 'تم التواصل',
  completed: 'مكتملة'
} as const;

function escapeCsvCell(value: string) {
  const safeValue = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export function buildRequestsCsv(requests: ContactRequest[]) {
  const rows = [
    ['الاسم', 'الهاتف', 'البريد الإلكتروني', 'الدولة', 'الخدمة', 'الرسالة', 'الحالة', 'تاريخ الطلب'],
    ...requests.map((request) => [
      request.full_name,
      request.phone,
      request.email ?? '',
      request.country ?? '',
      request.service_type,
      request.message,
      REQUEST_STATUS_LABELS[request.status],
      new Date(request.created_at).toLocaleString('ar-EG-u-nu-latn')
    ])
  ];
  return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')}`;
}

export function downloadRequestsCsv(requests: ContactRequest[]) {
  const csv = buildRequestsCsv(requests);
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `kayan-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
