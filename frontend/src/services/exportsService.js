import ExcelJS from 'exceljs';
import { fetchClient } from './apiClient';

const inferFileName = (response, fallback = 'export.csv') => {
  const cd = response.headers.get('content-disposition') || '';
  const match = cd.match(/filename="?([^";]+)"?/i);
  if (match && match[1]) {
    return match[1];
  }
  return fallback;
};

const triggerBrowserDownload = (blob, fileName) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => window.URL.revokeObjectURL(url), 30000);
};

const safeValue = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
};

const buildWorkbookFromDataset = async (payload) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'HireHub';
  workbook.created = new Date();

  const title = payload?.title || payload?.datasetCode || 'Export';
  const description = payload?.description || 'Role-based BI-ready export';
  const role = payload?.role || 'N/A';
  const exportedAt = payload?.exportedAt || new Date().toISOString();
  const rowCount = Number(payload?.rowCount || 0);
  const rows = Array.isArray(payload?.rows) ? payload.rows : [];
  const columns = Array.isArray(payload?.columns) && payload.columns.length > 0
    ? payload.columns
    : rows.length > 0
      ? Object.keys(rows[0])
      : [];

  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.mergeCells('A1:B1');
  summarySheet.getCell('A1').value = title;
  summarySheet.getCell('A1').font = { bold: true, size: 16 };
  summarySheet.getCell('A1').alignment = { horizontal: 'left' };

  const summaryRows = [
    ['Dataset Code', payload?.datasetCode || 'N/A'],
    ['Role', role],
    ['Description', description],
    ['Generated At', exportedAt],
    ['Rows', rowCount],
  ];

  summarySheet.addRow([]);
  summarySheet.addRow(['Field', 'Value']);
  summaryRows.forEach((row) => summarySheet.addRow(row));
  summarySheet.getRow(3).font = { bold: true };
  summarySheet.columns = [{ width: 22 }, { width: 80 }];

  const dataSheet = workbook.addWorksheet('Data');
  dataSheet.addRow([title]);
  dataSheet.getRow(1).font = { bold: true, size: 14 };
  dataSheet.mergeCells(1, 1, 1, Math.max(columns.length, 1));
  dataSheet.addRow([]);

  const headerRow = dataSheet.addRow(columns);
  headerRow.font = { bold: true };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };

  rows.forEach((row) => {
    dataSheet.addRow(columns.map((column) => safeValue(row?.[column])));
  });

  dataSheet.views = [{ state: 'frozen', ySplit: 3 }];
  dataSheet.columns = columns.map((column) => ({ width: Math.max(14, Math.min(36, column.length + 4)) }));

  if (rows.length > 0) {
    const lastRow = dataSheet.lastRow?.number || 3;
    dataSheet.autoFilter = {
      from: { row: 3, column: 1 },
      to: { row: 3, column: columns.length },
    };
    for (let rowNumber = 4; rowNumber <= lastRow; rowNumber += 1) {
      const row = dataSheet.getRow(rowNumber);
      row.eachCell((cell) => {
        cell.alignment = { vertical: 'top', wrapText: true };
      });
    }
  }

  return workbook;
};

export const getExportCatalog = async () => {
  return fetchClient('/api/exports/catalog');
};

export const downloadDatasetExcel = async (datasetCode) => {
  const response = await fetchClient(`/api/exports/data/${datasetCode}`);
  const payload = response;
  const workbook = await buildWorkbookFromDataset(payload);
  const buffer = await workbook.xlsx.writeBuffer();
  const fileName = `${datasetCode}_${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.xlsx`;
  triggerBrowserDownload(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fileName);
  return { fileName };
};

export const downloadDatasetCsv = async (datasetCode) => {
  const response = await fetchClient(`/api/exports/download/${datasetCode}`);
  const blob = await response.blob();
  const fileName = inferFileName(response, `${datasetCode}.csv`);
  triggerBrowserDownload(blob, fileName);
  return { fileName };
};

export default {
  getExportCatalog,
  downloadDatasetExcel,
  downloadDatasetCsv,
};
