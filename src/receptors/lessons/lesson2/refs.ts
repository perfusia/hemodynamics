import type { Ref } from '@/ui/Cite'
import { RX } from '@/receptors/content/refs'

export const R2 = {
  lefkowitz2004: {
    key: 'lefkowitz2004', kind: 'article', authors: 'Lefkowitz, R. J.', short: 'Lefkowitz', year: '2004',
    title: 'Historical review: A brief history and personal retrospective of seven-transmembrane receptors',
    container: 'Trends in Pharmacological Sciences', volume: '25', issue: '8', pages: '413–422', doi: '10.1016/j.tips.2004.06.006',
  },
  rasmussen2011: {
    key: 'rasmussen2011', kind: 'article',
    authors: 'Rasmussen, S. G. F., DeVree, B. T., Zou, Y., Kruse, A. C., Chung, K. Y., Kobilka, T. S., Thian, F. S., Chae, P. S., Pardon, E., Calinski, D., Mathiesen, J. M., Shah, S. T. A., Lyons, J. A., Caffrey, M., Gellman, S. H., Steyaert, J., Skiniotis, G., Weis, W. I., Sunahara, R. K., & Kobilka, B. K.',
    short: 'Rasmussen et al.', year: '2011',
    title: 'Crystal structure of the β2 adrenergic receptor-Gs protein complex',
    container: 'Nature', volume: '477', issue: '7366', pages: '549–555', doi: '10.1038/nature10361',
  },
  bristow1982: {
    key: 'bristow1982', kind: 'article',
    authors: 'Bristow, M. R., Ginsburg, R., Minobe, W., Cubicciotti, R. S., Sageman, W. S., Lurie, K., Billingham, M. E., Harrison, D. C., & Stinson, E. B.',
    short: 'Bristow et al.', year: '1982',
    title: 'Decreased catecholamine sensitivity and β-adrenergic-receptor density in failing human hearts',
    container: 'The New England Journal of Medicine', volume: '307', issue: '4', pages: '205–211', doi: '10.1056/NEJM198207223070401',
  },
  landry1997: {
    key: 'landry1997', kind: 'article',
    authors: 'Landry, D. W., Levin, H. R., Gallant, E. M., Ashton, R. C., Seo, S., D’Alessandro, D., Oz, M. C., & Oliver, J. A.',
    short: 'Landry et al.', year: '1997',
    title: 'Vasopressin deficiency contributes to the vasodilation of septic shock',
    container: 'Circulation', volume: '95', issue: '5', pages: '1122–1125', doi: '10.1161/01.CIR.95.5.1122',
  },
  russell2019: {
    key: 'russell2019', kind: 'article', authors: 'Russell, J. A.', short: 'Russell', year: '2019',
    title: 'Vasopressor therapy in critically ill patients with shock',
    container: 'Intensive Care Medicine', volume: '45', issue: '11', pages: '1503–1517', doi: '10.1007/s00134-019-05801-z',
  },
  overgaard2008: {
    key: 'overgaard2008', kind: 'article', authors: 'Overgaard, C. B., & Džavík, V.', short: 'Overgaard & Džavík', year: '2008',
    title: 'Inotropes and vasopressors: Review of physiology and clinical use in cardiovascular disease',
    container: 'Circulation', volume: '118', issue: '10', pages: '1047–1056', doi: '10.1161/CIRCULATIONAHA.107.728840',
  },
} satisfies Record<string, Ref>

export const L2_REFS: Ref[] = [
  R2.bristow1982, R2.russell2019, R2.landry1997, R2.lefkowitz2004, R2.overgaard2008, R2.rasmussen2011,
  RX.brunton2023, RX.flood2022, RX.gilman1987, RX.kenakin2022,
]
