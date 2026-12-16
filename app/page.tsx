import Image from 'next/image';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ClipboardList,
  Download,
  Eye,
  GraduationCap,
  LayoutDashboard,
  Scale,
  SearchCheck,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import Bridge2D from '@/components/Bridge2D';
import GapFallingBackground from '@/components/GapFallingBackground';
import SignalsTransition from '@/components/SignalsTransition';
import Model3D from '@/components/Model3D';
import {
  AudienceTabs,
  ChapterProgress,
  PassportCard,
  SignalsViz,
  SolutionStepper,
} from '@/components/InvestorInteractive';

/**
 * Investor narrative below the 2D bridge hero:
 * the gap → why now (sourced signals) → solution → ecosystem → who it
 * serves → trust moat → Career Passport vision → business model →
 * roadmap → sunset finale. All copy, stats and caveats are the site's
 * real content; nothing here claims traction that does not exist yet.
 */
export default function Home() {
  return (
    <main id="top">
      <SiteHeader />
      <ChapterProgress />
      <Bridge2D />

      {/* Message band + marquee */}
      <section className="section message-section">
        {/* Bridge-arch path continuing the hero scene, with the four
            journey checkpoints along it. Decorative only. */}
        <svg className="message-arch" viewBox="0 0 1240 300" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="message-arch-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#0b8d43" />
              <stop offset="0.55" stopColor="#e0a52e" />
              <stop offset="1" stopColor="#18b95a" />
            </linearGradient>
          </defs>
          <path d="M-20 286 Q 620 -60 1260 286" fill="none" stroke="rgba(9,39,29,0.16)" strokeWidth="26" strokeLinecap="round" />
          <path d="M-20 272 Q 620 -74 1260 272" fill="none" stroke="url(#message-arch-line)" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 14" />
          {[
            { x: 215, y: 128, label: 'Learn' },
            { x: 470, y: 66, label: 'Practise' },
            { x: 725, y: 60, label: 'Demonstrate' },
            { x: 980, y: 112, label: 'Connect' },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="17" fill="rgba(255,253,247,0.9)" stroke="#0b8d43" strokeWidth="2.5" />
              <circle cx={pt.x} cy={pt.y} r="6.5" fill="#e0a52e" />
              <text x={pt.x} y={pt.y - 30} textAnchor="middle" fontSize="19" fontWeight="750" letterSpacing="2.5" fill="#09271d" style={{ textTransform: 'uppercase' }}>
                {pt.label.toUpperCase()}
              </text>
            </g>
          ))}
        </svg>
        <div className="container message-layout reveal">
          <p className="eyebrow eyebrow-dark">
            <span aria-hidden="true" /> A different way to move forward
          </p>
          <h2>
            Don&rsquo;t just learn. Make skills <em>visible.</em>
          </h2>
          <p className="message-lede">
            A resume tells a story. <strong>Evidence adds another dimension.</strong>{' '}
            CareerStarts connects learning, practice, proof and opportunity in one
            journey — so capability can be seen, not just claimed.
          </p>
        </div>
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <span className="marquee-sequence" key={copy}>
                Learn <i>✦</i> Practise <i>✦</i> Demonstrate <i>✦</i> Connect <i>✦</i>{' '}
                Capability over claims <i>✦</i> Evidence over assertions <i>✦</i>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 02 — The gap */}
      <section className="section problem-section" id="why">
        <GapFallingBackground />
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 02 / The gap
            </p>
            <h2>
              The career journey is <em>disconnected.</em>
            </h2>
            <p>
              People learn in one system, practise in another, present themselves
              through a resume and search across job platforms. Recruiters and
              colleges work with separate workflows and incomplete information.
            </p>
          </div>

          <div
            className="broken-chain reveal"
            role="img"
            aria-label="Learning, practice, proof, hiring and follow-up sit in disconnected systems; CareerStarts connects them into one journey"
          >
            {['Learning', 'Practice', 'Proof', 'Hiring', 'Follow-up'].map((node, i) => (
              <span className="chain-item" key={node}>
                <span className="chain-node">{node}</span>
                {i < 4 && (
                  <span className="chain-link" aria-hidden="true">
                    <span className="chain-link-line" />
                    <span className="chain-link-x">×</span>
                    <span className="chain-link-check">
                      <Check size={13} />
                    </span>
                  </span>
                )}
              </span>
            ))}
            <p className="chain-caption">
              Five disconnected systems today — <strong>one connected journey</strong> is
              the opportunity.
            </p>
          </div>

          <div className="card-grid card-grid-3">
            <article className="card problem-card reveal">
              <span className="problem-ghost" aria-hidden="true">A</span>
              <span className="problem-icon">
                <GraduationCap size={24} aria-hidden="true" />
              </span>
              <p className="card-kicker">01 / Readiness</p>
              <h3>
                Learning is a start. <em>Not the finish line.</em>
              </h3>
              <p>
                Courses and certificates matter, but applied practice, feedback and
                industry exposure help turn knowledge into workplace contribution.
              </p>
            </article>
            <article className="card problem-card reveal">
              <span className="problem-ghost" aria-hidden="true">B</span>
              <span className="problem-icon">
                <Eye size={24} aria-hidden="true" />
              </span>
              <p className="card-kicker">02 / Visibility</p>
              <h3>
                Capability can be <em>hard to recognise.</em>
              </h3>
              <p>
                Resumes and self-reported skills are incomplete signals. Practical
                ability can be difficult to compare across backgrounds.
              </p>
            </article>
            <article className="card problem-card reveal">
              <span className="problem-ghost" aria-hidden="true">C</span>
              <span className="problem-icon">
                <Scale size={24} aria-hidden="true" />
              </span>
              <p className="card-kicker">03 / Trust</p>
              <h3>
                Assessment needs <em>fair verification.</em>
              </h3>
              <p>
                Remote tests and generative AI have changed the integrity challenge.
                Surveillance alone is neither complete nor fair.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 03 — Why now: the signals. Calculator burst transition first,
          then the statistics over the slowly-reconstructing bridge. */}
      <SignalsTransition>
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">
              <span aria-hidden="true" /> 03 / Why now — the signals
            </p>
            <h2>
              The gap is <em>measurable.</em>
            </h2>
            <p>
              Different studies, samples and definitions. Together, they highlight
              why readiness and evaluation deserve a closer look — and why the
              moment to connect them is now.
            </p>
          </div>
          <SignalsViz />
          <p className="caveat caveat-dark reveal">
            Source context: Mercer 2025 employability index; HirePro 2026 survey;
            TeamLease EdTech 2026 study. These studies use different samples and
            definitions and should not be read as directly comparable measures.
          </p>
        </div>
      </SignalsTransition>

      {/* 04 — The solution */}
      <section className="section section-dark section-solution" id="solution">
        <div className="container">
          <div className="solution-intro">
            <div className="section-head reveal">
              <p className="eyebrow">
                <span aria-hidden="true" /> 04 / The CareerStarts solution
              </p>
              <h2>
                Make every step <em>count.</em>
              </h2>
              <p>
                CareerStarts connects the parts of a career journey that are usually
                scattered across different platforms. Candidates can build
                capability, practise role-relevant tasks, present evidence of what
                they can do and discover opportunities. Recruiters gain richer
                context for evaluation, while colleges can better support student
                development and placement coordination.
              </p>
              <p>
                It is not just a job board or a course library. It is a connected
                career ecosystem designed to make progress more visible and
                decisions better informed.
              </p>
            </div>
            <figure className="solution-visual reveal">
              <Image
                src="/assets/careerstarts-solution-visual.webp"
                alt="A graduate looking from university architecture toward a modern city at sunset"
                fill
                sizes="(max-width: 900px) 100vw, 44vw"
              />
              <figcaption>From potential to possibility</figcaption>
            </figure>
          </div>

          <div className="reveal">
            <SolutionStepper />
          </div>

          <p className="section-foot reveal">
            <span>Learning → Capability → Evidence → Opportunity</span>
            <span>One connected career journey</span>
          </p>
        </div>
      </section>

      {/* 05 — The ecosystem */}
      <section className="section section-tint" id="ecosystem">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 05 / The CareerStarts ecosystem
            </p>
            <h2>
              From learning to <em>opportunity.</em>
            </h2>
            <p>
              CareerStarts is an integrated career-tech ecosystem connecting
              students, recruiters and colleges across learning, practical skill
              development, talent evaluation, opportunities and career progression.
              Three products, one shared evidence layer.
            </p>
          </div>

          <div className="card-grid card-grid-3 ecosystem-grid">
            <article className="card product-card product-practice reveal">
              <div className="product-head">
                <span className="product-icon">
                  <ClipboardList size={22} aria-hidden="true" />
                </span>
                <span className="status-badge">In development · Internal testing</span>
              </div>
              <p className="card-kicker">01 / Build capability</p>
              <h3>
                CareerStarts <em>Practice</em>
              </h3>
              <p>
                Role-oriented learning, practical assignments and assessments
                designed to build capability and produce evidence of understanding.
              </p>
              <div className="mini-ui" aria-hidden="true">
                <p className="mini-ui-title">Practice task</p>
                <span className="mini-check is-done">
                  <Check size={13} /> Attempt the task
                </span>
                <span className="mini-check is-done">
                  <Check size={13} /> Receive feedback
                </span>
                <span className="mini-check">
                  <span className="mini-check-dot" /> Evidence saved to profile
                </span>
              </div>
              <p className="card-tags">Learn · Practise · Improve</p>
            </article>

            <article className="card product-card product-jobs reveal">
              <div className="product-head">
                <span className="product-icon">
                  <BriefcaseBusiness size={22} aria-hidden="true" />
                </span>
                <span className="status-badge">In development · Internal testing</span>
              </div>
              <p className="card-kicker">02 / Connect to opportunity</p>
              <h3>
                CareerStarts <em>Jobs</em>
              </h3>
              <p>
                Job and internship discovery, candidate profiles, applications and
                recruiter workflows, with skill evidence as an additional
                evaluation signal.
              </p>
              <div className="mini-ui" aria-hidden="true">
                <p className="mini-ui-title">Opportunity match</p>
                <div className="mini-chips">
                  <span>Demonstrated skill</span>
                  <span>Project evidence</span>
                  <span>Verified context</span>
                </div>
                <span className="mini-match-bar">
                  <span />
                </span>
                <p className="mini-ui-note">Matched on evidence, not keywords alone</p>
              </div>
              <p className="card-tags">Discover · Demonstrate · Connect</p>
            </article>

            <article className="card product-card product-college reveal">
              <div className="product-head">
                <span className="product-icon">
                  <LayoutDashboard size={22} aria-hidden="true" />
                </span>
                <span className="status-badge status-badge-direction">Product direction</span>
              </div>
              <p className="card-kicker">03 / Support the institution</p>
              <h3>
                College <em>Command Centre</em>
              </h3>
              <p>
                Institutional tools for student development, placement coordination,
                recruiter engagement, follow-up and outcome visibility.
              </p>
              <div className="mini-ui" aria-hidden="true">
                <p className="mini-ui-title">Cohort progress</p>
                <svg className="mini-spark" viewBox="0 0 220 56" preserveAspectRatio="none">
                  <path
                    className="mini-spark-area"
                    d="M0 48 L36 42 L72 44 L108 30 L144 32 L180 18 L220 10 L220 56 L0 56 Z"
                  />
                  <path
                    className="mini-spark-line"
                    d="M0 48 L36 42 L72 44 L108 30 L144 32 L180 18 L220 10"
                  />
                </svg>
                <p className="mini-ui-note">Development → placement, visible end to end</p>
              </div>
              <p className="card-tags">Support · Coordinate · Track</p>
            </article>
          </div>

          <p className="caveat reveal">
            Product note: Jobs and Practice are under development / internal
            testing. The ecosystem describes the product direction, not a claim
            that every layer is currently live. Interface sketches are illustrative.
          </p>
        </div>
      </section>

      {/* 06 — Who it serves */}
      <section className="section" id="audiences">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 06 / Built for the people in the journey
            </p>
            <h2>
              Three sides. <em>One shared goal.</em>
            </h2>
            <p>
              A marketplace only works when every side wins. CareerStarts is
              designed so candidates, recruiters and colleges each get something
              they cannot get from disconnected tools.
            </p>
          </div>
          <div className="reveal">
            <AudienceTabs />
          </div>
        </div>
      </section>

      {/* 07 — Trust moat */}
      <section className="section section-trust" id="trust-layer">
        <div className="container">
          <div className="trust-layout">
            <div className="trust-visual reveal">
              <span className="trust-ring" aria-hidden="true" />
              <Model3D variant="shield" className="model-3d-shield" />
              <figure className="trust-photo">
                <Image
                  src="/assets/fair-verification-visual.webp"
                  alt="A fair assessment checklist reviewed through a clear glass prism, representing transparent verification"
                  fill
                  sizes="(max-width: 900px) 100vw, 38vw"
                />
              </figure>
              <p className="trust-visual-label">
                Fair verification
                <span>Human-centred · Evidence-led</span>
              </p>
            </div>
            <div className="trust-copy reveal">
              <p className="eyebrow">
                <span aria-hidden="true" /> 07 / The shared trust layer — our moat
              </p>
              <h2>
                Trust is built into <em>the process.</em>
              </h2>
              <p>
                CareerStarts Integrity Engine is designed to make assessments more
                trustworthy without treating candidates like suspects. It brings
                together multiple proportionate signals so that genuine capability
                can be recognised and unusual patterns can be reviewed in context.
                Evidence only compounds in value if people trust how it was earned.
              </p>
            </div>
          </div>

          <ol className="trust-flow reveal" aria-label="How the Integrity Engine approach works">
            <li>
              <span className="trust-flow-icon">
                <ClipboardList size={20} aria-hidden="true" />
              </span>
              <strong>Role-relevant tasks</strong>
              <p>Assess applied understanding, not just memorised answers.</p>
            </li>
            <li>
              <span className="trust-flow-icon">
                <SearchCheck size={20} aria-hidden="true" />
              </span>
              <strong>Similarity &amp; anomaly signals</strong>
              <p>Surface patterns that may need a closer look, without automatic accusations.</p>
            </li>
            <li>
              <span className="trust-flow-icon">
                <UserRoundCheck size={20} aria-hidden="true" />
              </span>
              <strong>Follow-up verification</strong>
              <p>Give candidates a fair chance to explain their reasoning or demonstrate again.</p>
            </li>
            <li>
              <span className="trust-flow-icon">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <strong>Auditable evidence, human review</strong>
              <p>Keep decisions explainable, proportionate and reviewable.</p>
            </li>
          </ol>

          <p className="trust-disclaimer reveal">
            <BadgeCheck size={20} aria-hidden="true" />
            Automated flags are not proof of misconduct. The goal is fair
            verification, not invasive surveillance.
          </p>
        </div>
      </section>

      {/* 08 — Career Passport vision */}
      <section className="section section-dark section-passport" id="passport">
        <div className="container passport-layout">
          <div className="section-head reveal">
            <p className="eyebrow">
              <span aria-hidden="true" /> 08 / The long-term vision — Career Passport
            </p>
            <h2>
              A career that <em>grows with you.</em>
            </h2>
            <p>
              More than a static resume: a continuously evolving, user-controlled
              professional identity bringing together learning, skills, projects,
              assessments, achievements, credentials and work experience.
            </p>
            <p>
              Every task practised, every project demonstrated and every role
              earned makes the passport richer — and the platform harder to leave.
              That compounding evidence is the long-term asset.
            </p>
            <ul className="tag-list" aria-label="Career Passport contents">
              <li>Skills</li>
              <li>Projects</li>
              <li>Learning</li>
              <li>Experience</li>
            </ul>
          </div>
          <div className="reveal">
            <PassportCard />
          </div>
        </div>
      </section>

      {/* 09 — Business model */}
      <section className="section" id="model">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 09 / A proposed business model
            </p>
            <h2>
              Built to serve <em>three sides.</em>
            </h2>
            <p>
              Each side of the journey has a reason to pay for what the others
              create: candidates build evidence, recruiters evaluate with context,
              and colleges coordinate outcomes.
            </p>
          </div>

          <div className="card-grid card-grid-3">
            <article className="card plan-card reveal">
              <p className="card-kicker">01 / Who pays — students</p>
              <h3>Student plans</h3>
              <p>Subscriptions for enhanced career tools and capability-building experiences.</p>
              <p className="plan-why">
                <strong>Why they pay:</strong> a clearer path from learning to a
                first opportunity, with proof they own.
              </p>
            </article>
            <article className="card plan-card plan-card-feature reveal">
              <p className="card-kicker">02 / Who pays — employers</p>
              <h3>Recruiter plans</h3>
              <p>Hiring and evaluation workflows for employers seeking useful candidate signals.</p>
              <p className="plan-why">
                <strong>Why they pay:</strong> screening grounded in demonstrated
                skill, not resume keywords alone.
              </p>
            </article>
            <article className="card plan-card reveal">
              <p className="card-kicker">03 / Who pays — institutions</p>
              <h3>Institutional plans</h3>
              <p>College-level student development and placement management capabilities.</p>
              <p className="plan-why">
                <strong>Why they pay:</strong> visible student progress and
                coordinated placement activity.
              </p>
            </article>
          </div>

          <div className="validation-panel reveal">
            <div>
              <h3>What we are validating — not assuming</h3>
              <p>
                Pricing, unit economics, willingness to pay and repeat usage
                remain under validation. We would rather test these honestly at
                small scale than present invented numbers.
              </p>
            </div>
            <ul>
              <li>Pricing</li>
              <li>Unit economics</li>
              <li>Willingness to pay</li>
              <li>Repeat usage</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 10 — Where we are / roadmap */}
      <section className="section section-tint" id="roadmap">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 10 / Where we are — early stage, building
            </p>
            <h2>
              An ambitious direction. <em>Built step by step.</em>
            </h2>
            <p>
              CareerStarts is at an early product stage. Jobs and Practice are
              under development / internal testing. The next milestones are to
              validate repeat usage, willingness to pay, recruiter value and
              institutional workflows.
            </p>
          </div>

          <ol className="roadmap reveal" aria-label="Validation roadmap">
            <li className="roadmap-step is-current">
              <span className="roadmap-node" aria-hidden="true" />
              <p className="roadmap-when">Now</p>
              <h3>Product validation</h3>
              <p>Jobs and Practice in development and internal testing; learning from real use.</p>
            </li>
            <li className="roadmap-step">
              <span className="roadmap-node" aria-hidden="true" />
              <p className="roadmap-when">Next</p>
              <h3>Repeat usage</h3>
              <p>Do candidates return to practise, demonstrate and build evidence over time?</p>
            </li>
            <li className="roadmap-step">
              <span className="roadmap-node" aria-hidden="true" />
              <p className="roadmap-when">Then</p>
              <h3>Willingness to pay</h3>
              <p>Testing pricing with students, recruiters and institutions — honestly, at small scale.</p>
            </li>
            <li className="roadmap-step">
              <span className="roadmap-node" aria-hidden="true" />
              <p className="roadmap-when">Throughout</p>
              <h3>Trust &amp; evidence</h3>
              <p>Fair verification and auditable evidence as the foundation everything else stands on.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* Finale + footer */}
      <section className="final-section" id="finale">
        <div className="final-sun" aria-hidden="true" />
        <svg className="final-bridge" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 190 Q720 40 1440 190" fill="none" strokeWidth="5" className="final-bridge-deck" />
          <path d="M0 205 Q720 70 1440 205" fill="none" strokeWidth="3" className="final-bridge-arch" />
          {Array.from({ length: 17 }).map((_, i) => {
            const x = 60 + i * 82.5;
            const y = 190 - Math.sin((x / 1440) * Math.PI) * 108;
            return <line key={i} x1={x} y1={y} x2={x} y2={y + 34} strokeWidth="3" className="final-bridge-post" />;
          })}
        </svg>
        <div className="container final-layout reveal">
          <p className="eyebrow">
            <span aria-hidden="true" /> CareerStarts — Learn. Practise. Grow.
          </p>
          <h2>
            Let skills <em>lead the way.</em>
          </h2>
          <p>
            Connect what people learn with what they can demonstrate, and where
            they can go next. The bridge is being built — come and see where it
            leads.
          </p>
          <div className="final-actions">
            <a
              className="button button-primary"
              href="/assets/CareerStarts-Investor-Brief.pdf"
              download
            >
              <Download size={16} aria-hidden="true" /> Download the investor brief
            </a>
            <a className="button button-ghost-light" href="#ecosystem">
              Start a conversation <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="button button-ghost-light" href="#journey">
              Walk the bridge again <ArrowUp size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="final-note">
            Early stage, building in the open: product validation, repeat usage,
            willingness to pay, trust &amp; evidence. <ArrowRight size={14} aria-hidden="true" />
          </p>
        </div>
        <footer className="site-footer">
          <div className="container footer-layout">
            <a href="#top" className="footer-brand" aria-label="CareerStarts home">
              <Image
                src="/assets/careerstarts-logo.webp"
                alt="CareerStarts"
                width={190}
                height={56}
              />
            </a>
            <nav className="footer-nav" aria-label="Footer navigation">
              <a href="#why">The gap</a>
              <a href="#signals">Why now</a>
              <a href="#solution">Our solution</a>
              <a href="#ecosystem">Ecosystem</a>
              <a href="#audiences">For you</a>
              <a href="#trust-layer">Trust</a>
              <a href="/assets/CareerStarts-Investor-Brief.pdf" download>
                Investor brief
              </a>
            </nav>
            <p>CareerStarts · A connected career journey</p>
            <a className="footer-top" href="#top">
              Back to top <ArrowUp size={14} aria-hidden="true" />
            </a>
          </div>
        </footer>
      </section>
    </main>
  );
}
