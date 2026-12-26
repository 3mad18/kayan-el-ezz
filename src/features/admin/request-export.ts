import type { Row, SheetOptions } from 'write-excel-file/browser';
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

const HEADER_TITLES = [
  'الاسم',
  'الهاتف',
  'البريد الإلكتروني',
  'الدولة',
  'الخدمة',
  'الرسالة',
  'الحالة',
  'تاريخ الطلب'
] as const;

const STATUS_STYLES: Record<RequestStatus, { backgroundColor: string; textColor: string }> = {
  new: { backgroundColor: '#E0F2FE', textColor: '#075985' },
  contacted: { backgroundColor: '#FEF3C7', textColor: '#92400E' },
  completed: { backgroundColor: '#DCFCE7', textColor: '#166534' }
};

const BORDER_COLOR = '#DCE3EC';
const ZEBRA_BG = '#F7F9FC';
const WHITE_BG = '#FFFFFF';
const HEADER_BG = '#0F1D32';
const HEADER_TEXT = '#FFFFFF';
const BODY_TEXT = '#152238';

function formatRequestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function estimateRowHeight(values: {
  name: string;
  service: string;
  message: string;
}): number {
  const countLines = (text: string, charsPerLine: number) => {
    if (!text) return 1;
    return text
      .split(/\r?\n/)
      .reduce((total, line) => total + Math.max(1, Math.ceil(line.length / charsPerLine)), 0);
  };

  const maxLines = Math.max(
    1,
    countLines(values.name, 24),
    countLines(values.service, 26),
    countLines(values.message, 46)
  );
  return Math.min(220, Math.max(24, maxLines * 18 + 8));
}

function computeColumnWidths(requests: ContactRequest[]): NonNullable<SheetOptions<unknown>['columns']> {
  const minWidths = [20, 20, 24, 16, 22, 42, 14, 20];
  const maxWidths = [34, 26, 38, 28, 36, 56, 18, 22];

  const rows = requests.map((request) => [
    request.full_name,
    request.phone,
    request.email ?? '',
    request.country ?? '',
    request.service_type,
    request.message,
    REQUEST_STATUS_LABELS[request.status],
    formatRequestDate(request.created_at)
  ]);

  return HEADER_TITLES.map((header, colIndex) => {
    let widest = header.length + 6;
    for (const row of rows) {
      const cell = row[colIndex] ?? '';
      const longestLine = cell
        .split(/\r?\n/)
        .reduce((max, line) => Math.max(max, line.length), 0);
      widest = Math.max(widest, longestLine + 4);
    }
    return {
      width: Math.min(maxWidths[colIndex], Math.max(minWidths[colIndex], widest))
    };
  });
}

function buildExportRows(requests: ContactRequest[]): Row[] {
  const headerRow: Row = HEADER_TITLES.map((title) => ({
    value: title,
    type: String,
    fontWeight: 'bold',
    backgroundColor: HEADER_BG,
    textColor: HEADER_TEXT,
    align: 'center',
    alignVertical: 'center',
    height: 30,
    borderColor: HEADER_BG,
    borderStyle: 'thin'
  }));

  const dataRows: Row[] = requests.map((request, index) => {
    const backgroundColor = index % 2 === 1 ? ZEBRA_BG : WHITE_BG;
    const statusStyle = STATUS_STYLES[request.status];
    const rowHeight = estimateRowHeight({
      name: request.full_name,
      service: request.service_type,
      message: request.message
    });

    const baseCell = {
      type: String,
      backgroundColor,
      textColor: BODY_TEXT,
      alignVertical: 'center' as const,
      borderColor: BORDER_COLOR,
      borderStyle: 'thin' as const,
      wrap: true,
      height: rowHeight
    };

    return [
      { ...baseCell, value: request.full_name, align: 'right' },
      { ...baseCell, value: request.phone, format: '@', align: 'left', wrap: false },
      { ...baseCell, value: request.email ?? '', format: '@', align: 'left', wrap: false },
      { ...baseCell, value: request.country ?? '', align: 'center' },
      { ...baseCell, value: request.service_type, align: 'right' },
      { ...baseCell, value: request.message, align: 'right' },
      {
        ...baseCell,
        value: REQUEST_STATUS_LABELS[request.status],
        backgroundColor: statusStyle.backgroundColor,
        textColor: statusStyle.textColor,
        fontWeight: 'bold',
        align: 'center',
        wrap: false
      },
      {
        ...baseCell,
        value: formatRequestDate(request.created_at),
        format: '@',
        align: 'center',
        wrap: false
      }
    ];
  });

  return [headerRow, ...dataRows];
}

function escapeCsvCell(value: string) {
  const safeValue = /^[\s]*[=@\-]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export function buildRequestsCsv(requests: ContactRequest[]) {
  const rows = [
    [...HEADER_TITLES],
    ...requests.map((request) => [
      request.full_name,
      request.phone,
      request.email ?? '',
      request.country ?? '',
      request.service_type,
      request.message,
      REQUEST_STATUS_LABELS[request.status],
      formatRequestDate(request.created_at)
    ])
  ];
  return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')}`;
}

export async function downloadRequestsExcel(requests: ContactRequest[]) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const rows = buildExportRows(requests);
  const columns = computeColumnWidths(requests);
  const dateStamp = new Date().toISOString().slice(0, 10);

  await writeXlsxFile(
    rows,
    {
      sheet: 'طلبات الموقع',
      rightToLeft: true,
      stickyRowsCount: 1,
      autoFilter: {
        from: { row: 1, column: 1 },
        to: { row: rows.length, column: HEADER_TITLES.length }
      },
      showGridLines: true,
      columns
    },
    {
      fontFamily: 'Segoe UI',
      fontSize: 11
    }
  ).toFile(`kayan-requests-${dateStamp}.xlsx`);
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
