export const reviewStatuses = {
  draft: 'Brouillon', submitted: 'À examiner', validated: 'Validé', rejected: 'À corriger',
};

export function filterReviewReports(reports, { date = '', status = '', search = '' }) {
  const query = search.trim().toLocaleLowerCase('fr');
  return reports.filter((report) => (!date || report.date === date)
    && (!status || report.status === status)
    && (!query || `${report.label || ''} ${report.id}`.toLocaleLowerCase('fr').includes(query)));
}
