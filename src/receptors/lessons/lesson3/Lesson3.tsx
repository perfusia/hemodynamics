import { LessonPage, type LessonSection, type NotationRow } from '@/ui/Lesson'
import { RECEPTORS, LESSONS } from '@/receptors/registry'
import { Eq, M } from '@/ui/Math'
import { Box, Note, Term, Worked } from '@/ui/Prose'
import { Cite } from '@/ui/Cite'
import type { QuestionData } from '@/ui/Question'
import { R3, L3_REFS } from './refs'
import { RX } from '@/receptors/content/refs'
import { FigureGaba, FigureNmda, FigureNmj } from './figures'

const META = LESSONS[2]

const objectives = [
  <>Derive the Nernst potential for chloride and explain why opening a chloride channel inhibits a mature neuron but excites an immature one.</>,
  <>Distinguish the mechanisms by which benzodiazepines, barbiturates, propofol, and etomidate potentiate GABA-A, and explain which of them has a ceiling and why.</>,
  <>State the three conditions the NMDA receptor requires, and explain why ketamine's block is use dependent.</>,
  <>Quantify the margin of safety at the neuromuscular junction and use it to explain why a single twitch is an insensitive monitor of residual block.</>,
  <>Contrast non-depolarizing with phase I depolarizing block, and predict the effect of extrajunctional receptor upregulation on each.</>,
]

const notation: NotationRow[] = [
  { sym: String.raw`E_{\mathrm{ion}}`, def: 'equilibrium (Nernst) potential of an ion', unit: 'mV' },
  { sym: String.raw`V_m`, def: 'membrane potential', unit: 'mV' },
  { sym: String.raw`R T / F`, def: 'thermal voltage, about 26.7 mV at 37 °C', unit: 'mV' },
  { sym: String.raw`z`, def: 'valence, negative for an anion', unit: 'charge' },
  { sym: String.raw`P_{\mathrm{open}}`, def: 'probability that a channel is open', unit: 'ratio' },
  { sym: String.raw`f`, def: 'rate constant for opening from the closed state, relative', unit: 'ratio' },
  { sym: String.raw`\bar{t}_{o}`, def: 'mean open time, relative', unit: 'ratio' },
  { sym: String.raw`g`, def: 'conductance of the open channel', unit: 'S' },
  { sym: String.raw`\rho`, def: 'fraction of receptors occupied by blocker', unit: 'ratio' },
  { sym: String.raw`P_{\mathrm{ion}}`, def: 'membrane permeability to an ion, relative', unit: 'ratio' },
]

const sections: LessonSection[] = [
  {
    id: 's1', num: '3.1', title: 'Chloride, GABA-A, and what inhibition actually is',
    body: (
      <>
        <p>
          The receptors of Lessons 1 and 2 acted through intermediaries. A ligand-gated ion channel is its own effector: the binding
          site and the pore belong to one protein, so the interval between binding and current is well under a millisecond rather than
          the hundreds of milliseconds a G protein cascade needs. That speed is why fast synaptic transmission runs through this family,
          and why the intravenous agents that induce anesthesia within one arm-brain circulation time act on it. Not every anesthetic
          does: the volatile agents also work at two-pore potassium channels and other targets outside this family.
        </p>
        <p>
          The GABA-A receptor is a pentamer, most often two α, two β, and one γ subunit, arranged around a central pore selective for
          chloride <Cite r={R3.macdonald1994} />. Two molecules of GABA bind at the two β-α interfaces and the channel opens. What
          happens next is not determined by the channel at all, but by electrochemistry.
        </p>
        <h3 className="sub">The chloride equilibrium potential</h3>
        <p>
          An ion that can cross a membrane reaches equilibrium when the electrical force on it exactly balances the diffusional force
          from its concentration gradient. Setting the two equal gives the Nernst potential:
        </p>
        <Eq n="3.1" ruled t={String.raw`E_{\mathrm{ion}} = \frac{RT}{zF}\,\ln\frac{[\mathrm{ion}]_{o}}{[\mathrm{ion}]_{i}}`} />
        <p>
          At 37 °C the factor <M t={String.raw`RT/F`} /> is about 26.7 mV, so for a monovalent cation a tenfold gradient is worth about
          61 mV. Chloride carries one negative charge, so <M t="z = -1" /> and the logarithm is inverted. A mature neuron extrudes
          chloride through the potassium-chloride cotransporter KCC2, holding intracellular chloride near 5 to 10 mmol/L against about
          110 mmol/L outside, which places <M t={String.raw`E_{\mathrm{Cl}}`} /> near −70 mV: at or just below the resting potential.
        </p>
        <p>
          The current through an open channel is the conductance multiplied by the driving force, and the driving force is the distance
          of the membrane from that equilibrium:
        </p>
        <Eq n="3.2" t={String.raw`I_{\mathrm{Cl}} = g_{\mathrm{Cl}}\,P_{\mathrm{open}}\,(V_m - E_{\mathrm{Cl}})`} />
        <p>
          Two consequences deserve emphasis, because both are commonly misstated. First, <Term>GABA-A does not hyperpolarize the cell to
          a fixed value</Term>; it clamps the membrane toward <M t={String.raw`E_{\mathrm{Cl}}`} />. When the resting potential already
          sits at <M t={String.raw`E_{\mathrm{Cl}}`} /> the current is zero, yet inhibition is still profound, because any excitatory
          input that tries to depolarize the cell is now opposed by a large chloride conductance. This is <Term>shunting
          inhibition</Term>, and it is why a figure showing a large hyperpolarization is a special case rather than the rule.
        </p>
        <p>
          The reason a conductance clamps rather than fixes the potential is worth writing out, because it also explains why
          hyperkalemia is dangerous. A membrane permeable to several ions sits not at any one equilibrium potential but at a weighted
          compromise between them, the weights being the permeabilities:
        </p>
        <Eq
          n="3.5" ruled
          t={String.raw`V_m = \frac{RT}{F}\ln\frac{P_K[\mathrm{K}^+]_o + P_{Na}[\mathrm{Na}^+]_o + P_{Cl}[\mathrm{Cl}^-]_i}{P_K[\mathrm{K}^+]_i + P_{Na}[\mathrm{Na}^+]_i + P_{Cl}[\mathrm{Cl}^-]_o}`}
        />
        <p>
          Chloride appears with its concentrations reversed because it carries negative charge. Three readings follow. Opening a channel
          raises that ion's permeability, so the compromise moves toward its equilibrium potential in proportion to the share of total
          conductance the channel now holds, which is the quantitative form of shunting. If one permeability dominates, the expression
          collapses to that ion's Nernst potential, which is why Eq. 3.1 is a good enough approximation at rest. And because potassium
          carries most of the resting permeability, a rise in extracellular potassium depolarizes the membrane directly; hold that
          alongside Box 3.2, where succinylcholine opens a vastly enlarged population of channels and each one leaks potassium out of
          the fiber.
        </p>
        <p>
          Second, the direction can reverse. Immature neurons express the chloride importer NKCC1 before they express KCC2, so
          intracellular chloride is high and <M t={String.raw`E_{\mathrm{Cl}}`} /> sits above the resting potential. The same receptor,
          the same agonist, and the same pore then produce a depolarizing current <Cite r={R3.rivera1999} />.<Note>The same reversal
          appears in mature neurons whose chloride handling has been overwhelmed, which is one proposed contributor to the failure of
          benzodiazepines in prolonged status epilepticus.</Note>
        </p>
        <FigureGaba />
        <h3 className="sub">Four ways to potentiate one receptor</h3>
        <p>
          A channel's open probability is set by how often it opens and how long it stays open. Writing the two as a relative frequency{' '}
          <M t="f" /> and a relative mean open time <M t={String.raw`\bar{t}_{o}`} />:
        </p>
        <Eq n="3.3" t={String.raw`P_{\mathrm{open}} = \frac{f\,\bar{t}_{o}}{1 + f\,\bar{t}_{o}}`} />
        <p>
          Fluctuation analysis showed that diazepam and pentobarbital potentiate GABA by acting on different factors of that product:
          the benzodiazepine increases the frequency of openings, while the barbiturate prolongs them{' '}
          <Cite r={R3.study1981} />. The two enter as a product, so either route raises open probability, but they are not
          interchangeable, and Figure 3.1 shows where they part company. A benzodiazepine raises the frequency of openings by making a
          given concentration of GABA act like a larger one, which shifts the curve to the left. A barbiturate holds each opening
          longer, which lifts the curve itself.
        </p>
        <p>
          The clinically important asymmetry lies at the top of the dose range. A benzodiazepine is a pure modulator, and it is bounded
          at both ends of the transmitter axis: with no GABA bound it does nothing, and with GABA saturating there is nothing left to
          potentiate, because the channel is already opening as often as GABA can make it. Its curve therefore runs into the
          unmodulated one and stops. This <Term>ceiling</Term> is the structural reason benzodiazepine overdose is comparatively
          survivable. A barbiturate retains that modulatory action at low concentration
          but at higher concentration gates the channel directly, with no GABA required, so its dose-response curve has no such bound
          and continues upward into apnea. Propofol and etomidate are also positive allosteric modulators that gate directly at high
          concentration, but they bind at transmembrane β-subunit sites distinct from the benzodiazepine site at the α-γ interface. The
          reference here is a review; the site assignments themselves rest on the mutagenesis and photolabelling literature behind
          it <Cite r={R3.franks2008} />.
        </p>
        <Box n="3.1" kind="Clinical correlate" title="Why flumazenil reverses midazolam but not propofol">
          <p>
            Flumazenil is a competitive antagonist at the benzodiazepine site, the α-γ interface. It displaces midazolam from that site
            and the potentiation stops. Propofol never occupied that site, so flumazenil has nothing to displace and no effect on
            propofol anesthesia. The lesson generalizes: an antagonist reverses a drug only if the two compete for the same site, which
            is a statement about molecular address rather than about the direction of the clinical effect.
          </p>
        </Box>
      </>
    ),
  },
  {
    id: 's2', num: '3.2', title: 'The NMDA receptor: a coincidence detector',
    body: (
      <>
        <p>
          The NMDA receptor is also a ligand-gated channel, but it answers to more than its transmitter. Three conditions must hold at
          once before current flows, and the requirement for all three is what makes the receptor useful to the nervous system and
          strange as a drug target.
        </p>
        <p>
          The first two are chemical. Glutamate binds the GluN2 subunits, and a co-agonist, glycine or D-serine, must bind GluN1
          separately. Neither ligand alone will open the channel, which is why the figure shows the current vanishing when either
          slider reaches zero.
        </p>
        <p>
          The third is electrical. At resting potential a magnesium ion from the extracellular fluid sits in the pore and plugs it. The
          block is relieved by depolarization, because the positive charge inside the pore is driven out electrostatically{' '}
          <Cite r={[R3.nowak1984, R3.mayer1984]} />. Its voltage dependence is well described by
        </p>
        <Eq n="3.4" ruled t={String.raw`f(V_m) = \frac{1}{1 + \dfrac{[\mathrm{Mg}^{2+}]_{o}}{K}\,e^{-V_m/V_0}}`} />
        <p>
          <Cite r={R3.jahr1990} />. The parameterization in common use takes <M t="K" /> near 3.6 mmol/L and <M t="V_0" /> near 16 mV,
          which is what the figure below computes. At −70 mV and physiological magnesium only a few percent of the block is relieved;
          half-relief arrives near −20 mV.
        </p>
        <p>
          Multiplying a linear driving force by this voltage-dependent relief produces the receptor's characteristic current-voltage
          relation, which has a <Term>region of negative slope conductance</Term>: depolarizing the membrane increases the inward
          current, because relief of the block outruns the shrinking driving force. Formally the slope is negative from very negative
          potentials all the way up to about −25 mV, where the current peaks and the falling driving force takes over; the effect is
          most visible between roughly −70 and −30 mV, which is why that is the range usually quoted. The receptor
          therefore conducts only when presynaptic release and postsynaptic depolarization coincide, and because the channel is
          permeable to calcium as well as sodium, that coincidence is reported to the cell as a calcium signal rather than as charge
          alone.
        </p>
        <FigureNmda />
        <h3 className="sub">Ketamine blocks the open channel</h3>
        <p>
          Ketamine binds within the pore itself, at a site overlapping the magnesium site, and is therefore a non-competitive blocker:
          raising glutamate will not displace it. More importantly, the drug can only reach its site when the gate is open. Block
          accumulates with channel opening and dissipates when the channel closes, a behavior called <Term>use dependence</Term>, and
          its practical meaning is selectivity: ketamine acts most where NMDA receptors are most active and barely at all at quiet
          synapses. Nitrous oxide and xenon block the same receptor, which is the usual explanation for the features they share with
          ketamine, including a degree of analgesia and a relative preservation of cardiovascular tone compared with the GABAergic
          agents.
        </p>
        <p>
          Blocking a receptor whose job is coincidence detection does not simply reduce consciousness along the GABAergic dimension. It
          disconnects cortical regions from one another while leaving substantial excitability intact, which is the mechanistic account
          usually offered for the dissociative state, the preserved airway reflexes, and the emergence phenomena.
        </p>
      </>
    ),
  },
  {
    id: 's3', num: '3.3', title: 'The neuromuscular junction and the margin of safety',
    body: (
      <>
        <p>
          The nicotinic receptor at the motor endplate is the best understood receptor in pharmacology, and it demonstrates receptor
          reserve more vividly than any other. The adult receptor is a pentamer of composition α₂βδε. Two molecules of acetylcholine
          must bind, one at each α subunit, before the channel opens to cations; a single bound molecule accomplishes nothing. The fetal
          and extrajunctional form substitutes a γ subunit for ε, giving α₂βγδ, which has a longer open time and a lower single-channel
          conductance.
        </p>
        <p>
          A motor nerve action potential releases far more acetylcholine than is needed, and the endplate carries far more receptors
          than are needed. Paton and Waud measured the consequence directly: a non-depolarizing blocker can occupy roughly three
          quarters of the receptors before twitch tension falls at all, and essentially complete block requires occupancy above about
          90 to 95% <Cite r={R3.paton1967} />. The interval between those two numbers is the <Term>margin of safety</Term> of
          neuromuscular transmission, and it is receptor reserve from Lesson 1 appearing in a tissue where it can be counted.
        </p>
        <FigureNmj />
        <p>
          The monitoring consequence is the one worth carrying into practice. Because the relation is flat over most of its range, a
          twitch that has returned to its control height tells you only that occupancy has fallen below about 75%, which still leaves
          three quarters of receptors blocked. Train-of-four fade is more sensitive, and is usually attributed to
          blockade of a presynaptic nicotinic receptor that sustains the mobilization of acetylcholine for successive stimuli, so later
          twitches fall before the first one does. The presynaptic account is the standard one, though it is not the only mechanism
          proposed. Even so, a ratio judged adequate by eye corresponds to a ratio well below the 0.9 now regarded as the
          threshold for recovery, which is why residual block remains common and why objective measurement is recommended{' '}
          <Cite r={R3.murphy2010} />.
        </p>
        <Worked n="3.3" title="Reading occupancy from a twitch">
          <p>
            A patient has a single twitch at 100% of control. What fraction of nicotinic receptors may still be occupied?
          </p>
          <p>
            From the curve in Figure 3.3, twitch height is within a few percent of control for all occupancies up to about 0.75. A full
            twitch therefore constrains occupancy only to <M t={String.raw`\rho \lesssim 0.75`} />, and is compatible with three
            quarters of receptors being blocked. This is why recovery is assessed with a train-of-four ratio, and ideally with
            quantitative monitoring, rather than with twitch height alone.
          </p>
        </Worked>
        <h3 className="sub">Two kinds of block</h3>
        <p>
          A <Term>non-depolarizing</Term> agent such as rocuronium or vecuronium is a competitive antagonist. It occupies the
          acetylcholine site without opening the channel, and because the antagonism is competitive it is surmountable: raising
          synaptic acetylcholine with an acetylcholinesterase inhibitor such as neostigmine shifts the competition back. Sugammadex
          works on an entirely different principle and should not be described as acting at the receptor at all. It is a modified
          gamma-cyclodextrin that encapsulates the steroidal blocker in plasma, lowering the free drug concentration so that the
          molecule diffuses off the junction down its own gradient <Cite r={R3.bom2009} />. The comparative pharmacology of the
          individual agents, including onset, duration, and organ-dependent elimination, is set out in the standard anesthesia texts{' '}
          <Cite r={[RX.flood2022, RX.brunton2023]} />.
        </p>
        <p>
          <Term>Succinylcholine</Term> is not an antagonist at all but an agonist that resists hydrolysis by acetylcholinesterase. It
          opens channels, which produces the initial fasciculations, and then holds the endplate depolarized. A persistently
          depolarized membrane keeps the perijunctional voltage-gated sodium channels in their inactivated state, and a muscle whose
          sodium channels cannot recover cannot propagate an action potential, so flaccid paralysis follows excitation. Because the
          mechanism is sustained depolarization rather than progressive competitive occupancy, phase I block shows no fade on
          train-of-four and is not reversed by an anticholinesterase, which would only add more agonist.
        </p>
        <Box n="3.2" kind="Clinical correlate" title="Upregulation: resistance to one drug, danger from the other">
          <p>
            After a burn, denervation, prolonged immobility, or critical illness, the muscle membrane expresses extrajunctional α₂βγδ
            receptors across its surface rather than only at the endplate <Cite r={R3.martyn2006} />. Two opposite consequences follow
            from one change. Take care with the reason for the first. A competitive blocker occupies a fraction of the receptors set by
            its own concentration relative to its dissociation constant, and that fraction does not change when the number of receptors
            changes: doubling the pool does not halve the fraction occupied. What changes is the arithmetic of the margin of safety. At
            any given fraction occupied, a larger pool leaves a larger <i>absolute number</i> of receptors free, so the endplate
            potential still clears threshold at occupancies that would have abolished the twitch in a normal junction. The blocker must
            therefore be pushed to a higher fractional occupancy, which takes more drug, and the patient is <b>resistant</b>. Figure 3.3
            shows this as the upregulated curve lying above the normal one at every occupancy. But
            succinylcholine now opens a far larger number of channels spread over the whole fiber, and each one leaks potassium, so the
            same dose can produce a <b>life-threatening hyperkalemia</b>. The immature subtype's longer open time makes the efflux worse
            still.
          </p>
        </Box>
      </>
    ),
  },
  {
    id: 's4', num: '3.4', title: 'Three channels, one framework',
    body: (
      <>
        <p>
          The three receptors in this lesson share an architecture and differ in every parameter that matters clinically. Setting them
          beside one another makes clear that the direction and the meaning of a current are properties of the ion and its gradient,
          not of the channel.
        </p>
        <div className="tbl-wrap">
          <div className="tbl-cap">Table 3.1. The three ligand-gated channels of anesthetic practice.</div>
          <table className="tbl">
            <thead>
              <tr><th>Property</th><th>GABA-A</th><th>NMDA</th><th>Nicotinic (NMJ)</th></tr>
            </thead>
            <tbody>
              <tr><td>Permeant ion</td><td>Cl⁻</td><td>Ca²⁺, Na⁺, K⁺</td><td>Na⁺, K⁺</td></tr>
              <tr><td className="serif">Reversal potential</td><td className="serif">≈ −70 mV</td><td className="serif">≈ 0 mV</td><td className="serif">≈ 0 mV</td></tr>
              <tr><td>Effect of opening</td><td>Inhibitory, or shunting</td><td>Excitatory, plus a Ca²⁺ signal</td><td>Depolarizing, suprathreshold</td></tr>
              <tr><td>Agonists required</td><td>2 GABA</td><td>2 glutamate + 2 glycine</td><td>2 acetylcholine</td></tr>
              <tr><td>Extra gate</td><td>None</td><td>Voltage-dependent Mg²⁺ block</td><td>None</td></tr>
              <tr><td>Time course</td><td>Milliseconds to tens</td><td>Tens to hundreds of ms</td><td>About 1 ms</td></tr>
              <tr><td>Receptor reserve</td><td>Low: graded with occupancy</td><td>Low</td><td>Large: twitch unchanged to ~75% occupancy</td></tr>
              <tr><td>Potentiators</td><td>Benzodiazepines, barbiturates, propofol, etomidate, volatiles</td><td>None in use</td><td>Anticholinesterases, indirectly</td></tr>
              <tr><td>Blockers</td><td>Flumazenil (site specific)</td><td>Ketamine, N₂O, xenon</td><td>Rocuronium, vecuronium, atracurium</td></tr>
            </tbody>
          </table>
          <div className="tbl-note">
            Reversal potentials assume adult gradients. The two rows that explain most examination questions are the reversal potential,
            which sets whether a current inhibits or excites, and receptor reserve, which sets how much of the receptor pool must be
            occupied before anything is observed.
          </div>
        </div>
        <p>
          One idea recurs in all three, and it is the idea from Lesson 1. The relation between occupancy and observable effect is not
          proportional, and the shape of that relation is what decides clinical behavior: a ceiling for a pure modulator, selectivity
          for a use-dependent blocker, and an insensitive monitor for a junction with a large reserve. The next lesson returns to
          metabotropic signaling, where the inhibitory G proteins add a third way for a receptor to quiet a cell.
        </p>
      </>
    ),
  },
]

const keyPoints = [
  <>The Nernst potential <M t={String.raw`E = (RT/zF)\ln([\mathrm{ion}]_o/[\mathrm{ion}]_i)`} /> decides what a channel does; for chloride the valence inverts the ratio, placing <M t={String.raw`E_{\mathrm{Cl}}`} /> near −70 mV in a mature neuron.</>,
  <>GABA-A inhibition is often a shunt rather than a hyperpolarization, and reverses to excitation when intracellular chloride is high, as in immature neurons.</>,
  <>Benzodiazepines raise opening frequency by raising GABA's apparent potency, which shifts the curve left but cannot pass GABA's own maximum; barbiturates raise open duration, which lifts the maximum itself, and at high dose gate the channel without GABA. That asymmetry is the ceiling.</>,
  <>Flumazenil reverses only drugs that occupy the benzodiazepine site, so it has no effect on propofol, which binds elsewhere.</>,
  <>The NMDA receptor requires glutamate, a glycine-site co-agonist, and depolarization to expel pore magnesium; the resulting negative slope conductance makes it a coincidence detector with a calcium signal as its output.</>,
  <>Ketamine blocks inside the open pore, so its block is non-competitive and use dependent, acting where receptors are active and sparing quiet synapses.</>,
  <>At the neuromuscular junction roughly 75% of receptors can be occupied before the twitch falls, and 90 to 95% is needed for complete block, so a full twitch does not exclude substantial residual block.</>,
  <>Non-depolarizing block is competitive, fades on train-of-four, and is surmountable by neostigmine, while sugammadex reverses by encapsulating the drug in plasma rather than acting at the receptor.</>,
  <>Succinylcholine depolarizes persistently and inactivates perijunctional sodium channels; phase I block shows no fade and is worsened, not reversed, by an anticholinesterase.</>,
  <>Extrajunctional receptor upregulation causes resistance to non-depolarizing agents and dangerous hyperkalemia with succinylcholine.</>,
]

const questions: QuestionData[] = [
  {
    id: 'rx3-ecl',
    stem: <>A neuron has an intracellular chloride concentration of 30 mmol/L rather than the usual 8, with extracellular chloride at 110 mmol/L and a resting potential of −65 mV. What happens when GABA opens its chloride channels?</>,
    options: [
      <>The membrane hyperpolarizes toward −70 mV, as in a mature neuron.</>,
      <>Chloride leaves the cell, producing a depolarizing current.</>,
      <>No current flows, because chloride is at equilibrium.</>,
      <>The membrane hyperpolarizes more strongly, because the gradient is larger.</>,
    ],
    answer: 1,
    rationale: (
      <>
        With <M t={String.raw`[\mathrm{Cl}^-]_i = 30`} />, Eq. 3.1 gives <M t={String.raw`E_{\mathrm{Cl}} = -26.7\ln(110/30) \approx -35`} />{' '}
        mV, which is above the −65 mV resting potential. The driving force <M t={String.raw`V_m - E_{\mathrm{Cl}}`} /> is now negative,
        so chloride exits the cell and the current depolarizes. This is the situation in immature neurons, which express NKCC1 before
        KCC2. A assumes the mature gradient. C would require <M t={String.raw`V_m = E_{\mathrm{Cl}}`} />, which does not hold here. D
        mistakes the direction: raising intracellular chloride reduces the gradient and moves <M t={String.raw`E_{\mathrm{Cl}}`} />{' '}
        toward zero, not away from it.
      </>
    ),
  },
  {
    id: 'rx3-ceiling',
    stem: <>Why does benzodiazepine overdose rarely cause apnea on its own, while barbiturate overdose does?</>,
    options: [
      <>Benzodiazepines have lower affinity for the GABA-A receptor.</>,
      <>Benzodiazepines only modulate the response to GABA, whereas barbiturates gate the channel directly at high concentration.</>,
      <>Benzodiazepines are metabolized faster, so plasma concentrations never reach a dangerous level.</>,
      <>Barbiturates block the chloride pore in addition to opening it.</>,
    ],
    answer: 1,
    rationale: (
      <>
        A benzodiazepine increases the frequency of GABA-evoked openings but produces no current when GABA is absent, so its maximal
        effect is bounded by the available transmitter, which is a true ceiling. Barbiturates retain that modulatory action and, at
        higher concentration, open the channel with no GABA bound, so there is no such bound. A is wrong because affinity sets potency,
        not the ceiling, and a high-affinity drug can still be a pure modulator. C is false and in any case would not explain the
        pharmacodynamic difference. D inverts the mechanism: barbiturates increase chloride conductance rather than blocking it.
      </>
    ),
  },
  {
    id: 'rx3-ketamine',
    stem: <>Ketamine's block of the NMDA receptor is described as use dependent. Which observation follows directly from that property?</>,
    options: [
      <>Raising glutamate concentration overcomes the block, as with a competitive antagonist.</>,
      <>Block develops more at synapses that are firing than at quiescent ones.</>,
      <>Block is deepest when the membrane is held at −90 mV.</>,
      <>The block is reversed by flumazenil.</>,
    ],
    answer: 1,
    rationale: (
      <>
        Ketamine binds inside the pore and can only enter when the gate is open, so block accumulates in proportion to channel opening:
        active synapses are blocked and quiet ones are relatively spared. A describes competitive antagonism, which this is not, since
        the site is in the channel rather than at the glutamate site. C has the voltage dependence backwards, because at −90 mV the
        magnesium block keeps the channel shut and ketamine cannot enter. D confuses receptor families, as flumazenil acts at the
        benzodiazepine site of GABA-A.
      </>
    ),
  },
  {
    id: 'rx3-margin',
    stem: <>A patient's single twitch has returned to its control height after rocuronium. What can be concluded about nicotinic receptor occupancy?</>,
    options: [
      <>Occupancy is near zero, since the twitch is fully recovered.</>,
      <>Occupancy is below roughly 75%, so a large fraction of receptors may still be blocked.</>,
      <>Occupancy is exactly 50%, the midpoint of the dose-response curve.</>,
      <>Occupancy cannot be inferred, because twitch height is unrelated to occupancy.</>,
    ],
    answer: 1,
    rationale: (
      <>
        The margin of safety makes the twitch flat over most of the occupancy range, so a full twitch places only an upper bound near
        75% and is compatible with three quarters of receptors remaining occupied. A is the error the margin of safety is meant to
        correct, and it is the reason residual block is missed. C invents a precision the relation does not have; twitch height is not
        a simple occupancy readout. D overstates the case, since the two are related, just not proportionally, which is why a
        train-of-four ratio is used instead.
      </>
    ),
  },
  {
    id: 'rx3-burn',
    stem: <>Three weeks after a major burn, a patient needs intubation. Which pair of predictions is correct?</>,
    options: [
      <>Resistant to rocuronium; at risk of hyperkalemia from succinylcholine.</>,
      <>Sensitive to rocuronium; at risk of hyperkalemia from succinylcholine.</>,
      <>Resistant to rocuronium; succinylcholine is the safer choice.</>,
      <>Sensitive to both agents, because the junction is damaged.</>,
    ],
    answer: 0,
    rationale: (
      <>
        Upregulation of extrajunctional α₂βγδ receptors enlarges the receptor pool. The fraction a competitive blocker occupies at a
        given concentration is unchanged by that, but the same fraction now leaves more receptors free in absolute number, so the
        endplate still reaches threshold and the blocker has to be driven to a higher occupancy: more drug is required, which is
        resistance. The same upregulation means succinylcholine opens a far
        greater number of channels over the whole fiber, each leaking potassium, so hyperkalemic arrest becomes a genuine risk and the
        drug should be avoided. B reverses the non-depolarizing prediction. C is correct on resistance but recommends exactly the drug
        that is contraindicated. D is wrong on both counts, since the change is receptor proliferation rather than junctional failure.
      </>
    ),
  },
]

export default function Lesson3() {
  return (
    <LessonPage
      course={RECEPTORS}
      meta={META}
      objectives={objectives}
      notation={notation}
      sections={sections}
      keyPoints={keyPoints}
      questions={questions}
      refs={L3_REFS}
    />
  )
}
