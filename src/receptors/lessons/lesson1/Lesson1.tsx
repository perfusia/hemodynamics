import { LessonPage, type LessonSection, type NotationRow } from '@/ui/Lesson'
import { RECEPTORS, LESSONS } from '@/receptors/registry'
import { Eq, M } from '@/ui/Math'
import { Box, Note, Term, Worked } from '@/ui/Prose'
import { Cite } from '@/ui/Cite'
import type { QuestionData } from '@/ui/Question'
import { R1, L1_REFS } from './refs'
import { RX } from '@/receptors/content/refs'
import { FigureAntagonism, FigureEfficacy, FigureOccupancy } from './figures'

const META = LESSONS[0]

const objectives = [
  <>Derive the occupancy equation from the law of mass action and state what K<M t="_A" /> measures.</>,
  <>Distinguish affinity, efficacy, and potency, and explain why two of them can vary independently.</>,
  <>Explain receptor reserve, and predict how a full and a partial agonist each respond to receptor loss or downregulation.</>,
  <>Separate competitive from irreversible antagonism by the shape of the shifted curve, and define surmountability.</>,
  <>Predict the dual behavior of a partial agonist given as an addition to a full agonist, and connect it to buprenorphine.</>,
]

const notation: NotationRow[] = [
  { sym: String.raw`[A]`, def: 'agonist concentration', unit: 'mol·L⁻¹' },
  { sym: String.raw`K_A`, def: <>agonist equilibrium dissociation constant</>, unit: 'mol·L⁻¹' },
  { sym: String.raw`\rho`, def: 'fraction of receptors occupied', unit: 'ratio' },
  { sym: String.raw`[R]_T`, def: 'total receptor density', unit: 'mol·L⁻¹' },
  { sym: String.raw`\tau`, def: 'transducer ratio (efficacy × receptor density)', unit: 'ratio' },
  { sym: String.raw`E_m`, def: 'maximal response the tissue can give', unit: 'response' },
  { sym: String.raw`\mathrm{EC}_{50}`, def: 'concentration giving half of an agonist’s own maximum', unit: 'mol·L⁻¹' },
  { sym: String.raw`K_B`, def: 'antagonist dissociation constant', unit: 'mol·L⁻¹' },
]

const sections: LessonSection[] = [
  {
    id: 's1', num: '1.1', title: 'Binding is a reversible chemical reaction',
    body: (
      <>
        <p>
          A drug molecule and its receptor are two chemical species in solution, and their association obeys the same mass action law as
          any other reversible reaction. The drug <M t="A" /> binds a free receptor <M t="R" /> to form the complex <M t="AR" />, and the
          complex comes apart again:
        </p>
        <Eq n="1.1" t={String.raw`A + R \;\underset{k_{\text{off}}}{\overset{k_{\text{on}}}{\rightleftharpoons}}\; AR`} />
        <p>
          At equilibrium the two rates are equal, so <M t={String.raw`k_{\text{on}}[A][R] = k_{\text{off}}[AR]`} />. Writing the total
          receptor density as <M t={String.raw`[R]_T = [R] + [AR]`} /> and solving for the occupied fraction{' '}
          <M t={String.raw`\rho = [AR]/[R]_T`} /> gives the central relation of receptor pharmacology:
        </p>
        <Eq n="1.2" ruled t={String.raw`\rho = \frac{[A]}{[A] + K_A}, \qquad K_A = \frac{k_{\text{off}}}{k_{\text{on}}}`} />
        <p>
          This is the Hill-Langmuir equation, applied to drug action by Clark in the 1920s{' '}
          <Cite r={R1.clark1926} />. It is the same hyperbola that describes adsorption onto a surface and enzyme saturation, and for the
          same reason: a finite number of sites, each either occupied or not.
        </p>
        <p>
          The dissociation constant <M t="K_A" /> is a concentration, and Eq. 1.2 shows what concentration it is. Set{' '}
          <M t="[A] = K_A" /> and <M t={String.raw`\rho = 0.5`} />: <Term>K<sub>A</sub> is the concentration that occupies half the
          receptors at equilibrium</Term>. It is the inverse of <Term>affinity</Term>, so a low <M t="K_A" /> means tight binding. It is
          also a ratio of rate constants, which is worth holding onto, because two drugs can share a <M t="K_A" /> while one binds and
          leaves quickly and the other does both slowly.<Note>Residence time, roughly <M t={String.raw`1/k_{\text{off}}`} />, is why
          rocuronium and vecuronium differ in onset more than their affinities suggest, and why some antagonists outlast their plasma
          concentration.</Note>
        </p>
        <h3 className="sub">Why the axis is logarithmic</h3>
        <p>
          Eq. 1.2 has an awkward property: going from 10% to 90% occupancy requires an eighty-one-fold change in concentration. On a
          linear axis the curve rises almost vertically and then crawls, and most of the interesting range is compressed near the
          origin. Plotted against <M t={String.raw`\log[A]`} /> the same relation becomes the familiar sigmoid, symmetric about{' '}
          <M t="K_A" />, in which a constant horizontal distance is a constant fold-change in dose. Every dose-response curve in
          pharmacology is drawn this way, and clinical dosing is reasoned the same way: doses are doubled and halved, not incremented.
        </p>
        <FigureOccupancy />
        <Box n="1.1" kind="Clinical correlate" title="Saturation sets a ceiling that potency cannot overcome">
          <p>
            Beyond about ten times <M t="K_A" /> there are few free receptors left, so additional drug buys almost nothing. This is the
            structural reason a dose-response curve plateaus, and it is why escalating a vasopressor that has saturated its receptor adds
            toxicity without effect. When a maximally dosed agent stops working, the next move is a different receptor, not more of the
            same one.
          </p>
        </Box>
      </>
    ),
  },
  {
    id: 's2', num: '1.2', title: 'Occupancy is not response: efficacy and the operational model',
    body: (
      <>
        <p>
          Clark assumed that response is proportional to occupancy, so that full occupancy produced the maximal effect. Experiment
          disagreed. Different agonists at the same receptor reach different maximal responses, and some reach the tissue maximum while
          occupying a small minority of receptors. Stephenson resolved this by splitting the drug's behavior into two independent
          properties <Cite r={R1.stephenson1956} />: <Term>affinity</Term>, how well it binds, and <Term>efficacy</Term>, how effectively
          the bound complex initiates a response. A molecule can bind superbly and do nothing, which is exactly what a competitive
          antagonist is.
        </p>
        <p>
          Black and Leff made this quantitative in the <Term>operational model of agonism</Term> <Cite r={RX.black1983} />. Kenakin's
          primer develops the model and its uses at book length, and the anesthetic pharmacology texts give the clinical readings of it
          <Cite r={[RX.kenakin2022, RX.brunton2023, RX.flood2022]} />. The occupied
          receptors generate a stimulus, and the tissue converts that stimulus into a response through its own saturable machinery. The
          two steps combine into:
        </p>
        <Eq n="1.3" t={String.raw`\frac{E}{E_m} = \frac{\tau\,[A]}{K_A + (1 + \tau)[A]}`} />
        <p>
          where <M t={String.raw`\tau`} />, the <Term>transducer ratio</Term>, is the receptor density multiplied by the intrinsic
          efficacy of the drug, divided by the stimulus needed for a half-maximal tissue response. Two consequences follow directly, and
          both matter clinically. The maximal response of the agonist is
        </p>
        <Eq n="1.4" ruled t={String.raw`\frac{E_{\max}}{E_m} = \frac{\tau}{1+\tau}, \qquad \mathrm{EC}_{50} = \frac{K_A}{1+\tau}`} />
        <p>
          A drug with <M t={String.raw`\tau \gg 1`} /> reaches nearly the full tissue response and is a <Term>full agonist</Term> in that
          tissue; one with <M t={String.raw`\tau \approx 1`} /> plateaus near half and is a <Term>partial agonist</Term>; one with{' '}
          <M t={String.raw`\tau = 0`} /> is an antagonist. Note the phrase <i>in that tissue</i>: because <M t={String.raw`\tau`} />{' '}
          contains receptor density, the same molecule can be a full agonist where receptors are plentiful and a partial agonist where
          they are sparse.<Note>This is why a drug may be described as a full agonist in one text and a partial agonist in another. Both
          can be right. Efficacy is a property of the drug-receptor-tissue system, not of the drug alone.</Note>
        </p>
        <h3 className="sub">Receptor reserve</h3>
        <p>
          The <M t={String.raw`\mathrm{EC}_{50} = K_A/(1+\tau)`} /> term is the formal statement of <Term>receptor reserve</Term>, or
          spare receptors. With <M t={String.raw`\tau = 100`} />, the half-maximal response arrives at about one hundredth of{' '}
          <M t="K_A" />, where only about 1% of receptors are occupied. The remaining receptors are not idle; they are the reason the
          tissue tolerates losing some of them.
        </p>
        <p>
          Furchgott exploited exactly this to measure affinity directly, inactivating receptors irreversibly and watching the curve
          shift before its maximum fell <Cite r={R1.furchgott1966} />. The clinical reading is more useful than the historical one: a
          high-efficacy agonist absorbs receptor loss as lost potency, while a partial agonist, having no reserve to spend, loses its
          ceiling at once.
        </p>
        <FigureEfficacy />
        <Worked n="1.2" title="Potency and efficacy move independently">
          <p>
            Two agonists act at one receptor. Drug X has <M t={String.raw`K_A = 10\ \text{nM}`} /> and{' '}
            <M t={String.raw`\tau = 50`} />; drug Y has <M t={String.raw`K_A = 1\ \text{nM}`} /> and{' '}
            <M t={String.raw`\tau = 1`} />. Which is more potent, and which is more effective?
          </p>
          <p>
            By Eq. 1.4, X has <M t={String.raw`\mathrm{EC}_{50} = 10/51 \approx 0.20\ \text{nM}`} /> and a maximum of{' '}
            <M t={String.raw`50/51 \approx 98\%`} />. Y has <M t={String.raw`\mathrm{EC}_{50} = 1/2 = 0.5\ \text{nM}`} /> and a maximum
            of 50%. So X is both more potent and more effective, despite binding ten times more weakly. Y binds the receptor ten times
            more tightly and still cannot drive the tissue past half, because affinity determines where the curve sits only after
            efficacy has determined how high it can reach.
          </p>
        </Worked>
      </>
    ),
  },
  {
    id: 's3', num: '1.3', title: 'Antagonism: shifting the curve or lowering it',
    body: (
      <>
        <p>
          An antagonist binds with affinity and no efficacy. If it competes for the same site and both ligands exchange freely, the
          agonist's apparent <M t="K_A" /> is multiplied by the <Term>dose ratio</Term>:
        </p>
        <Eq n="1.5" ruled t={String.raw`\text{dose ratio} = 1 + \frac{[B]}{K_B}`} />
        <p>
          The curve translates to the right on the log axis with its shape and its maximum intact, which is the signature of{' '}
          <Term>competitive antagonism</Term>. Because the shift is a multiplication of concentration, it is always{' '}
          <Term>surmountable</Term>: enough agonist restores the full response. Arunlakshana and Schild turned Eq. 1.5 into the standard
          assay for antagonist affinity by plotting the log of the dose ratio minus one against the log of the antagonist concentration,
          which yields a line of slope 1 crossing at <M t="pA_2 = pK_B" /> <Cite r={R1.arunlakshana1959} />.
        </p>
        <p>
          An <Term>irreversible</Term> or non-competitive antagonist removes receptors from the pool instead of competing for them.
          Reducing <M t={String.raw`[R]_T`} /> reduces <M t={String.raw`\tau`} /> proportionally, so by Eq. 1.4 the curve first shifts
          right, spending the reserve, and only then loses its maximum. No amount of agonist recovers it, because the receptors are
          gone. Phenoxybenzamine behaves this way at the α receptors, α<sub>1</sub> and α<sub>2</sub> alike, which is why its effect
          outlasts its clearance, why the α<sub>2</sub> blockade contributes a reflex tachycardia during preparation for
          phaeochromocytoma surgery, and why a
          pheochromocytoma blocked with it cannot be reversed by circulating catecholamine.
        </p>
        <p>
          A <Term>partial agonist</Term> given alongside a full agonist produces the behavior that most often appears in examination
          questions, because it looks contradictory until the model is applied. It competes for the site, so it displaces the full
          agonist; but it has its own efficacy, so what it leaves behind is not silence. Against a background of little agonist it acts
          as an agonist and raises the response. Against a background of saturating agonist it acts as an antagonist and lowers the
          response toward its own ceiling. The response always converges on the partial agonist's maximum.
        </p>
        <FigureAntagonism />
        <Box n="1.3" kind="Clinical correlate" title="Buprenorphine, and why the ceiling is selective">
          <p>
            Buprenorphine is a high-affinity partial agonist at the μ receptor. Given to a patient maintained on a full agonist, it
            displaces that agonist and substitutes its own lower ceiling, which can precipitate withdrawal; given to an opioid-naive
            patient it is an effective analgesic. Its high affinity also makes it slow to displace, so reversal needs more naloxone than
            usual.
          </p>
          <p>
            The ceiling is not uniform across effects, and receptor reserve explains why. Buprenorphine shows a ceiling for respiratory
            depression while analgesia continues to increase with dose <Cite r={R1.dahan2006} />, which is consistent with Eq. 1.3 when two
            tissues have different values of <M t={String.raw`\tau`} />: the tissue with more reserve still reaches its maximum, while
            the tissue with less does not.
          </p>
        </Box>
      </>
    ),
  },
  {
    id: 's4', num: '1.4', title: 'Reading the vocabulary correctly',
    body: (
      <>
        <p>
          Four words are used loosely in clinical conversation and precisely in this lesson, and the examination questions that
          distinguish them are the ones most often missed.
        </p>
        <div className="tbl-wrap">
          <div className="tbl-cap">Table 1.1. Four properties that the word “strong” conflates.</div>
          <table className="tbl">
            <thead>
              <tr><th>Term</th><th>Parameter</th><th>What it determines</th><th>Changed by</th></tr>
            </thead>
            <tbody>
              <tr><td>Affinity</td><td className="serif"><M t="1/K_A" /></td><td>How much drug is needed to occupy receptors</td><td>Molecular structure</td></tr>
              <tr><td>Efficacy</td><td className="serif"><M t={String.raw`\tau`} /></td><td>The ceiling of the response</td><td>Structure, receptor density, coupling</td></tr>
              <tr><td>Potency</td><td className="serif"><M t={String.raw`\mathrm{EC}_{50}`} /></td><td>Where the curve sits on the dose axis</td><td>Both of the above</td></tr>
              <tr><td>Reserve</td><td className="serif"><M t={String.raw`K_A/\mathrm{EC}_{50}`} /></td><td>Tolerance of receptor loss</td><td>Receptor density, efficacy</td></tr>
            </tbody>
          </table>
          <div className="tbl-note">
            Potency is the only one of the four that is read directly off a clinical dose-response curve, and it is the only one that is
            a composite. Two drugs of equal potency may differ in both affinity and efficacy.
          </div>
        </div>
        <p>
          A last caution about the model itself. Eq. 1.3 assumes that a receptor is either silent or active and that an agonist does one
          thing to it. Real receptors have basal activity that an <Term>inverse agonist</Term> can suppress below baseline, and many can
          adopt several active conformations, each favoring a different downstream pathway: the phenomenon called{' '}
          <Term>biased agonism</Term> <Cite r={R1.kenakin2004} />. The next lesson takes the first step toward that complexity by looking
          at what the activated receptor actually does.
        </p>
      </>
    ),
  },
]

const keyPoints = [
  <>Occupancy follows <M t={String.raw`\rho = [A]/([A]+K_A)`} />, so K<M t="_A" /> is the concentration occupying half the receptors, and affinity is its inverse.</>,
  <>Affinity and efficacy are independent. A competitive antagonist has affinity and no efficacy; a potent drug may have either or both.</>,
  <>In the operational model the ceiling is <M t={String.raw`\tau/(1+\tau)`} /> and the potency is <M t={String.raw`K_A/(1+\tau)`} />, so amplification makes a high-efficacy agonist appear more potent than its binding alone would suggest.</>,
  <>Receptor reserve is the gap between occupancy and response. It is spent as a rightward shift before any maximum is lost, which is why receptor loss affects full and partial agonists differently.</>,
  <>Competitive antagonism shifts the curve right by <M t={String.raw`1+[B]/K_B`} /> and is surmountable; irreversible antagonism lowers the maximum once the reserve is gone.</>,
  <>A partial agonist added to a full agonist drives the response toward its own ceiling: upward if agonist is scarce, downward if agonist is abundant.</>,
]

const questions: QuestionData[] = [
  {
    id: 'rx1-ka',
    stem: <>Two agonists act at the same receptor. Drug A has K<M t="_A" /> = 2 nM, drug B has K<M t="_A" /> = 200 nM. Both are full agonists with the same transducer ratio. Which statement is correct?</>,
    options: [
      <>Drug A has one hundred times the affinity of drug B and will be the more potent of the two.</>,
      <>Drug B has the greater affinity, because a larger K<M t="_A" /> means more binding.</>,
      <>Drug A will produce a larger maximal response than drug B.</>,
      <>The two drugs have equal potency, because potency depends only on efficacy.</>,
    ],
    answer: 0,
    rationale: (
      <>
        K<M t="_A" /> is the concentration that occupies half the receptors, so affinity is its inverse and a smaller value means tighter
        binding: A binds one hundred times more tightly, which makes it correspondingly more potent when efficacy is matched. B inverts
        the definition. C confuses potency with efficacy; the maximum is set by <M t={String.raw`\tau`} />, which is stated to be equal.
        D is wrong because <M t={String.raw`\mathrm{EC}_{50} = K_A/(1+\tau)`} /> depends on both terms.
      </>
    ),
  },
  {
    id: 'rx1-reserve',
    stem: <>An agonist produces a half-maximal response when 2% of receptors are occupied. An irreversible antagonist then inactivates half the receptors. What happens to the agonist's curve?</>,
    options: [
      <>The maximum falls by half, because half the receptors are gone.</>,
      <>The curve shifts to the right with little or no change in maximum, because the reserve absorbs the loss.</>,
      <>Nothing changes until more than 98% of receptors are inactivated.</>,
      <>The curve shifts to the left, because the remaining receptors are more sensitive.</>,
    ],
    answer: 1,
    rationale: (
      <>
        Half-maximal response at 2% occupancy means a large reserve. Occupancy at the EC<sub>50</sub> is{' '}
        <M t={String.raw`1/(2+\tau)`} />, so 2% corresponds to <M t={String.raw`\tau = 48`} />. Removing receptors lowers{' '}
        <M t={String.raw`\tau`} /> proportionally, and by Eq. 1.4 the first effect is on potency: <M t={String.raw`\mathrm{EC}_{50}`} />{' '}
        rises while <M t={String.raw`\tau/(1+\tau)`} /> stays near 1. A would be correct for an agonist with no reserve, such as a partial
        agonist. C overstates the protection: potency begins moving immediately, so the curve does change. D has the direction backwards,
        as fewer receptors can only reduce the stimulus at a given concentration.
      </>
    ),
  },
  {
    id: 'rx1-partial',
    stem: <>A patient on a stable dose of a full μ agonist receives buprenorphine, a high-affinity partial agonist. What is the expected result, and why?</>,
    options: [
      <>Additive analgesia, because both drugs are agonists at the same receptor.</>,
      <>No change, because the partial agonist cannot displace a drug that is already bound.</>,
      <>A fall in opioid effect toward buprenorphine's ceiling, which may precipitate withdrawal.</>,
      <>Complete loss of all opioid effect, as with naloxone.</>,
    ],
    answer: 2,
    rationale: (
      <>
        Against a background of saturating full agonist, a partial agonist behaves as an antagonist: it competes for the site and
        substitutes its own lower ceiling, so the net effect falls toward that ceiling and withdrawal can follow. A ignores the ceiling. B
        is wrong because binding is reversible and buprenorphine's high affinity favors it at equilibrium. D overstates the result, since
        buprenorphine retains real efficacy and so does not abolish the effect the way a drug with <M t={String.raw`\tau = 0`} /> would.
      </>
    ),
  },
  {
    id: 'rx1-surmount',
    stem: <>In a patient taking a β blocker, an infusion of a β agonist restores the heart rate response once the dose is raised far enough. In a patient pretreated with phenoxybenzamine, raising the phenylephrine dose does not restore the full pressor response however far it is pushed. What distinguishes the two?</>,
    options: [
      <>The β blocker has lower affinity than phenoxybenzamine.</>,
      <>Competitive antagonism multiplies the agonist's apparent K<M t="_A" /> and is surmountable; irreversible antagonism removes receptors and lowers the maximum.</>,
      <>Phenylephrine is a partial agonist and the β agonist is a full agonist.</>,
      <>The β receptor has no receptor reserve, while the α<sub>1</sub> receptor has a large one.</>,
    ],
    answer: 1,
    rationale: (
      <>
        The two drugs differ in the kind of block, not its strength. A competitive antagonist shifts the curve right by{' '}
        <M t={String.raw`1+[B]/K_B`} /> with the maximum preserved, so more agonist overcomes it; phenoxybenzamine binds covalently and
        removes receptors, so once the reserve is exhausted the maximum falls and no concentration recovers it. A names affinity, which
        changes the size of a competitive shift but never makes it insurmountable. C mislabels the agonists and does not explain the
        difference. D has the reserve argument backwards and is not the operative distinction.
      </>
    ),
  },
  {
    id: 'rx1-tissue',
    stem: <>A drug is described as a full agonist in one tissue and a partial agonist in another. What is the most likely explanation?</>,
    options: [
      <>The drug has a different K<M t="_A" /> in each tissue.</>,
      <>One of the two reports is in error, since efficacy is a fixed property of a molecule.</>,
      <>The tissues differ in receptor density or coupling efficiency, so <M t={String.raw`\tau`} /> differs.</>,
      <>The drug is metabolized to an active product in only one of the tissues.</>,
    ],
    answer: 2,
    rationale: (
      <>
        <M t={String.raw`\tau`} /> is the product of intrinsic efficacy and receptor density divided by the stimulus needed for a
        half-maximal response, so the same molecule yields <M t={String.raw`\tau \gg 1`} /> in a richly endowed, well-coupled tissue and{' '}
        <M t={String.raw`\tau \approx 1`} /> where receptors are sparse. A is unlikely, as affinity is a property of the binding site and
        is generally conserved for one receptor subtype. B states the error the lesson corrects: efficacy belongs to the
        drug-receptor-tissue system. D is possible in principle but is a far less common explanation than differing reserve.
      </>
    ),
  },
]

export default function Lesson1() {
  return (
    <LessonPage
      course={RECEPTORS}
      meta={META}
      objectives={objectives}
      notation={notation}
      sections={sections}
      keyPoints={keyPoints}
      questions={questions}
      refs={L1_REFS}
    />
  )
}
