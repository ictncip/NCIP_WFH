import * as XLSX from 'xlsx';

export const exportToExcel = (rows, startDate, endDate) => {
  const workbook = XLSX.utils.book_new();

  const sheetData = [
    ['DTR Report'],
    ['Report Period:', `${startDate} to ${endDate}`],
    [],
    [
      'Name',
      'Date',
      'Time In',
      'Break Out',
      'Break In',
      'Time Out',
      'Hours Work'
    ]
  ];

  rows.forEach(row => {
    sheetData.push([
      row.name || 'Unknown',
      row.date || 'N/A',
      row.timeIn || '-',
      row.breakOut || '-',
      row.breakIn || '-',
      row.timeOut || '-',
      row.hours
    ]);
  });

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  worksheet['!cols'] = [
    { wch: 24 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 }
  ];

  XLSX.utils.book_append_sheet(workbook, worksheet, 'DTR Report');

  // Generate filename with current date
  const fileName = `DTR_Report_${startDate}_to_${endDate}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};
