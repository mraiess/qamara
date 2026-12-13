export function filterReports(reports, date) {
  return date ? reports.filter((report) => report.date === date) : reports;
}
