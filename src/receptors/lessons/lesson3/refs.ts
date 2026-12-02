import type { Ref } from '@/ui/Cite'
import { RX } from '@/receptors/content/refs'

export const R3 = {
  paton1967: {
    key: 'paton1967', kind: 'article', authors: 'Paton, W. D. M., & Waud, D. R.', short: 'Paton & Waud', year: '1967',
    title: 'The margin of safety of neuromuscular transmission',
    container: 'The Journal of Physiology', volume: '191', issue: '1', pages: '59–90', doi: '10.1113/jphysiol.1967.sp008237',
  },
  nowak1984: {
    key: 'nowak1984', kind: 'article', authors: 'Nowak, L., Bregestovski, P., Ascher, P., Herbet, A., & Prochiantz, A.', short: 'Nowak et al.', year: '1984',
    title: 'Magnesium gates glutamate-activated channels in mouse central neurones',
    container: 'Nature', volume: '307', issue: '5950', pages: '462–465', doi: '10.1038/307462a0',
  },
  mayer1984: {
    key: 'mayer1984', kind: 'article', authors: 'Mayer, M. L., Westbrook, G. L., & Guthrie, P. B.', short: 'Mayer et al.', year: '1984',
    title: 'Voltage-dependent block by Mg2+ of NMDA responses in spinal cord neurones',
    container: 'Nature', volume: '309', issue: '5965', pages: '261–263', doi: '10.1038/309261a0',
  },
  jahr1990: {
    key: 'jahr1990', kind: 'article', authors: 'Jahr, C. E., & Stevens, C. F.', short: 'Jahr & Stevens', year: '1990',
    title: 'Voltage dependence of NMDA-activated macroscopic conductances predicted by single-channel kinetics',
    container: 'The Journal of Neuroscience', volume: '10', issue: '9', pages: '3178–3182', doi: '10.1523/JNEUROSCI.10-09-03178.1990',
  },
  macdonald1994: {
    key: 'macdonald1994', kind: 'article', authors: 'Macdonald, R. L., & Olsen, R. W.', short: 'Macdonald & Olsen', year: '1994',
    title: 'GABA-A receptor channels',
    container: 'Annual Review of Neuroscience', volume: '17', pages: '569–602', doi: '10.1146/annurev.ne.17.030194.003033',
  },
  study1981: {
    key: 'study1981', kind: 'article', authors: 'Study, R. E., & Barker, J. L.', short: 'Study & Barker', year: '1981',
    title: 'Diazepam and (−)-pentobarbital: Fluctuation analysis reveals different mechanisms for potentiation of gamma-aminobutyric acid responses in cultured central neurons',
    container: 'Proceedings of the National Academy of Sciences', volume: '78', issue: '11', pages: '7180–7184', doi: '10.1073/pnas.78.11.7180',
  },
  rivera1999: {
    key: 'rivera1999', kind: 'article', authors: 'Rivera, C., Voipio, J., Payne, J. A., Ruusuvuori, E., Lahtinen, H., Lamsa, K., Pirvola, U., Saarma, M., & Kaila, K.', short: 'Rivera et al.', year: '1999',
    title: 'The K+/Cl− co-transporter KCC2 renders GABA hyperpolarizing during neuronal maturation',
    container: 'Nature', volume: '397', issue: '6716', pages: '251–255', doi: '10.1038/16697',
  },
  franks2008: {
    key: 'franks2008', kind: 'article', authors: 'Franks, N. P.', short: 'Franks', year: '2008',
    title: 'General anaesthesia: From molecular targets to neuronal pathways of sleep and arousal',
    container: 'Nature Reviews Neuroscience', volume: '9', issue: '5', pages: '370–386', doi: '10.1038/nrn2372',
  },
  martyn2006: {
    key: 'martyn2006', kind: 'article', authors: 'Martyn, J. A. J., & Richtsfeld, M.', short: 'Martyn & Richtsfeld', year: '2006',
    title: 'Succinylcholine-induced hyperkalemia in acquired pathologic states: Etiologic factors and molecular mechanisms',
    container: 'Anesthesiology', volume: '104', issue: '1', pages: '158–169', doi: '10.1097/00000542-200601000-00022',
  },
  murphy2010: {
    key: 'murphy2010', kind: 'article', authors: 'Murphy, G. S., & Brull, S. J.', short: 'Murphy & Brull', year: '2010',
    title: 'Residual neuromuscular block: Lessons unlearned. Part I: Definitions, incidence, and adverse physiologic effects of residual neuromuscular block',
    container: 'Anesthesia & Analgesia', volume: '111', issue: '1', pages: '120–128', doi: '10.1213/ANE.0b013e3181da832d',
  },
  bom2009: {
    key: 'bom2009', kind: 'article', authors: 'Bom, A., Hope, F., Rutherford, S., & Thomson, K.', short: 'Bom et al.', year: '2009',
    title: 'Preclinical pharmacology of sugammadex',
    container: 'Journal of Critical Care', volume: '24', issue: '1', pages: '29–35', doi: '10.1016/j.jcrc.2008.10.010',
  },
} satisfies Record<string, Ref>

export const L3_REFS: Ref[] = [
  R3.bom2009, R3.franks2008, R3.jahr1990, R3.macdonald1994, R3.martyn2006, R3.mayer1984, R3.murphy2010,
  R3.nowak1984, R3.paton1967, R3.rivera1999, R3.study1981,
  RX.brunton2023, RX.flood2022,
]
