// Identité du document demandé par l'utilisateur. Aucun fichier alternatif
// ou PDF reconstruit ne doit être présenté comme ce téléchargement exact.
export const providedReport = {
  fileName: 'QAMARA_BEACHE_Rapport_Engins_Complets.pdf',
  sha256: 'fbe267e51adbab488dda39685490029f040c2a4fd85c777cddfe87b0cf418fc3',
  date: '2026-11-30',
  pages: 8,
};
export const providedReportPath = `downloads/${providedReport.fileName}`;
export const providedPagePaths = Array.from({ length: providedReport.pages }, (_, index) => `report-preview/page-${index + 1}.jpg`);
