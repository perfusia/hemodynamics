import type { Ref } from '@/ui/Cite'
import { RX } from '@/receptors/content/refs'

/**
 * Lesson 4 references. DOIs are given only where they are known with
 * confidence; the remaining entries are identified by journal, volume and
 * pages.
 */
export const R4 = {
  dodge1967: {
    key: 'dodge1967', kind: 'article', authors: 'Dodge, F. A., Jr., & Rahamimoff, R.', short: 'Dodge & Rahamimoff', year: '1967',
    title: 'Co-operative action of calcium ions in transmitter release at the neuromuscular junction',
    container: 'The Journal of Physiology', volume: '193', issue: '2', pages: '419–432',
  },
  williams1982: {
    key: 'williams1982', kind: 'article', authors: 'Williams, J. T., Egan, T. M., & North, R. A.', short: 'Williams et al.', year: '1982',
    title: 'Enkephalin opens potassium channels on mammalian central neurones',
    container: 'Nature', volume: '299', issue: '5878', pages: '74–77',
  },
  read1967: {
    key: 'read1967', kind: 'article', authors: 'Read, D. J. C.', short: 'Read', year: '1967',
    title: 'A clinical method for assessing the ventilatory response to carbon dioxide',
    container: 'Australasian Annals of Medicine', volume: '16', issue: '1', pages: '20–32',
  },
  pattinson2008: {
    key: 'pattinson2008', kind: 'article', authors: 'Pattinson, K. T. S.', short: 'Pattinson', year: '2008',
    title: 'Opioids and the control of respiration',
    container: 'British Journal of Anaesthesia', volume: '100', issue: '6', pages: '747–758',
  },
  dahan2010: {
    key: 'dahan2010', kind: 'article', authors: 'Dahan, A., Aarts, L., & Smith, T. W.', short: 'Dahan et al.', year: '2010',
    title: 'Incidence, reversal, and prevention of opioid-induced respiratory depression',
    container: 'Anesthesiology', volume: '112', issue: '1', pages: '226–238',
  },
  raehal2005: {
    key: 'raehal2005', kind: 'article', authors: 'Raehal, K. M., Walker, J. K. L., & Bohn, L. M.', short: 'Raehal et al.', year: '2005',
    title: 'Morphine side effects in beta-arrestin 2 knockout mice',
    container: 'Journal of Pharmacology and Experimental Therapeutics', volume: '314', issue: '3', pages: '1195–1201',
  },
  kliewer2020: {
    key: 'kliewer2020', kind: 'article',
    authors: 'Kliewer, A., Gillis, A., Hill, R., Schmiedel, F., Bailey, C., Kelly, E., Henderson, G., Christie, M. J., & Schulz, S.',
    short: 'Kliewer et al.', year: '2020',
    title: 'Morphine-induced respiratory depression is independent of beta-arrestin2 signalling',
    container: 'British Journal of Pharmacology', volume: '177', issue: '13', pages: '2923–2931',
  },
  correasales1992: {
    key: 'correasales1992', kind: 'article', authors: 'Correa-Sales, C., Rabin, B. C., & Maze, M.', short: 'Correa-Sales et al.', year: '1992',
    title: 'A hypnotic response to dexmedetomidine, an alpha-2 agonist, is mediated in the locus coeruleus in rats',
    container: 'Anesthesiology', volume: '76', issue: '6', pages: '948–952',
  },
  nelson2003: {
    key: 'nelson2003', kind: 'article', authors: 'Nelson, L. E., Lu, J., Guo, T., Saper, C. B., Franks, N. P., & Maze, M.', short: 'Nelson et al.', year: '2003',
    title: 'The alpha-2 adrenoceptor agonist dexmedetomidine converges on an endogenous sleep-promoting pathway to exert its sedative effects',
    container: 'Anesthesiology', volume: '98', issue: '2', pages: '428–436',
  },
  logothetis1987: {
    key: 'logothetis1987', kind: 'article',
    authors: 'Logothetis, D. E., Kurachi, Y., Galper, J., Neer, E. J., & Clapham, D. E.', short: 'Logothetis et al.', year: '1987',
    title: 'The βγ subunits of GTP-binding proteins activate the muscarinic K⁺ channel in heart',
    container: 'Nature', volume: '325', issue: '6102', pages: '321–326', doi: '10.1038/325321a0',
  },
  ikeda1996: {
    key: 'ikeda1996', kind: 'article', authors: 'Ikeda, S. R.', short: 'Ikeda', year: '1996',
    title: 'Voltage-dependent modulation of N-type calcium channels by G-protein βγ subunits',
    container: 'Nature', volume: '380', issue: '6571', pages: '255–258', doi: '10.1038/380255a0',
  },
  hsu2004: {
    key: 'hsu2004', kind: 'article',
    authors: 'Hsu, Y.-W., Cortinez, L. I., Robertson, K. M., Keifer, J. C., Sum-Ping, S. T., Moretti, E. W., Young, C. C., Wright, D. R., MacLeod, D. B., & Somma, J.',
    short: 'Hsu et al.', year: '2004',
    title: 'Dexmedetomidine pharmacodynamics: Part I: Crossover comparison of the respiratory effects of dexmedetomidine and remifentanil in healthy volunteers',
    container: 'Anesthesiology', volume: '101', issue: '5', pages: '1066–1076', doi: '10.1097/00000542-200411000-00005',
  },
  ebert2000: {
    key: 'ebert2000', kind: 'article', authors: 'Ebert, T. J., Hall, J. E., Barney, J. A., Uhrich, T. D., & Colinco, M. D.', short: 'Ebert et al.', year: '2000',
    title: 'The effects of increasing plasma concentrations of dexmedetomidine in humans',
    container: 'Anesthesiology', volume: '93', issue: '2', pages: '382–394',
  },
} satisfies Record<string, Ref>

export const L4_REFS: Ref[] = [
  R4.correasales1992, R4.dahan2010, R4.dodge1967, R4.ebert2000, R4.kliewer2020, R4.nelson2003,
  R4.hsu2004, R4.ikeda1996, R4.logothetis1987, R4.pattinson2008, R4.raehal2005, R4.read1967,
  R4.williams1982,
  RX.brunton2023, RX.flood2022, RX.gilman1987,
]
