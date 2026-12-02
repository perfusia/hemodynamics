import { LessonPage, type LessonSection, type NotationRow } from '@/ui/Lesson'
import { RECEPTORS, LESSONS } from '@/receptors/registry'
import { Eq, M } from '@/ui/Math'
import { Box, Note, Term, Worked } from '@/ui/Prose'
import { Cite } from '@/ui/Cite'
import type { QuestionData } from '@/ui/Question'
import { R2, L2_REFS } from './refs'
import { RX } from '@/receptors/content/refs'
import { FigureCascades, FigureDownregulation, FigureProfiles } from './figures'

const META = LESSONS[1]

const objectives = [
  <>Describe the G protein cycle as a timed molecular switch, and identify the step that terminates the signal.</>,
  <>Trace the Gq and Gs cascades from receptor to effect in vascular smooth muscle and in the cardiac myocyte.</>,
  <>Explain how a cascade amplifies, and relate that amplification to the receptor reserve of Lesson 1.</>,
  <>State the receptor profile of each vasopressor and inotrope, and predict its direct and reflex hemodynamic effects.</>,
  <>Explain why a phosphodiesterase inhibitor retains effect when β receptors are downregulated, and why vasopressin retains effect in acidosis.</>,
]

const notation: NotationRow[] = [
  { sym: String.raw`G_{\alpha}`, def: 'G protein alpha subunit, GTP-binding', unit: '—' },
  { sym: String.raw`G_{\beta\gamma}`, def: 'beta-gamma dimer, a signal in its own right', unit: '—' },
  { sym: String.raw`[\mathrm{cAMP}]`, def: 'cyclic adenosine monophosphate', unit: 'mol·L⁻¹' },
  { sym: String.raw`[\mathrm{IP_3}]`, def: 'inositol 1,4,5-trisphosphate', unit: 'mol·L⁻¹' },
  { sym: String.raw`k_{\text{syn}}`, def: 'second messenger synthesis rate', unit: 'mol·L⁻¹·s⁻¹' },
  { sym: String.raw`k_{\text{deg}}`, def: 'second messenger breakdown rate constant', unit: 's⁻¹' },
  { sym: String.raw`\tau`, def: 'transducer ratio, from Lesson 1', unit: 'ratio' },
  { sym: String.raw`\mathrm{SVR}`, def: 'systemic vascular resistance', unit: 'dyn·s·cm⁻⁵' },
]

const sections: LessonSection[] = [
  {
    id: 's1', num: '2.1', title: 'The G protein is a switch with a built-in timer',
    body: (
      <>
        <p>
          Lesson 1 treated the tissue as a black box that converted receptor stimulus into response with a transducer ratio{' '}
          <M t={String.raw`\tau`} />. This lesson opens the box. For the largest family of drug targets in anesthesia, the seven
          transmembrane or <Term>G protein-coupled receptors</Term>, the box contains a chain of four steps, and each one has
          consequences that can be read at the bedside.
        </p>
        <p>
          Agonist binding stabilizes a conformation in which the sixth transmembrane helix swings outward on the cytosolic face, opening
          a cleft that the G protein can enter <Cite r={R2.rasmussen2011} />. The receptor then acts as a guanine nucleotide exchange
          factor: it catalyzes the release of GDP from the alpha subunit and lets GTP, abundant in the cytosol, take its place
          <Cite r={RX.gilman1987} />. The activated heterotrimer separates into <M t={String.raw`G_{\alpha}`} />-GTP and{' '}
          <M t={String.raw`G_{\beta\gamma}`} />, each of which regulates its own effectors.
        </p>
        <p>
          Two features of this arrangement matter more than the names. First, it is <Term>catalytic</Term>. One occupied receptor
          activates many G proteins in succession, so the signal is amplified before it has gone anywhere. Second, it is{' '}
          <Term>self-terminating</Term>. The alpha subunit is itself a GTPase; it hydrolyzes its own bound GTP back to GDP and
          reassociates with <M t={String.raw`G_{\beta\gamma}`} />, switching itself off. The switch therefore has a timer, and the
          fraction of G protein in the active state at any moment is set by the balance of the two rates:
        </p>
        <Eq n="2.1" ruled t={String.raw`\frac{d[G^*]}{dt} = k_{\text{on}}\,\rho\,\big([G]_T - [G^*]\big) - k_{\text{off}}[G^*]`} />
        <p>
          where <M t={String.raw`\rho`} /> is the fractional occupancy from Eq. 1.2 and <M t={String.raw`k_{\text{off}}`} /> is the
          rate of GTP hydrolysis. At steady state the active fraction is{' '}
          <M t={String.raw`k_{\text{on}}\rho/(k_{\text{on}}\rho + k_{\text{off}})`} />, another saturating hyperbola. Cholera toxin and
          pertussis toxin are the classic probes of this step: cholera toxin blocks the GTPase activity of{' '}
          <M t={String.raw`G_{\alpha s}`} />, locking it on, which is why the secretory diarrhea it causes is unrelenting. Pertussis
          toxin works at the opposite end of the same cycle: it ADP-ribosylates <M t={String.raw`G_{\alpha i}`} /> so the receptor can
          no longer load it with GTP, which abolishes inhibitory signaling rather than prolonging it. Lesson 4 uses that as the test of
          whether an effect runs through G<sub>i</sub> at all <Cite r={RX.gilman1987} />.
        </p>
        <h3 className="sub">Amplification and saturation at every stage</h3>
        <p>
          The same structure repeats downstream. The active alpha subunit activates an effector enzyme, which synthesizes a second
          messenger, and that messenger is simultaneously being destroyed. The steady-state messenger concentration is
        </p>
        <Eq n="2.2" t={String.raw`[M]_{ss} = \frac{k_{\text{syn}}\,E}{k_{\text{deg}}}`} />
        <p>
          with <M t="E" /> the fractional activity of the effector. Eq. 2.2 states something clinically important in three symbols: a
          second messenger level can be raised either by increasing synthesis, which is what an agonist does, or by decreasing
          breakdown, which is what a phosphodiesterase inhibitor does. Section 2.4 returns to this.
        </p>
        <p>
          Because each stage saturates, and because the stages multiply, a small fractional occupancy produces a large fractional
          response. This is the mechanistic content of the receptor reserve that Lesson 1 described phenomenologically: the spare
          receptors are spare because the cascade below them amplifies.<Note>Hold this precisely, because it is easy to overstate.
          Composing one hyperbola with another gives a hyperbola again, positioned further left but with the same shape: amplification
          moves the curve, it does not steepen it. Any extra steepness has to come from cooperativity somewhere in the chain, and in
          these figures it comes from a Hill coefficient of 1.6 at the response stage.</Note>
        </p>
        <FigureCascades />
      </>
    ),
  },
  {
    id: 's2', num: '2.2', title: 'Gq in the vessel, Gs in the myocyte',
    body: (
      <>
        <p>
          Three alpha subunit families account for nearly all of the cardiovascular pharmacology in this lesson.{' '}
          <M t={String.raw`G_{\alpha q}`} /> activates phospholipase C beta, <M t={String.raw`G_{\alpha s}`} /> activates adenylyl
          cyclase, and <M t={String.raw`G_{\alpha i}`} /> inhibits it. Lesson 4 takes up <M t={String.raw`G_{\alpha i}`} /> in detail.
        </p>
        <h3 className="sub">The Gq pathway: α₁ and V₁</h3>
        <p>
          Phospholipase C cleaves the membrane lipid PIP<sub>2</sub> into two messengers. Inositol trisphosphate is water soluble, so it
          diffuses to the sarcoplasmic reticulum and opens its receptor channel, releasing stored calcium. Diacylglycerol stays in the
          membrane and activates protein kinase C. Calcium binds calmodulin, the complex activates myosin light-chain kinase, and
          phosphorylated myosin light chains allow cross-bridge cycling: the vessel constricts. Protein kinase C contributes by
          inhibiting myosin light-chain phosphatase, which keeps the chains phosphorylated at a given calcium level, the phenomenon
          called calcium sensitization.
        </p>
        <p>
          Note that the calcium for this response comes principally from an internal store rather than across the membrane. That is why
          α<sub>1</sub>-mediated vasoconstriction is not abolished by a dihydropyridine calcium channel blocker, and why vasopressin,
          which uses the same Gq machinery through the V<sub>1</sub> receptor, constricts by the same final mechanism while bypassing the
          adrenergic receptor entirely.
        </p>
        <h3 className="sub">The Gs pathway: β₁, β₂, and D₁</h3>
        <p>
          Adenylyl cyclase converts ATP to cyclic AMP, which binds the regulatory subunits of protein kinase A and frees its catalytic
          subunits. In the cardiac myocyte, protein kinase A phosphorylates at least three targets, and the three together explain the
          complete β<sub>1</sub> effect:
        </p>
        <ul className="bul">
          <li>The <b>L-type calcium channel</b>, which increases calcium entry per action potential and so increases the force of
            contraction. This is positive inotropy.</li>
          <li><b>Phospholamban</b>, whose phosphorylation relieves its inhibition of the sarcoplasmic reticulum calcium pump, so calcium
            is sequestered faster and the ventricle relaxes faster. This is positive lusitropy, and it is what allows filling to be
            preserved as rate rises.</li>
          <li><b>Troponin I</b>, whose phosphorylation lowers the calcium sensitivity of the myofilament, releasing calcium from troponin
            C sooner and further speeding relaxation.</li>
        </ul>
        <p>
          In the sinoatrial node the same cAMP acts more directly, binding the HCN channel that carries the funny current and steepening
          the slope of phase 4 depolarization, which raises rate. In vascular smooth muscle, by contrast, protein kinase A phosphorylates
          and inhibits myosin light-chain kinase, so the identical messenger relaxes the vessel. One second messenger, opposite effects,
          decided by which proteins the cell expresses.<Note>This is why β<sub>2</sub> stimulation dilates while β<sub>1</sub>{' '}
          stimulation strengthens, despite both coupling to Gs.</Note>
        </p>
        <Box n="2.1" kind="Model note" title="What the figures compute, and what they do not">
          <p>
            The pathway figures are driven by the small kinetic model described in Eq. 2.1 and Eq. 2.2: a receptor binding by mass
            action, a G protein with explicit on and off rates, an effector, and a messenger with synthesis and breakdown. The model is
            dimensionless. It is built to make four structural facts visible, namely that the G protein cycles, that each stage
            amplifies and saturates, that messenger level depends on breakdown as much as synthesis, and that an opposing pathway
            subtracts. It is not fitted to any tissue and its rates are not measured constants. Two simplifications are worth naming.
            The steepness of the response curves comes from a Hill coefficient of 1.6 applied at the response stage, not from the
            cascade architecture itself, since a chain of saturating steps shifts a curve without steepening it. And D₁ dilation is
            applied here as a fall in systemic resistance, whereas the real effect is confined to the renal and splanchnic beds; the
            figure has no regional circulation to put it in.
          </p>
        </Box>
      </>
    ),
  },
  {
    id: 's3', num: '2.3', title: 'Receptor profiles: reading a vasopressor from its targets',
    body: (
      <>
        <p>
          Every vasoactive agent in common use can be described as a vector of activities across six receptors. Once the cascade for each
          receptor is known, the hemodynamic consequence of an agent follows from its profile, with one complication: the body answers
          back. The review by Overgaard and Džavík sets out the same mapping from receptor profile to hemodynamic effect for the agents
          in this section, and is the best single reference for it <Cite r={R2.overgaard2008} />.
        </p>
        <p>
          The arterial pressure equation from Titrate Hemodynamics, <M t={String.raw`\mathrm{MAP}-\mathrm{CVP}=\mathrm{CO}\cdot\mathrm{SVR}`} />,
          supplies the bookkeeping. α<sub>1</sub> and V<sub>1</sub> raise resistance. β<sub>1</sub> raises cardiac output through both
          contractility and rate. β<sub>2</sub> and D<sub>1</sub> lower resistance. The baroreflex then responds to whatever pressure
          results by adjusting rate in the opposite direction, with a gain that general anesthesia blunts.
        </p>
        <p>
          Three familiar examples show how much work the reflex does. <b>Phenylephrine</b> has no β activity, so nothing acts directly
          on rate, yet it slows the heart: it raises pressure, and the reflex answers. <b>Isoproterenol</b> raises rate twice over, once directly at
          β<sub>1</sub> and again reflexly as β<sub>2</sub>-mediated vasodilation drops diastolic pressure. <b>Dobutamine</b> raises
          output while mildly lowering resistance, so the measured pressure may barely move even though the drug is working exactly as
          intended; judging it by pressure alone invites the conclusion that it has failed.
        </p>
        <FigureProfiles />
        <Worked n="2.2" title="Why epinephrine changes character with dose">
          <p>
            Epinephrine is potent at β<sub>1</sub>, β<sub>2</sub>, and α<sub>1</sub>. At low infusion rates the β effects predominate, so
            output rises and resistance falls: pressure may be unchanged or lower while the pulse pressure widens. At higher rates the
            α<sub>1</sub> effect overtakes the β<sub>2</sub> vasodilation, resistance rises, and the drug behaves as a vasopressor.
          </p>
          <p>
            The traditional explanation is that β receptors have the higher affinity, so they are engaged first as concentration climbs.
            The occupancy relation of Lesson 1 makes this precise: with a lower K<sub>A</sub> at β, the β curve lies to the left of the
            α curve, so the ratio of β to α occupancy is largest at low concentration and falls as both approach saturation. The
            practical reading is that the dose, not the drug, determines which profile the patient sees, and that the ranges overlap
            considerably between patients.
          </p>
        </Worked>
      </>
    ),
  },
  {
    id: 's4', num: '2.4', title: 'When the receptor fails: downregulation, acidosis, and the alternatives',
    body: (
      <>
        <p>
          A receptor is not a fixed quantity. Sustained agonist exposure drives phosphorylation by G protein-coupled receptor kinases,
          recruitment of beta-arrestin, uncoupling from the G protein, and finally internalization and degradation
          <Cite r={R2.lefkowitz2004} />. In chronic heart
          failure, where circulating catecholamines are persistently elevated, β-adrenergic receptor density in the failing ventricle
          falls to roughly half of normal, with the remaining receptors partly uncoupled <Cite r={R2.bristow1982} />. The loss is
          largely of the β<sub>1</sub> subtype, with β<sub>2</sub> relatively preserved, though that selectivity comes from later work
          than the density measurement cited here. By Eq. 1.4 this
          lowers <M t={String.raw`\tau`} />, so the dose-response curve to a β agonist shifts right and, once the reserve is spent,
          loses its maximum.
        </p>
        <p>
          This is the structural reason that escalating dobutamine in a chronically failing heart eventually stops helping. The answer is
          to enter the chain below the failure. Eq. 2.2 shows the way: inhibiting phosphodiesterase 3 reduces{' '}
          <M t={String.raw`k_{\text{deg}}`} />, which raises cAMP for any given rate of synthesis. Milrinone therefore produces
          inotropy without requiring a β receptor, and its effect adds to whatever β stimulation remains. Because vascular smooth muscle
          also uses cAMP, and uses it to relax, the same drug is a vasodilator: an <Term>inodilator</Term>, which raises output and lowers
          resistance, so the pressure response depends on which effect wins.
        </p>
        <FigureDownregulation />
        <p>
          A second failure mode is pharmacodynamic rather than regulatory. In severe acidosis the adrenergic receptors respond poorly to
          catecholamines, and in vasodilatory shock endogenous vasopressin is depleted relative to the degree of hypotension
          <Cite r={R2.landry1997} />. Vasopressin acts at V<sub>1</sub>, outside the adrenergic system entirely, so it retains effect in
          both settings and is the standard catecholamine-sparing addition in septic shock <Cite r={R2.russell2019} />.
        </p>
        <div className="tbl-wrap">
          <div className="tbl-cap">Table 2.1. Receptor, coupling, and cardiovascular consequence.</div>
          <table className="tbl">
            <thead>
              <tr><th>Receptor</th><th>G protein</th><th>Effector and messenger</th><th>Cardiovascular effect</th></tr>
            </thead>
            <tbody>
              <tr><td>α₁</td><td>Gq</td><td>PLCβ → IP₃, DAG → Ca²⁺</td><td>Vasoconstriction; slight positive inotropy</td></tr>
              <tr><td>α₂</td><td>Gi</td><td>Inhibits adenylyl cyclase; βγ at the terminal</td><td>Presynaptic: less norepinephrine release; central sympatholysis. Postsynaptic α₂B on vascular smooth muscle constricts (Lesson 4)</td></tr>
              <tr><td>β₁</td><td>Gs</td><td>Adenylyl cyclase → cAMP → PKA</td><td>Inotropy, lusitropy, chronotropy</td></tr>
              <tr><td>β₂</td><td>Gs</td><td>Adenylyl cyclase → cAMP → PKA</td><td>Vasodilation, bronchodilation</td></tr>
              <tr><td>D₁</td><td>Gs</td><td>Adenylyl cyclase → cAMP</td><td>Renal and splanchnic vasodilation</td></tr>
              <tr><td>V₁</td><td>Gq</td><td>PLCβ → IP₃ → Ca²⁺</td><td>Vasoconstriction, independent of adrenergic receptors</td></tr>
              <tr><td>PDE3</td><td>None</td><td>Slows cAMP breakdown</td><td>Inotropy with vasodilation; survives β downregulation</td></tr>
            </tbody>
          </table>
          <div className="tbl-note">
            The last row is not a receptor. It is included because the clinical reasoning that selects milrinone is the reasoning of this
            table: when the receptor has failed, act below it. Couplings and effects follow the standard references
            <Cite r={[RX.brunton2023, RX.flood2022, RX.kenakin2022]} />.
          </div>
        </div>
        <p>
          The next lesson leaves the G proteins for the receptors that are themselves ion channels, where the signal does not need a
          second messenger because the receptor and the effector are the same molecule.
        </p>
      </>
    ),
  },
]

const keyPoints = [
  <>The G protein is a catalytic, self-terminating switch: the receptor loads GTP onto <M t={String.raw`G_{\alpha}`} />, and the subunit's own GTPase hydrolyzes it to end the signal.</>,
  <>Each stage of a cascade amplifies and saturates, which is the mechanism underlying the receptor reserve described in Lesson 1.</>,
  <>Gq raises IP₃ and releases stored calcium, constricting vessels. Gs raises cAMP and activates PKA, which strengthens and speeds the myocyte but relaxes vascular smooth muscle.</>,
  <>A vasoactive drug is a profile across receptors, and its bedside effect is that profile plus the baroreflex answer to the pressure it produces.</>,
  <>Second messenger level follows <M t={String.raw`k_{\text{syn}}/k_{\text{deg}}`} />, so inhibiting phosphodiesterase raises cAMP without a receptor, which is why milrinone works despite β downregulation.</>,
  <>Vasopressin acts at V₁ outside the adrenergic system, so it retains effect when acidosis or receptor downregulation has blunted catecholamine response.</>,
]

const questions: QuestionData[] = [
  {
    id: 'rx2-switch',
    stem: <>What terminates signaling by an activated G protein alpha subunit?</>,
    options: [
      <>Dissociation of the agonist from the receptor.</>,
      <>Hydrolysis of bound GTP to GDP by the intrinsic GTPase activity of the alpha subunit.</>,
      <>Phosphorylation of the receptor by protein kinase A.</>,
      <>Breakdown of the second messenger by phosphodiesterase.</>,
    ],
    answer: 1,
    rationale: (
      <>
        The alpha subunit is a GTPase and switches itself off by hydrolyzing its own bound GTP, then reassociating with the beta-gamma
        dimer. A is insufficient: because activation is catalytic, G proteins already loaded with GTP keep signaling after the agonist
        leaves. C describes desensitization of the receptor, which reduces further activation but does not switch off a subunit that is
        already active. D terminates the messenger, one stage further down, and leaves the G protein itself active.
      </>
    ),
  },
  {
    id: 'rx2-phenyl',
    stem: <>A patient receives a phenylephrine infusion and the heart rate falls from 88 to 62. Phenylephrine has essentially no activity at β₁. What explains the bradycardia?</>,
    options: [
      <>Direct α₁-mediated slowing of the sinoatrial node.</>,
      <>Partial agonism at the muscarinic receptor.</>,
      <>A baroreflex response to the rise in arterial pressure.</>,
      <>Reduced coronary perfusion lowering sinoatrial node automaticity.</>,
    ],
    answer: 2,
    rationale: (
      <>
        Phenylephrine raises resistance and therefore pressure; the baroreceptors sense the rise, sympathetic outflow is withdrawn and
        vagal tone increases, and rate falls. The effect is reflex, not direct, which is why it is blunted when the reflex is impaired by
        anesthesia, autonomic neuropathy, or a transplanted heart. A invents an action the drug does not have. B is wrong, as
        phenylephrine has no muscarinic activity. D has the direction backwards, since raising diastolic pressure tends to improve
        coronary perfusion.
      </>
    ),
  },
  {
    id: 'rx2-milrinone',
    stem: <>A patient with chronic systolic heart failure is on a high-dose dobutamine infusion with a diminishing response. Why might milrinone succeed where more dobutamine does not?</>,
    options: [
      <>Milrinone has higher affinity for the β₁ receptor than dobutamine.</>,
      <>Milrinone raises cAMP by inhibiting its breakdown, a step below the downregulated receptor.</>,
      <>Milrinone increases β₁ receptor density within minutes.</>,
      <>Milrinone acts at the α₁ receptor, which is not downregulated in heart failure.</>,
    ],
    answer: 1,
    rationale: (
      <>
        Chronic catecholamine exposure lowers β₁ density and uncouples the surviving receptors, so an agonist entering at the top of the
        chain loses both potency and maximum. Milrinone inhibits phosphodiesterase 3, lowering{' '}
        <M t={String.raw`k_{\text{deg}}`} /> in Eq. 2.2, so cAMP rises for any given synthesis rate and the effect does not require an
        intact receptor. A is false, since milrinone has no meaningful β affinity. C misstates the time course and direction, as receptor
        recovery takes days and is not a property of milrinone. D names the wrong receptor; milrinone is not an α agonist, and its
        vascular effect is dilation.
      </>
    ),
  },
  {
    id: 'rx2-camp',
    stem: <>Cyclic AMP strengthens contraction in a cardiac myocyte but relaxes vascular smooth muscle. What accounts for the opposite effects of the same second messenger?</>,
    options: [
      <>The two cells couple the β receptor to different G proteins.</>,
      <>cAMP is produced by a different cyclase isoform in each tissue.</>,
      <>Protein kinase A phosphorylates different substrates in each cell: calcium-handling proteins in the myocyte, myosin light-chain kinase in the vessel.</>,
      <>Vascular smooth muscle lacks protein kinase A and uses an alternative effector.</>,
    ],
    answer: 2,
    rationale: (
      <>
        The messenger and the kinase are the same; the substrates differ. In the myocyte, protein kinase A phosphorylates the L-type
        calcium channel, phospholamban, and troponin I, which raises force and speeds relaxation. In vascular smooth muscle it
        phosphorylates and inhibits myosin light-chain kinase, so cross-bridge cycling falls and the vessel relaxes. A is incorrect, as
        both β₁ and β₂ couple to Gs. B is a real difference between isoforms but is not what reverses the sign of the response. D is
        false, since vascular smooth muscle expresses protein kinase A.
      </>
    ),
  },
  {
    id: 'rx2-vaso',
    stem: <>In septic shock with severe acidosis, norepinephrine is producing less effect than expected. Adding vasopressin often restores pressure. Which statement best explains this?</>,
    options: [
      <>Vasopressin is a more potent α₁ agonist than norepinephrine.</>,
      <>Vasopressin corrects the acidosis, restoring adrenergic responsiveness.</>,
      <>Vasopressin constricts through the V₁ receptor and Gq, a pathway outside the adrenergic system, and endogenous vasopressin is relatively deficient in vasodilatory shock.</>,
      <>Vasopressin blocks nitric oxide synthase, which is the sole mechanism of vasodilation in sepsis.</>,
    ],
    answer: 2,
    rationale: (
      <>
        Vasopressin acts at V₁, which couples to Gq and constricts by releasing stored calcium, so it does not depend on adrenergic
        receptors whose responsiveness acidosis has blunted; and relative vasopressin deficiency in vasodilatory shock means replacement
        has a disproportionate effect. A is wrong because vasopressin has no α₁ activity. B is false, as vasopressin does not treat
        acidosis. D overstates a secondary mechanism and wrongly calls nitric oxide the sole pathway; the principal reason is the
        independent receptor.
      </>
    ),
  },
]

export default function Lesson2() {
  return (
    <LessonPage
      course={RECEPTORS}
      meta={META}
      objectives={objectives}
      notation={notation}
      sections={sections}
      keyPoints={keyPoints}
      questions={questions}
      refs={L2_REFS}
    />
  )
}
