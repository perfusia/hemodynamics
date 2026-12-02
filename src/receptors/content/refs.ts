import type { Ref } from '@/ui/Cite'

/**
 * References shared across the Receptors lessons. Lesson-specific references
 * live beside each lesson. APA 7: sentence-case article and book titles,
 * title-case journal names.
 */
export const RX = {
  brunton2023: {
    key: 'brunton2023', kind: 'book', authors: 'Brunton, L. L., & Knollmann, B. C. (Eds.).', short: 'Brunton & Knollmann', year: '2023',
    title: "Goodman & Gilman's the pharmacological basis of therapeutics", edition: '14th', publisher: 'McGraw-Hill',
  },
  flood2022: {
    key: 'flood2022', kind: 'book', authors: 'Flood, P., Rathmell, J. P., & Urman, R. D. (Eds.).', short: 'Flood et al.', year: '2022',
    title: "Stoelting's pharmacology and physiology in anesthetic practice", edition: '6th', publisher: 'Wolters Kluwer',
  },
  kenakin2022: {
    key: 'kenakin2022', kind: 'book', authors: 'Kenakin, T. P.', short: 'Kenakin', year: '2022',
    title: 'A pharmacology primer: Techniques for more effective and strategic drug discovery', edition: '6th', publisher: 'Academic Press',
  },
  black1983: {
    key: 'black1983', kind: 'article', authors: 'Black, J. W., & Leff, P.', short: 'Black & Leff', year: '1983',
    title: 'Operational models of pharmacological agonism',
    container: 'Proceedings of the Royal Society of London. Series B, Biological Sciences', volume: '220', issue: '1219', pages: '141–162', doi: '10.1098/rspb.1983.0093',
  },
  gilman1987: {
    key: 'gilman1987', kind: 'article', authors: 'Gilman, A. G.', short: 'Gilman', year: '1987',
    title: 'G proteins: Transducers of receptor-generated signals',
    container: 'Annual Review of Biochemistry', volume: '56', pages: '615–649', doi: '10.1146/annurev.bi.56.070187.003151',
  },
} satisfies Record<string, Ref>
