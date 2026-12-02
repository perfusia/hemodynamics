import { LessonPage, type LessonSection, type NotationRow } from '@/ui/Lesson'
import { RECEPTORS, LESSONS } from '@/receptors/registry'
import { Eq, M } from '@/ui/Math'
import { Box, Note, Term, Worked } from '@/ui/Prose'
import { Cite } from '@/ui/Cite'
import type { QuestionData } from '@/ui/Question'
import { R4, L4_REFS } from './refs'
import { RX } from '@/receptors/content/refs'
import { FigureCO2, FigureSynapse } from './figures'

const META = LESSONS[3]

const objectives = [
  <>Describe the Gi/Go cycle and explain why the beta-gamma dimer is a signal in its own right rather than a by-product.</>,
  <>Predict the effect of Gi activation on cAMP, on presynaptic calcium entry, on transmitter release, and on the postsynaptic membrane potential.</>,
  <>Locate the actions of the mu opioid receptor that produce analgesia, reward, and respiratory depression, and name the effector responsible at each site.</>,
  <>Read the carbon dioxide ventilatory response curve, and explain opioid-induced respiratory depression as a change in slope and apnoeic threshold rather than a simple fall in ventilation.</>,
  <>Account for the sedation, analgesia, and biphasic cardiovascular response of dexmedetomidine from the location of its receptors.</>,
]

const notation: NotationRow[] = [
  { sym: String.raw`g`, def: 'fraction of G protein in the GTP-bound state', unit: 'ratio' },
  { sym: String.raw`g_{Ca}`, def: 'presynaptic calcium conductance, relative to control', unit: 'ratio' },
  { sym: String.raw`P_r`, def: 'transmitter release probability, relative to control', unit: 'ratio' },
  { sym: String.raw`g_K`, def: 'GIRK potassium conductance, relative to the resting leak', unit: 'ratio' },
  { sym: String.raw`V_m`, def: 'postsynaptic membrane potential', unit: 'mV' },
  { sym: String.raw`E_K`, def: 'potassium equilibrium potential', unit: 'mV' },
  { sym: String.raw`S`, def: 'slope of the ventilatory response to carbon dioxide', unit: 'L·min⁻¹·mmHg⁻¹' },
  { sym: String.raw`B`, def: 'extrapolated x-intercept of the response line', unit: 'mmHg' },
]

const sections: LessonSection[] = [
  {
    id: 's1', num: '4.1', title: 'The inhibitory cascade: one alpha subunit, two signals',
    body: (
      <>
        <p>
          Lesson 2 followed the stimulatory pathway: an agonist occupies a receptor, the receptor catalyzes the exchange of GDP for GTP
          on the alpha subunit of G<sub>s</sub>, and α<sub>s</sub>-GTP activates adenylyl cyclase. The inhibitory families reverse the
          sign of that last step and, more importantly, add a second output.<Note>The clinical pharmacology of the agents in this
          lesson is set out at length in the standard texts <Cite r={[RX.brunton2023, RX.flood2022]} />; what follows is the
          mechanism underneath it.</Note> Activation is identical in form, and the active fraction of
          G protein is set by the same balance of a receptor-driven exchange rate against the intrinsic GTPase that switches it off:
        </p>
        <Eq n="4.1" ruled t={String.raw`g = \frac{k_{\text{on}}\,\rho}{k_{\text{on}}\,\rho + k_{\text{off}}}`} />
        <p>
          where <M t={String.raw`\rho`} /> is fractional occupancy from Lesson 1. What differs is what the pieces do once they separate.
        </p>
        <h3 className="sub">The alpha subunit: less cAMP</h3>
        <p>
          α<sub>i</sub>-GTP binds adenylyl cyclase and inhibits it, so cAMP falls and protein kinase A activity falls with it. This arm
          has an important conditional quality that is easy to miss: inhibiting an enzyme only shows an effect in proportion to how
          active that enzyme already is. Against a quiet cyclase there is little to inhibit, and the fall is small. Against a cyclase
          being driven by a G<sub>s</sub>-coupled receptor, the same inhibition is large.<Note>This is why the cardiac effects of
          adenosine or of vagal stimulation are far more striking in a heart already exposed to a beta agonist, and why the Gi arm is
          usually described as modulating rather than initiating.</Note>
        </p>
        <h3 className="sub">The beta-gamma dimer: the fast arm</h3>
        <p>
          The βγ dimer that is released alongside α<sub>i</sub> is not a spent component waiting to recombine. The cycle that liberates
          it was worked out first <Cite r={RX.gilman1987} />, and the dimer was then shown to be a signaling molecule in its own right,
          which at the synapse does most of the clinically visible work. It acts in two ways, both
          of them <Term>membrane-delimited</Term>, meaning they require no diffusible second messenger and are therefore fast and
          spatially local:
        </p>
        <ul className="bul">
          <li>
            βγ binds G protein-coupled inwardly rectifying potassium channels (GIRK, the Kir3 family) and opens them{' '}
            <Cite r={R4.logothetis1987} />. Potassium leaves the cell, and the membrane moves toward <M t="E_K" />, near −90 mV.
            Enkephalin was shown to open exactly this conductance in central neurons <Cite r={R4.williams1982} />.
          </li>
          <li>
            βγ binds the N-type and P/Q-type voltage-gated calcium channels of the presynaptic terminal and makes them gate reluctantly,
            so that an arriving action potential admits less calcium <Cite r={R4.ikeda1996} />.
          </li>
        </ul>
        <p>
          The second of these is amplified by a nonlinearity that is worth committing to memory. Several calcium ions must bind the
          release sensor cooperatively before a vesicle fuses, so release depends on calcium raised to a power of roughly four. What
          Dodge and Rahamimoff actually measured was the relation between <i>extracellular</i> calcium concentration and endplate
          potential amplitude <Cite r={R4.dodge1967} />; writing the same exponent on calcium current, as below, carries the
          cooperativity over to the quantity a presynaptic receptor controls, which is a reasonable step but a step:
        </p>
        <Eq n="4.2" ruled t={String.raw`P_r \;\propto\; \left(g_{Ca}\right)^{n}, \qquad n \approx 4`} />
        <p>
          A 30% reduction in calcium current therefore leaves release at about <M t={String.raw`0.7^4 \approx 0.24`} /> of control, a
          fall of roughly three quarters rather than of 30%. Presynaptic inhibition is powerful out of proportion to the size of the
          change in calcium that produces it.
        </p>
        <h3 className="sub">The postsynaptic consequence</h3>
        <p>
          On the far side of the cleft the two arms converge. The postsynaptic cell is held depolarized by ongoing excitatory
          transmission, and its potential is the average of the equilibrium potentials of its open conductances, each weighted by how
          large that conductance is:
        </p>
        <Eq n="4.3" t={String.raw`V_m = \frac{g_{\text{leak}}E_{\text{leak}} + g_K E_K + g_E E_E}{g_{\text{leak}} + g_K + g_E}`} />
        <p>
          Opioid or alpha-2 agonism reduces <M t="g_E" /> by reducing release, and raises <M t="g_K" /> by opening GIRK. Both terms push{' '}
          <M t="V_m" /> away from threshold, which is why these drugs silence a synapse so effectively.
        </p>
        <FigureSynapse />
        <Box n="4.1" kind="Mechanistic probe" title="Pertussis toxin names the family">
          <p>
            Pertussis toxin ADP-ribosylates a cysteine near the carboxyl terminus of α<sub>i</sub> and α<sub>o</sub>, which locks the
            subunit in its GDP-bound form so that the receptor can no longer catalyze exchange. Every downstream effect disappears, both
            the cAMP arm and the βγ arm, while G<sub>q</sub> and G<sub>s</sub> signaling continues untouched. When a laboratory reports
            that an effect is pertussis toxin-sensitive, it is reporting that the receptor couples to G<sub>i</sub> or G<sub>o</sub>.
          </p>
        </Box>
      </>
    ),
  },
  {
    id: 's2', num: '4.2', title: 'The mu opioid receptor',
    body: (
      <>
        <p>
          The mu receptor is G<sub>i</sub>/G<sub>o</sub>-coupled and widely expressed, and almost every opioid effect, wanted and
          unwanted, is the cascade of Section 4.1 running in a different place. The receptor decides where; the G protein decides what.
        </p>
        <h3 className="sub">Analgesia</h3>
        <p>
          At the first synapse of the pain pathway, in the dorsal horn, mu receptors sit on both sides. Presynaptically, on the terminal
          of the primary afferent, they reduce calcium entry and so reduce the release of glutamate and substance P. Postsynaptically, on
          the projection neuron, they open GIRK and hyperpolarize it. The signal is attenuated on the way in and the cell that would
          carry it onward is made harder to fire.
        </p>
        <p>
          A second, descending component acts from the periaqueductal gray and the rostral ventromedial medulla. Here the mechanism is{' '}
          <Term>disinhibition</Term>: mu receptors on inhibitory interneurons silence them, which releases the descending pathway from
          restraint and increases inhibitory output onto the dorsal horn. The same trick in the ventral tegmental area is the basis of
          reward. Mu receptors on GABAergic interneurons hyperpolarize those cells, the dopaminergic neurons they were restraining fire
          more, and dopamine release in the nucleus accumbens rises. Inhibiting an inhibitor is excitation, and it is worth noticing that
          a purely inhibitory cascade can produce an excitatory outcome by this route.
        </p>
        <h3 className="sub">Respiratory depression</h3>
        <p>
          Mu receptors in the pre-Bötzinger complex, which generates respiratory rhythm, and on the central chemoreceptors of the
          retrotrapezoid nucleus, reduce both the rhythm and the sensitivity of the system that sets it{' '}
          <Cite r={[R4.pattinson2008, R4.dahan2010]} />. The clinically useful way to state the result is not that opioids reduce
          ventilation but that they reduce the <Term>ventilatory response to carbon dioxide</Term>. Across the physiological range that
          response is close to a straight line, conventionally measured by rebreathing <Cite r={R4.read1967} />:
        </p>
        <Eq n="4.4" ruled t={String.raw`\dot V_E = S\,(\mathrm{Pa_{CO_2}} - B)`} />
        <p>
          with a slope <M t="S" /> of roughly 2 to 3 L·min⁻¹·mmHg⁻¹ in a healthy adult, though the range across individuals is wide,
          something like 1 to 6, so treat 2.5 as a representative figure and not a constant. <M t="B" /> is the extrapolated
          x-intercept, a few millimetres of mercury below the resting arterial tension. An opioid flattens <M t="S" /> and moves{' '}
          <M t="B" /> to the right, and the second of those changes is the dangerous one.
        </p>
        <p>
          <M t="B" /> is worth a word of care, because it is routinely treated as the <Term>apnoeic threshold</Term>, the tension below
          which rhythmic breathing stops. It is not the same thing. <M t="B" /> is an extrapolation past the end of the measured data:
          a rebreathing study records the rising limb, and the line is then extended to where it would cross zero
          ventilation.<Note>An awake subject does not stop breathing on reaching that extrapolated tension, because wakefulness itself
          supplies a drive that owes nothing to chemoreception. The apnoeic threshold is a property of the sleeping or anaesthetised
          state, and measuring it requires taking the subject there.</Note> The measured apnoeic threshold sits only about 2 to
          5 mmHg below the eupnoeic tension and depends on the state of arousal. So <M t="B" /> is best read as an estimate of the
          apnoeic threshold in a sedated patient, and it is the direction it moves, rather than its exact value, that matters at the
          bedside.
        </p>
        <FigureCO2 />
        <Worked n="4.2" title="Why the patient looks as though they are breathing adequately">
          <p>
            Carbon dioxide output is roughly constant, so arterial tension and alveolar ventilation lie on a hyperbola. In minute
            ventilation terms, with a dead-space fraction near 0.3 and an output near 200 mL·min⁻¹, the product{' '}
            <M t={String.raw`\dot V_E \times \mathrm{Pa_{CO_2}}`} /> is near 247. The working point is where this hyperbola crosses the
            response line of Eq. 4.4.
          </p>
          <p>
            Untreated, with <M t="S = 2.5" /> and <M t="B = 37.6" />, the crossing lies at a tension of 40.1 mmHg and a ventilation of
            6.2 L·min⁻¹. Suppress the slope to 0.7, a little over a quarter of control, and move the intercept to 47.6 mmHg, and the
            crossing moves to 54.1 mmHg with a ventilation of 4.6 L·min⁻¹. Ventilation has fallen by about a quarter while the arterial
            tension has risen by 14 mmHg. A respiratory rate that looks acceptable at the bedside is therefore entirely compatible with
            marked hypercapnia, which is the argument for capnography rather than observation.
          </p>
        </Worked>
        <Box n="4.2" kind="Clinical correlate" title="Do not normalize the carbon dioxide you cannot afford to lose">
          <p>
            If an opioid has pushed the intercept out to 48 mmHg in a sedated patient, then a patient sitting at 52 mmHg is breathing on
            a margin of about 4 mmHg. Assisting their ventilation down to a textbook 40 mmHg removes the only remaining stimulus and
            produces apnoea, and the same arithmetic explains why a patient who was breathing in the recovery room stops when a second
            depressant is added. Sedative-hypnotics flatten the slope by a separate mechanism, and the penalty they add grows with the
            opioid already present, so the combination is more than additive in practice. Add the benzodiazepine in Figure 4.2 at a low
            opioid dose and then at a high one, and compare how much each addition costs.
          </p>
        </Box>
        <h3 className="sub">Tolerance, dependence, and the question of bias</h3>
        <p>
          Sustained agonism drives receptor regulation. G protein-coupled receptor kinases phosphorylate the receptor's intracellular
          tail, beta-arrestin is recruited, and the receptor is both uncoupled from its G protein and internalized. Separately, the
          cell compensates for chronically low cAMP by upregulating adenylyl cyclase, so that abrupt removal of the agonist produces a
          cAMP overshoot. That overshoot, in locus coeruleus neurons among others, is a cellular correlate of the autonomic storm of
          withdrawal, and it explains why withdrawal looks like the opposite of the drug rather than merely its absence.
        </p>
        <p>
          Whether the two arms of mu signaling can be separated pharmacologically is an open question rather than settled doctrine.
          Early work in beta-arrestin-2 knockout mice reported preserved analgesia with less respiratory depression{' '}
          <Cite r={R4.raehal2005} />, which motivated a search for G protein-biased agonists. More recent work has not reproduced that
          dissociation, finding morphine-induced respiratory depression intact in animals lacking beta-arrestin-2{' '}
          <Cite r={R4.kliewer2020} />, and an alternative reading is that the apparent advantage of biased ligands reflects low
          intrinsic efficacy rather than bias as such. Oliceridine is licensed, and its clinical advantage over conventional agonists is
          modest and contested. The honest position for now is that the hypothesis is interesting, the mechanism is unresolved, and no
          mu agonist should be assumed to be safe at the airway.
        </p>
      </>
    ),
  },
  {
    id: 's3', num: '4.3', title: 'Alpha-2 agonists',
    body: (
      <>
        <p>
          The alpha-2 adrenergic receptor is also G<sub>i</sub>-coupled, and its classical role is negative feedback. Alpha-2 receptors
          on noradrenergic nerve terminals act as <Term>autoreceptors</Term>: released noradrenaline binds back onto the terminal that
          released it, βγ closes the calcium channels there, and further release falls. A drug that occupies these receptors imposes that
          brake continuously.
        </p>
        <h3 className="sub">Sedation at the locus coeruleus</h3>
        <p>
          The locus coeruleus is the principal source of noradrenaline for the cortex and a central node in arousal. Its neurons carry
          α<sub>2A</sub> receptors, and hyperpolarizing them reduces cortical noradrenergic tone. Microinjection work localized the
          hypnotic action of dexmedetomidine to this nucleus <Cite r={R4.correasales1992} />, and later work showed that the effect is
          not a direct cortical depression but a convergence on the endogenous sleep-promoting pathway, with disinhibition of the
          ventrolateral preoptic nucleus <Cite r={R4.nelson2003} />. The evidence for that convergence is largely from animal work, so
          hold it as the best current account rather than a settled one.
        </p>
        <p>
          That mechanism explains the clinical character of the sedation. Because the drug recruits a physiological non-REM sleep
          pathway rather than potentiating inhibition across the entire cortex, the patient is rousable, can follow commands when
          stimulated, and returns to sedation when left alone. The contrast with a GABA<sub>A</sub>-mediated hypnotic such as propofol,
          whose effect is a global increase in inhibitory conductance, is a difference in mechanism and not only in depth. Arousability
          is not unconditional, though: push the dose far enough and the patient stops responding, so read this as a difference in the
          character of the sedation at comparable depth rather than as a drug that cannot obtund.
        </p>
        <h3 className="sub">Analgesia and the cardiovascular response</h3>
        <p>
          Alpha-2 receptors in the dorsal horn do to the pain synapse what mu receptors do, which is the basis of the opioid-sparing
          effect of clonidine and dexmedetomidine and of their use as neuraxial adjuncts. The cardiovascular response, by contrast, is
          the clearest demonstration in this lesson that the receptor's location determines the sign of the effect. A loading dose
          produces a transient rise in blood pressure, because α<sub>2B</sub> receptors on vascular smooth muscle are postsynaptic and
          cause vasoconstriction, with a reflex fall in heart rate. As the central effect establishes itself, sympathetic outflow falls
          and the picture becomes bradycardia and hypotension <Cite r={R4.ebert2000} />.
        </p>
        <p>
          Clonidine and dexmedetomidine differ chiefly in selectivity, with ratios of alpha-2 to alpha-1 activity of roughly 200 to 1
          and 1600 to 1 respectively <Cite r={RX.flood2022} />. The practical consequence of the higher selectivity is a more reliable
          sedative effect at doses that do not recruit alpha-1 vasoconstriction, and a shorter context-sensitive profile suited to
          infusion.
        </p>
        <p>
          One property deserves emphasis because it is examined and because it is clinically load-bearing: alpha-2 agonists do not
          produce the characteristic opioid depression of the carbon dioxide response. In the crossover study that established this,
          dexmedetomidine and remifentanil were given to healthy volunteers at sedating doses, and where remifentanil depressed
          ventilation and produced apnoea, dexmedetomidine did not; respiratory rate rose and the apnoea-hypopnoea index fell{' '}
          <Cite r={R4.hsu2004} />. The difference lies in where each receptor is expressed rather than in the G protein they share,
          although the respiratory sparing of the alpha-2 agonists is better established as a clinical observation than as a settled
          account of receptor distribution in the brainstem.
        </p>
        <p>
          Sparing is not immunity, and the qualifications matter more than the headline for anyone who will sedate a patient whose
          airway is not secured. Dexmedetomidine produces a dose-dependent rise in arterial carbon dioxide, it increases upper-airway
          collapsibility so that obstruction rather than central depression becomes the failure mode, and the hypoxic ventilatory
          response is blunted even where the hypercapnic one is preserved. Most importantly, the sparing does not survive
          company.<Note>Given alongside an opioid, dexmedetomidine potentiates opioid-induced respiratory depression rather than
          offsetting it. The sedation is also arousable, which can make a patient look safer on examination than their gas exchange
          is.</Note> Read the property as a favourable profile that still requires monitoring, not as a drug that cannot obstruct or
          hypoventilate.
        </p>
      </>
    ),
  },
  {
    id: 's4', num: '4.4', title: 'One machine, three bedside effects',
    body: (
      <>
        <p>
          Three of the drug classes used most often in critical care share a single transduction mechanism and differ almost entirely in
          where the receptor is expressed and which of the two arms predominates there.
        </p>
        <div className="tbl-wrap">
          <div className="tbl-cap">Table 4.1. Gi/Go-coupled targets in anesthesia and critical care.</div>
          <table className="tbl">
            <thead>
              <tr><th>Receptor</th><th>Representative drug</th><th>Dominant effector</th><th>Principal site</th><th>Characteristic hazard</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>μ opioid</td><td>Fentanyl, morphine</td>
                <td>βγ at both calcium channels and GIRK</td>
                <td>Dorsal horn, PAG and RVM, VTA, pre-Bötzinger complex</td>
                <td>Reduced slope and raised apnoeic threshold</td>
              </tr>
              <tr>
                <td>α<sub>2</sub> adrenergic</td><td>Dexmedetomidine, clonidine</td>
                <td>βγ at presynaptic calcium channels and GIRK</td>
                <td>Locus coeruleus, noradrenergic terminals, dorsal horn</td>
                <td>Bradycardia and hypotension from sympatholysis</td>
              </tr>
              <tr>
                <td>GABA<sub>B</sub></td><td>Baclofen</td>
                <td>GIRK postsynaptically, calcium channels presynaptically</td>
                <td>Spinal interneurons</td>
                <td>Abrupt withdrawal after intrathecal use</td>
              </tr>
            </tbody>
          </table>
          <div className="tbl-note">
            GABA<sub>B</sub> is included to make the point that a metabotropic GABA receptor has nothing mechanistically in common with
            the GABA<sub>A</sub> channel of Lesson 3 beyond its ligand. One is a Gi-coupled receptor producing a slow inhibitory
            potential; the other is a chloride channel producing a fast one.
          </div>
        </div>
        <p>
          Reading the table in the other direction is a useful examination habit. If a drug produces sedation, analgesia, bradycardia, or
          reduced transmitter release, ask first whether it is working through G<sub>i</sub>, and if so, which of the two arms the effect
          requires. A cAMP-mediated effect will be slow, diffusible, and conditional on background cyclase activity. A βγ-mediated effect
          will be fast, local, and visible as a change in a conductance.
        </p>
      </>
    ),
  },
]

const keyPoints = [
  <>Gi/Go activation releases two signals: α<sub>i</sub>-GTP, which inhibits adenylyl cyclase, and free βγ, which opens GIRK channels and closes N- and P/Q-type calcium channels.</>,
  <>The βγ actions are membrane-delimited, so they are fast and local, while the cAMP arm is slower, diffusible, and only evident against an active cyclase.</>,
  <>Transmitter release varies with roughly the fourth power of calcium entry, so modest presynaptic inhibition produces a large fall in release.</>,
  <>Pertussis toxin locks α<sub>i</sub> and α<sub>o</sub> in the GDP-bound state and abolishes both arms, which makes it the standard test for Gi/Go coupling.</>,
  <>Opioid respiratory depression is a reduction in the slope of the carbon dioxide response and a rightward shift of the apnoeic threshold, so hypercapnia develops with ventilation only modestly reduced.</>,
  <>Dexmedetomidine acts at the locus coeruleus and converges on an endogenous non-REM pathway, which is why its sedation is rousable; its cardiovascular response is biphasic because α<sub>2B</sub> receptors on vessels are reached before central sympatholysis takes over.</>,
]

const questions: QuestionData[] = [
  {
    id: 'rx4-cooperativity',
    stem: <>An opioid reduces presynaptic calcium current by 30%. Transmitter release falls to roughly a quarter of control. What accounts for the disproportion?</>,
    options: [
      <>Release depends on calcium entry raised to a power of roughly four, so small changes in calcium are amplified.</>,
      <>The remaining calcium is buffered by calmodulin before it can reach the release sensor.</>,
      <>The fall in cAMP independently blocks vesicle docking.</>,
      <>Receptor reserve at the presynaptic terminal magnifies the effect of partial occupancy.</>,
    ],
    answer: 0,
    rationale: (
      <>
        Several calcium ions must bind the release sensor cooperatively, so <M t={String.raw`P_r \propto (g_{Ca})^4`} /> and a fall to 70%
        of control gives <M t={String.raw`0.7^4 \approx 0.24`} />, a reduction of roughly three quarters. B invents a buffering step that
        does not carry the quantitative relationship. C is the wrong arm: the cAMP effect is slower and modulatory, and the figure in this
        lesson separates the two. D confuses a property of the receptor-to-response step with the calcium-to-release step; receptor
        reserve would shift the dose-response curve, not create a fourth-power dependence.
      </>
    ),
  },
  {
    id: 'rx4-ptx',
    stem: <>In a neuron pretreated with pertussis toxin, neither an opioid nor dexmedetomidine produces hyperpolarization, but an α₁ agonist still produces its usual response. What is the explanation?</>,
    options: [
      <>Pertussis toxin blocks GIRK channels directly, and the α₁ response does not require them.</>,
      <>Pertussis toxin ADP-ribosylates α<sub>i</sub> and α<sub>o</sub>, locking them in the GDP-bound state, while G<sub>q</sub> coupling is unaffected.</>,
      <>Pertussis toxin is a competitive antagonist at both the mu and the α₂ receptor.</>,
      <>The toxin depletes intracellular cAMP, which is required for Gi signaling but not for Gq signaling.</>,
    ],
    answer: 1,
    rationale: (
      <>
        The toxin modifies a cysteine near the carboxyl terminus of α<sub>i</sub> and α<sub>o</sub> so the receptor can no longer
        catalyze GDP-GTP exchange, and both the cAMP arm and the βγ arm fail. An α₁ receptor couples to G<sub>q</sub>, which is not a
        substrate, so that response persists. A names the wrong target, since GIRK is unaffected and the toxin's action is on the G
        protein. C is wrong because the toxin does not bind either receptor's orthosteric site, which is also why no concentration of
        agonist surmounts it. D inverts the logic: Gi signaling lowers cAMP rather than requiring it.
      </>
    ),
  },
  {
    id: 'rx4-apnoeic',
    stem: <>A postoperative patient given a substantial opioid dose has a PaCO₂ of 52 mmHg and is breathing. Using the carbon dioxide response curve, what is the greatest hazard in assisting their ventilation down to 40 mmHg?</>,
    options: [
      <>Hypocapnic cerebral vasoconstriction will reduce cerebral blood flow.</>,
      <>The opioid will be redistributed more rapidly, deepening sedation.</>,
      <>The apnoeic threshold has moved above 40 mmHg, so removing the hypercapnia removes the stimulus to breathe and produces apnoea.</>,
      <>Alkalosis will shift the oxyhaemoglobin curve and impair tissue oxygen delivery.</>,
    ],
    answer: 2,
    rationale: (
      <>
        An opioid shifts the intercept <M t="B" /> of Eq. 4.4 to the right, and <M t="B" /> approximates the tension below which rhythmic
        breathing ceases. If it now lies near 48 mmHg, a patient at 52 mmHg is breathing on a narrow margin, and normalizing the tension
        takes them below threshold. A and D describe real consequences of hypocapnia, but they are slower and far less immediately
        dangerous than apnoea in a patient who may not be monitored. B is pharmacokinetically confused, since ventilation does not
        meaningfully accelerate redistribution of a lipophilic opioid.
      </>
    ),
  },
  {
    id: 'rx4-dex-sedation',
    stem: <>Why is sedation produced by dexmedetomidine typically rousable, while sedation produced by propofol at a comparable clinical depth is not?</>,
    options: [
      <>Dexmedetomidine has a shorter context-sensitive half-time, so the effect is always lighter.</>,
      <>Dexmedetomidine acts at α<sub>2A</sub> receptors in the locus coeruleus and recruits an endogenous non-REM sleep pathway, whereas propofol increases inhibitory conductance across the cortex.</>,
      <>Propofol is a full agonist at GABA<sub>A</sub> while dexmedetomidine is a partial agonist at the same receptor.</>,
      <>Dexmedetomidine produces analgesia, and the apparent arousability reflects the absence of pain.</>,
    ],
    answer: 1,
    rationale: (
      <>
        The difference is mechanistic rather than a matter of kinetics: hyperpolarizing the locus coeruleus reduces cortical
        noradrenergic tone and disinhibits the ventrolateral preoptic nucleus, engaging a physiological sleep pathway that an external
        stimulus can override. Propofol potentiates GABA<sub>A</sub> chloride conductance throughout the cortex, which no stimulus can
        override, at least until the dose is pushed well past the sedative range. A confuses pharmacokinetics with the character of the
        sedation. C is simply wrong about the target, since
        dexmedetomidine does not act at GABA<sub>A</sub> at all. D mistakes a contributing comfort effect for the arousability itself,
        which is seen in patients without pain.
      </>
    ),
  },
  {
    id: 'rx4-biphasic',
    stem: <>A dexmedetomidine loading dose is given rapidly and the blood pressure rises transiently before falling. Which sequence explains this?</>,
    options: [
      <>Reflex tachycardia from venodilation, followed by direct myocardial depression.</>,
      <>Histamine release, followed by central sympatholysis.</>,
      <>Peripheral postsynaptic α<sub>2B</sub> vasoconstriction at high plasma concentration, followed by the central sympatholytic effect as it predominates.</>,
      <>Partial α<sub>1</sub> agonism at low concentration, followed by α<sub>1</sub> antagonism at higher concentration.</>,
    ],
    answer: 2,
    rationale: (
      <>
        A rapid load transiently exposes vascular α<sub>2B</sub> receptors, which are postsynaptic and vasoconstrictor, to a high
        concentration, so pressure rises and the baroreflex slows the heart; as the central effect establishes itself sympathetic outflow
        falls and bradycardia with hypotension dominates. A has the heart rate direction wrong and invokes myocardial depression that
        dexmedetomidine does not produce. B is the mechanism of a different class of drug and is not a feature of dexmedetomidine. D
        misstates the pharmacology, since the drug is highly alpha-2 selective and does not switch from agonism to antagonism at alpha-1.
      </>
    ),
  },
]

export default function Lesson4() {
  return (
    <LessonPage
      course={RECEPTORS}
      meta={META}
      objectives={objectives}
      notation={notation}
      sections={sections}
      keyPoints={keyPoints}
      questions={questions}
      refs={L4_REFS}
    />
  )
}
