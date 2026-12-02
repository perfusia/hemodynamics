import type { Ref } from '@/ui/Cite'
import { RX } from '@/receptors/content/refs'

export const R1 = {
  clark1926: {
    key: 'clark1926', kind: 'article', authors: 'Clark, A. J.', short: 'Clark', year: '1926',
    title: 'The reaction between acetyl choline and muscle cells',
    container: 'The Journal of Physiology', volume: '61', issue: '4', pages: '530–546', doi: '10.1113/jphysiol.1926.sp002314',
  },
  stephenson1956: {
    key: 'stephenson1956', kind: 'article', authors: 'Stephenson, R. P.', short: 'Stephenson', year: '1956',
    title: 'A modification of receptor theory',
    container: 'British Journal of Pharmacology and Chemotherapy', volume: '11', issue: '4', pages: '379–393', doi: '10.1111/j.1476-5381.1956.tb00006.x',
  },
  furchgott1966: {
    key: 'furchgott1966', kind: 'chapter', authors: 'Furchgott, R. F.', short: 'Furchgott', year: '1966',
    title: 'The use of beta-haloalkylamines in the differentiation of receptors and in the determination of dissociation constants of receptor-agonist complexes',
    editors: 'N. J. Harper & A. B. Simmonds (Eds.)', container: 'Advances in Drug Research', volume: '3', pages: '21–55', publisher: 'Academic Press',
  },
  arunlakshana1959: {
    key: 'arunlakshana1959', kind: 'article', authors: 'Arunlakshana, O., & Schild, H. O.', short: 'Arunlakshana & Schild', year: '1959',
    title: 'Some quantitative uses of drug antagonists',
    container: 'British Journal of Pharmacology and Chemotherapy', volume: '14', issue: '1', pages: '48–58', doi: '10.1111/j.1476-5381.1959.tb00928.x',
  },
  kenakin2004: {
    key: 'kenakin2004', kind: 'article', authors: 'Kenakin, T.', short: 'Kenakin', year: '2004',
    title: 'Principles: Receptor theory in pharmacology',
    container: 'Trends in Pharmacological Sciences', volume: '25', issue: '4', pages: '186–192', doi: '10.1016/j.tips.2004.02.012',
  },
  dahan2006: {
    key: 'dahan2006', kind: 'article', authors: 'Dahan, A., Yassen, A., Romberg, R., Sarton, E., Teppema, L., Olofsen, E., & Danhof, M.', short: 'Dahan et al.', year: '2006',
    title: 'Buprenorphine induces ceiling in respiratory depression but not in analgesia',
    container: 'British Journal of Anaesthesia', volume: '96', issue: '5', pages: '627–632', doi: '10.1093/bja/ael051',
  },
} satisfies Record<string, Ref>

export const L1_REFS: Ref[] = [
  R1.arunlakshana1959, R1.clark1926, R1.dahan2006, R1.furchgott1966, R1.kenakin2004, R1.stephenson1956,
  RX.black1983, RX.brunton2023, RX.flood2022, RX.kenakin2022,
]
