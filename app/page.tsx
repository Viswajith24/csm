import Image from 'next/image';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  GraduationCap,
  Users,
} from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import Bridge3D from '@/components/Bridge3D';
import Model3D, { type ModelVariant } from '@/components/Model3D';

const proof: Array<[string, string, string]> = [
  ['42.6%', 'of Indian graduates applying for jobs rated employable', 'Mercer 2025'],
  ['9% vs 68%', 'corporate vs student view of Day‑1 readiness', 'HirePro 2026'],
  ['~75%', 'of surveyed HEIs reported not industry-ready', 'TeamLease EdTech 2026'],
  ['21%', 'of corporates fully moved away from CGPA influence', 'HirePro 2026'],
];

const solutionSteps: Array<{
  step: string;
  title: string;
  body: string;
  tags: string;
  model: ModelVariant;
}> = [
  {
    step: '01 / Build foundations',
    title: 'Learn',
    body: 'Explore structured, role-oriented learning that helps candidates build relevant knowledge and understand the expectations of a chosen career path.',
    tags: 'Knowledge · Direction · Foundations',
    model: 'book',
  },
  {
    step: '02 / Apply knowledge',
    title: 'Practise',
    body: 'Work through practical assignments and role-related assessments that move learning beyond passive completion into applied problem-solving.',
    tags: 'Tasks · Practice · Feedback',
    model: 'target',
  },
  {
    step: '03 / Show capability',
    title: 'Demonstrate',
    body: 'Bring together assessment outcomes, projects and skill evidence to give candidates a clearer way to communicate capability beyond a list of resume claims.',
    tags: 'Evidence · Context · Verification',
    model: 'badge',
  },
  {
    step: '04 / Move forward',
    title: 'Connect',
    body: 'Discover jobs and internships, apply with a richer profile and help recruiters consider skill evidence alongside experience and other relevant signals.',
    tags: 'Discovery · Application · Opportunity',
    model: 'nodes',
  },
];

export default function Home() {
  return (
    <main id="top">
      <SiteHeader />
      <Bridge3D />

      {/* 02 — The message behind the journey */}
      <section className="section message-section">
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
          <ol className="message-path" aria-label="The CareerStarts path">
            <li>Learn</li>
            <li aria-hidden="true">
              <ArrowRight size={16} />
            </li>
            <li>Practise</li>
            <li aria-hidden="true">
              <ArrowRight size={16} />
            </li>
            <li>Demonstrate</li>
            <li aria-hidden="true">
              <ArrowRight size={16} />
            </li>
            <li>Connect</li>
          </ol>
        </div>
      </section>

      {/* 03 — The problem */}
      <section className="section" id="why">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 03 / The problem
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
          <p className="problem-chain reveal" aria-label="Learning, practice, proof, hiring and follow-up are disconnected">
            Learning <b aria-hidden="true">×</b> Practice <b aria-hidden="true">×</b> Proof{' '}
            <b aria-hidden="true">×</b> Hiring <b aria-hidden="true">×</b> Follow-up
          </p>
          <div className="card-grid card-grid-3">
            <article className="card reveal">
              <p className="card-kicker">01 / Readiness</p>
              <h3>
                Learning is a start. <em>Not the finish line.</em>
              </h3>
              <p>
                Courses and certificates matter, but applied practice, feedback and
                industry exposure help turn knowledge into workplace contribution.
              </p>
            </article>
            <article className="card reveal">
              <p className="card-kicker">02 / Visibility</p>
              <h3>
                Capability can be <em>hard to recognise.</em>
              </h3>
              <p>
                Resumes and self-reported skills are incomplete signals. Practical
                ability can be difficult to compare across backgrounds.
              </p>
            </article>
            <article className="card reveal">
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

      {/* 04 — The solution */}
      <section className="section section-dark" id="solution">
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
          <div className="card-grid card-grid-4 solution-steps">
            {solutionSteps.map((step) => (
              <article className="card card-dark reveal" key={step.title}>
                <Model3D variant={step.model} className="model-3d-step" />
                <p className="card-kicker">{step.step}</p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <p className="card-tags">{step.tags}</p>
              </article>
            ))}
          </div>
          <p className="section-foot reveal">
            <span>Learning → Capability → Evidence → Opportunity</span>
            <span>One connected career journey</span>
          </p>
        </div>
      </section>

      {/* 05 — The signals */}
      <section className="section">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 05 / The signals
            </p>
            <h2>
              The gap is <em>measurable.</em>
            </h2>
            <p>
              Different studies, samples and definitions. Together, they highlight
              why readiness and evaluation deserve a closer look.
            </p>
          </div>
          <div className="stats-grid">
            {proof.map(([value, label, source], i) => (
              <article className="stat reveal" key={source + value}>
                <p className="stat-index">0{i + 1}</p>
                <p className="stat-value">{value}</p>
                <p className="stat-label">{label}</p>
                <p className="stat-source">{source}</p>
              </article>
            ))}
          </div>
          <p className="caveat reveal">
            Source context: Mercer 2025 employability index; HirePro 2026 survey;
            TeamLease EdTech 2026 study. These studies use different samples and
            definitions and should not be read as directly comparable measures.
          </p>
        </div>
      </section>

      {/* 06 — The ecosystem */}
      <section className="section section-tint" id="ecosystem">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 06 / The CareerStarts ecosystem
            </p>
            <h2>
              From learning to <em>opportunity.</em>
            </h2>
            <p>
              CareerStarts is an integrated career-tech ecosystem connecting
              students, recruiters and colleges across learning, practical skill
              development, talent evaluation, opportunities and career progression.
            </p>
          </div>
          <div className="card-grid card-grid-3">
            <article className="card reveal">
              <p className="card-kicker">01 / Build capability</p>
              <h3>
                CareerStarts <em>Practice</em>
              </h3>
              <p>
                Role-oriented learning, practical assignments and assessments
                designed to build capability and produce evidence of understanding.
              </p>
              <p className="card-tags">Learn · Practise · Improve</p>
            </article>
            <article className="card card-feature reveal">
              <p className="card-kicker">02 / Connect to opportunity</p>
              <h3>
                CareerStarts <em>Jobs</em>
              </h3>
              <p>
                Job and internship discovery, candidate profiles, applications and
                recruiter workflows, with skill evidence as an additional
                evaluation signal.
              </p>
              <p className="card-tags">Discover · Demonstrate · Connect</p>
            </article>
            <article className="card reveal">
              <p className="card-kicker">03 / Support the institution</p>
              <h3>
                College <em>Command Centre</em>
              </h3>
              <p>
                Institutional tools for student development, placement coordination,
                recruiter engagement, follow-up and outcome visibility.
              </p>
              <p className="card-tags">Support · Coordinate · Track</p>
            </article>
          </div>
          <p className="caveat reveal">
            Product note: Jobs and Practice are under development / internal
            testing. The ecosystem describes the product direction, not a claim
            that every layer is currently live.
          </p>
        </div>
      </section>

      {/* 07 — Audiences */}
      <section className="section" id="audiences">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 07 / Built for the people in the journey
            </p>
            <h2>
              Three sides. <em>One shared goal.</em>
            </h2>
          </div>
          <div className="card-grid card-grid-3">
            <article className="card audience-card reveal">
              <GraduationCap size={28} aria-hidden="true" />
              <p className="card-kicker">For candidates</p>
              <h3>
                Your skills deserve to be <em>seen.</em>
              </h3>
              <p>
                Build a professional profile, demonstrate what you know, collect
                evidence of your work and discover opportunities that fit your
                direction.
              </p>
            </article>
            <article className="card audience-card reveal">
              <BriefcaseBusiness size={28} aria-hidden="true" />
              <p className="card-kicker">For recruiters</p>
              <h3>
                Look beyond the <em>resume.</em>
              </h3>
              <p>
                Explore candidate profiles and skill evidence as additional signals
                to support screening, evaluation and hiring decisions.
              </p>
            </article>
            <article className="card audience-card reveal">
              <Users size={28} aria-hidden="true" />
              <p className="card-kicker">For colleges</p>
              <h3>
                Make progress <em>visible.</em>
              </h3>
              <p>
                Support student development, coordinate placement activity and build
                a clearer view of applications and outcomes.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 08 — Trust layer */}
      <section className="section section-tint" id="trust-layer">
        <div className="container trust-layout">
          <div className="trust-visual reveal">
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
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 08 / The shared trust layer
            </p>
            <h2>
              Trust is built into <em>the process.</em>
            </h2>
            <p>
              CareerStarts Integrity Engine is designed to make assessments more
              trustworthy without treating candidates like suspects. It brings
              together multiple proportionate signals so that genuine capability
              can be recognised and unusual patterns can be reviewed in context.
            </p>
            <h3>How the approach works</h3>
            <ul className="trust-points">
              <li>
                <strong>Role-relevant tasks:</strong> assess applied understanding,
                not just memorised answers.
              </li>
              <li>
                <strong>Similarity and anomaly signals:</strong> surface patterns
                that may need a closer look, without making automatic accusations.
              </li>
              <li>
                <strong>Follow-up verification:</strong> give candidates a fair
                chance to explain their reasoning or demonstrate understanding
                again.
              </li>
              <li>
                <strong>Auditable evidence and human review:</strong> keep
                decisions explainable, proportionate and reviewable.
              </li>
            </ul>
            <p className="trust-disclaimer">
              Automated flags are not proof of misconduct. The goal is fair
              verification, not invasive surveillance.
            </p>
          </div>
        </div>
      </section>

      {/* 09 — Career Passport vision */}
      <section className="section section-dark">
        <div className="container passport-layout">
          <div className="section-head reveal">
            <p className="eyebrow">
              <span aria-hidden="true" /> 09 / The long-term vision — Career Passport
            </p>
            <h2>
              A career that <em>grows with you.</em>
            </h2>
            <p>
              More than a static resume: a continuously evolving, user-controlled
              professional identity bringing together learning, skills, projects,
              assessments, achievements, credentials and work experience.
            </p>
            <ul className="tag-list" aria-label="Career Passport contents">
              <li>Skills</li>
              <li>Projects</li>
              <li>Learning</li>
              <li>Experience</li>
            </ul>
            <p className="passport-note">Portable · User-controlled · Evolving</p>
          </div>
          <div className="passport-visual reveal">
            <Model3D variant="passport" className="model-3d-passport" />
            <p>
              Your work. <em>Your proof.</em>
            </p>
          </div>
        </div>
      </section>

      {/* 10 — Business model */}
      <section className="section">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow-dark">
              <span aria-hidden="true" /> 10 / A proposed business model
            </p>
            <h2>
              Built to serve <em>three sides.</em>
            </h2>
          </div>
          <div className="card-grid card-grid-3">
            <article className="card reveal">
              <p className="card-kicker">01</p>
              <h3>Student plans</h3>
              <p>
                Subscriptions for enhanced career tools and capability-building
                experiences.
              </p>
            </article>
            <article className="card reveal">
              <p className="card-kicker">02</p>
              <h3>Recruiter plans</h3>
              <p>
                Hiring and evaluation workflows for employers seeking useful
                candidate signals.
              </p>
            </article>
            <article className="card reveal">
              <p className="card-kicker">03</p>
              <h3>Institutional plans</h3>
              <p>
                College-level student development and placement management
                capabilities.
              </p>
            </article>
          </div>
          <p className="caveat reveal">
            Pricing, unit economics, willingness to pay and repeat usage remain
            under validation.
          </p>
        </div>
      </section>

      {/* 11 — Where we are */}
      <section className="section section-tint">
        <div className="container stage-layout reveal">
          <p className="eyebrow eyebrow-dark">
            <span aria-hidden="true" /> 11 / Where we are — early stage, building
          </p>
          <h2>
            An ambitious direction. <em>Built step by step.</em>
          </h2>
          <p>
            CareerStarts is at an early product stage. Jobs and Practice are under
            development / internal testing. The next milestones are to validate
            repeat usage, willingness to pay, recruiter value and institutional
            workflows.
          </p>
          <ul className="tag-list tag-list-light" aria-label="Current validation focus">
            <li>Product validation</li>
            <li>Repeat usage</li>
            <li>Willingness to pay</li>
            <li>Trust &amp; evidence</li>
          </ul>
        </div>
      </section>

      {/* Finale + footer */}
      <section className="final-section">
        <div className="container final-layout reveal">
          <p className="eyebrow">
            <span aria-hidden="true" /> CareerStarts — Learn. Practise. Grow.
          </p>
          <h2>
            Let skills <em>lead the way.</em>
          </h2>
          <p>
            Connect what people learn with what they can demonstrate, and where
            they can go next.
          </p>
          <div className="final-actions">
            <a className="button button-primary" href="#ecosystem">
              Start a conversation <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="button button-ghost-light" href="#journey">
              Walk the bridge again <ArrowUp size={15} aria-hidden="true" />
            </a>
          </div>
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
              <a href="#solution">Our solution</a>
              <a href="#ecosystem">Ecosystem</a>
              <a href="#audiences">For you</a>
              <a href="#trust-layer">Trust</a>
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
