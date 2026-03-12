import * as XLSX from 'xlsx';

export const exportToExcel = (reports, startDate, endDate) => {
  const workbook = XLSX.utils.book_new();

  // Create a sheet for each employee or a summary
  reports.forEach((report, index) => {
    const sheetData = [
      ['Employee Email:', report.email],
      ['Report Period:', `${startDate} to ${endDate}`],
      [],
      ['Date', 'Time In', 'Break Out', 'Break In', 'Time Out', 'Hours Worked']
    ];

    const groupedLogs = groupByDate(report.logs);
    
    groupedLogs.forEach(dayLogs => {
      const timeIn = dayLogs.find(l => l.type === 'time_in');
      const breakOut = dayLogs.find(l => l.type === 'break_out');
      const breakIn = dayLogs.find(l => l.type === 'break_in');
      const timeOut = dayLogs.find(l => l.type === 'time_out');
      const hours = calculateHours(timeIn, breakOut, breakIn, timeOut);

      sheetData.push([
        timeIn?.timestamp.toLocaleDateString() || 'N/A',
        timeIn?.timestamp.toLocaleTimeString() || '-',
        breakOut?.timestamp.toLocaleTimeString() || '-',
        breakIn?.timestamp.toLocaleTimeString() || '-',
        timeOut?.timestamp.toLocaleTimeString() || '-',
        hours.toFixed(2)
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    
    // Style columns
    worksheet['!cols'] = [
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 }
    ];

    const sheetName = report.email.split('@')[0].slice(0, 31);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  // Create summary sheet
  const summaryData = [
    ['DTR System Report'],
    ['Report Period:', `${startDate} to ${endDate}`],
    [],
    ['Employee Email', 'Total Days', 'Total Hours']
  ];

  reports.forEach(report => {
    const groupedLogs = groupByDate(report.logs);
    let totalHours = 0;
    
    groupedLogs.forEach(dayLogs => {
      const timeIn = dayLogs.find(l => l.type === 'time_in');
      const breakOut = dayLogs.find(l => l.type === 'break_out');
      const breakIn = dayLogs.find(l => l.type === 'break_in');
      const timeOut = dayLogs.find(l => l.type === 'time_out');
      totalHours += calculateHours(timeIn, breakOut, breakIn, timeOut);
    });

    summaryData.push([
      report.email,
      groupedLogs.length,
      totalHours.toFixed(2)
    ]);
  });

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  summarySheet['!cols'] = [
    { wch: 25 },
    { wch: 12 },
    { wch: 12 }
  ];

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary', 0);

  // Generate filename with current date
  const fileName = `DTR_Report_${startDate}_to_${endDate}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

const groupByDate = (logs) => {
  const grouped = {};
  logs.forEach(log => {
    const date = log.timestamp.toLocaleDateString();
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(log);
  });
  return Object.values(grouped).sort((a, b) => 
    a[0].timestamp - b[0].timestamp
  );
};

const calculateHours = (timeIn, breakOut, breakIn, timeOut) => {
  if (!timeIn || !timeOut) return 0;
  
  let totalMinutes = (timeOut.timestamp - timeIn.timestamp) / 60000;
  
  if (breakOut && breakIn) {
    const breakMinutes = (breakIn.timestamp - breakOut.timestamp) / 60000;
    totalMinutes -= breakMinutes;
  }
  
  return totalMinutes / 60;
};
