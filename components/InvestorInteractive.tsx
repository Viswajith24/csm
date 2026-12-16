'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ClipboardCheck,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import Model3D, { type ModelVariant } from '@/components/Model3D';

/**
 * Interactive, investor-facing pieces below the hero: chapter progress,
 * animated signal visualisations, the solution stepper, audience tabs and
 * the tilting Career Passport. All animation respects reduced motion and
 * pauses off-screen; every number shown is a sourced stat from the page copy.
 */

function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function useCountUp(target: number, active: boolean, duration = 1500) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      raf = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(raf);
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return value;
}

/* ---------------- Chapter progress rail + reading bar ---------------- */

const chapters = [
  { id: 'why', label: 'The gap' },
  { id: 'signals', label: 'Why now' },
  { id: 'solution', label: 'Solution' },
  { id: 'ecosystem', label: 'Ecosystem' },
  { id: 'audiences', label: 'For you' },
  { id: 'trust-layer', label: 'Trust' },
  { id: 'passport', label: 'Passport' },
  { id: 'model', label: 'Model' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'finale', label: 'Finale' },
];

export function ChapterProgress() {
  const [active, setActive] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-38% 0px -52% 0px' },
    );
    sections.forEach((s) => observer.observe(s));

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <nav className="chapter-rail" aria-label="Page chapters">
        <ol>
          {chapters.map((chapter, i) => (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                className={active === chapter.id ? 'is-active' : ''}
                aria-current={active === chapter.id ? 'true' : undefined}
              >
                <span className="chapter-dot" aria-hidden="true" />
                <span className="chapter-label">
                  {String(i + 2).padStart(2, '0')} · {chapter.label}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/* ---------------- Signals: animated, sourced data viz ---------------- */

export function SignalsViz() {
  const { ref, inView } = useInView<HTMLDivElement>(0.08);
  const employable = useCountUp(42.6, inView);
  const corporate = useCountUp(9, inView);
  const student = useCountUp(68, inView);
  const hei = useCountUp(75, inView);
  const cgpa = useCountUp(21, inView);

  const circumference = 2 * Math.PI * 52;

  return (
    <div ref={ref} className={`signals-grid ${inView ? 'is-inview' : ''}`}>
      <article className="signal-card signal-card-wide">
        <p className="signal-kicker">The readiness perception gap</p>
        <div className="signal-compare">
          <div className="signal-bar-row">
            <span className="signal-bar-label">Corporate view of Day-1 readiness</span>
            <span className="signal-bar-track">
              <span
                className="signal-bar-fill signal-bar-corporate"
                style={{ width: inView ? '9%' : '0%' }}
              />
            </span>
            <strong>{Math.round(corporate)}%</strong>
          </div>
          <div className="signal-bar-row">
            <span className="signal-bar-label">Student view of Day-1 readiness</span>
            <span className="signal-bar-track">
              <span
                className="signal-bar-fill signal-bar-student"
                style={{ width: inView ? '68%' : '0%' }}
              />
            </span>
            <strong>{Math.round(student)}%</strong>
          </div>
        </div>
        <p className="signal-read">
          A 59-point gap between how ready students feel and how ready employers
          judge them to be. That gap is the problem CareerStarts is built to close.
        </p>
        <p className="signal-source">HirePro 2026</p>
      </article>

      <article className="signal-card signal-card-donut">
        <p className="signal-kicker">Rated employable</p>
        <div className="signal-donut-wrap">
          <svg viewBox="0 0 128 128" role="img" aria-label="42.6 percent of Indian graduates applying for jobs rated employable, Mercer 2025">
            <circle className="donut-track" cx="64" cy="64" r="52" />
            <circle
              className="donut-value"
              cx="64"
              cy="64"
              r="52"
              strokeDasharray={circumference}
              strokeDashoffset={inView ? circumference * (1 - 0.426) : circumference}
            />
          </svg>
          <p className="signal-donut-number">{employable.toFixed(1)}%</p>
        </div>
        <p className="signal-read">
          of Indian graduates applying for jobs rated employable.
        </p>
        <p className="signal-source">Mercer 2025</p>
      </article>

      <article className="signal-card">
        <p className="signal-kicker">Institutions not industry-ready</p>
        <p className="signal-big">~{Math.round(hei)}%</p>
        <span className="signal-bar-track signal-bar-track-solo">
          <span className="signal-bar-fill signal-bar-hei" style={{ width: inView ? '75%' : '0%' }} />
        </span>
        <p className="signal-read">of surveyed HEIs reported not industry-ready.</p>
        <p className="signal-source">TeamLease EdTech 2026</p>
      </article>

      <article className="signal-card signal-card-cgpa">
        <p className="signal-kicker">Beyond CGPA — so far</p>
        <p className="signal-big">{Math.round(cgpa)}%</p>
        <span className="signal-bar-track signal-bar-track-solo">
          <span className="signal-bar-fill signal-bar-cgpa" style={{ width: inView ? '21%' : '0%' }} />
        </span>
        <p className="signal-read">
          of corporates fully moved away from CGPA influence — the shift to
          evidence-based hiring has begun, but most of the journey remains.
        </p>
        <p className="signal-source">HirePro 2026</p>
      </article>
    </div>
  );
}

/* ---------------- Solution stepper ---------------- */

type SolutionStep = {
  title: string;
  kicker: string;
  body: string;
  tags: string;
  output: string;
  model: ModelVariant;
};

const solutionSteps: SolutionStep[] = [
  {
    title: 'Learn',
    kicker: '01 / Build foundations',
    body: 'Explore structured, role-oriented learning that helps candidates build relevant knowledge and understand the expectations of a chosen career path.',
    tags: 'Knowledge · Direction · Foundations',
    output: 'A clear direction, not a pile of courses',
    model: 'book',
  },
  {
    title: 'Practise',
    kicker: '02 / Apply knowledge',
    body: 'Work through practical assignments and role-related assessments that move learning beyond passive completion into applied problem-solving.',
    tags: 'Tasks · Practice · Feedback',
    output: 'Applied work that can be reviewed',
    model: 'target',
  },
  {
    title: 'Demonstrate',
    kicker: '03 / Show capability',
    body: 'Bring together assessment outcomes, projects and skill evidence to give candidates a clearer way to communicate capability beyond a list of resume claims.',
    tags: 'Evidence · Context · Verification',
    output: 'Evidence a recruiter can actually inspect',
    model: 'badge',
  },
  {
    title: 'Connect',
    kicker: '04 / Move forward',
    body: 'Discover jobs and internships, apply with a richer profile and help recruiters consider skill evidence alongside experience and other relevant signals.',
    tags: 'Discovery · Application · Opportunity',
    output: 'Opportunities matched to demonstrated skill',
    model: 'nodes',
  },
];

export function SolutionStepper() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!inView || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(
      () => setActive((a) => (a + 1) % solutionSteps.length),
      4200,
    );
    return () => window.clearInterval(timer);
  }, [inView, paused]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const next = (active + delta + solutionSteps.length) % solutionSteps.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const step = solutionSteps[active];

  return (
    <div
      ref={ref}
      className="stepper"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="stepper-tabs"
        role="tablist"
        aria-label="How CareerStarts works"
        onKeyDown={onKeyDown}
      >
        <span className="stepper-line" aria-hidden="true">
          <span style={{ transform: `scaleY(${(active + 1) / solutionSteps.length})` }} />
        </span>
        {solutionSteps.map((s, i) => (
          <button
            key={s.title}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`solution-tab-${i}`}
            aria-selected={active === i}
            aria-controls="solution-panel"
            tabIndex={active === i ? 0 : -1}
            className={`stepper-tab ${active === i ? 'is-active' : ''} ${i < active ? 'is-done' : ''}`}
            onClick={() => setActive(i)}
            onPointerEnter={() => setActive(i)}
          >
            <span className="stepper-node" aria-hidden="true">
              {i < active ? <Check size={15} /> : i + 1}
            </span>
            <span className="stepper-tab-text">
              <strong>{s.title}</strong>
              <small>{s.kicker.split('/ ')[1]}</small>
            </span>
            <ArrowRight size={17} aria-hidden="true" className="stepper-arrow" />
          </button>
        ))}
      </div>

      <div
        className="stepper-panel"
        role="tabpanel"
        id="solution-panel"
        aria-labelledby={`solution-tab-${active}`}
        key={step.title}
      >
        <div className="stepper-model" aria-hidden="true">
          <Model3D variant={step.model} className="model-3d-stepper" />
          <span className="stepper-model-ring" />
        </div>
        <div className="stepper-copy">
          <p className="card-kicker">{step.kicker}</p>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          <p className="stepper-output">
            <Sparkles size={16} aria-hidden="true" /> {step.output}
          </p>
          <p className="card-tags">{step.tags}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Audience tabs ---------------- */

type Audience = {
  id: string;
  label: string;
  icon: ReactNode;
  headline: ReactNode;
  body: string;
  points: string[];
  mockTitle: string;
  mockRows: Array<[string, string]>;
};

const audiences: Audience[] = [
  {
    id: 'candidates',
    label: 'Candidates',
    icon: <GraduationCap size={20} aria-hidden="true" />,
    headline: (
      <>
        Your skills deserve to be <em>seen.</em>
      </>
    ),
    body: 'Build a professional profile, demonstrate what you know, collect evidence of your work and discover opportunities that fit your direction.',
    points: ['Practise role-relevant tasks', 'Collect evidence, not just claims', 'Apply with a richer profile'],
    mockTitle: 'Capability profile',
    mockRows: [
      ['Practical task', 'Evidence attached'],
      ['Project work', 'Ready to show'],
      ['Skill assessment', 'Context included'],
    ],
  },
  {
    id: 'recruiters',
    label: 'Recruiters',
    icon: <BriefcaseBusiness size={20} aria-hidden="true" />,
    headline: (
      <>
        Look beyond the <em>resume.</em>
      </>
    ),
    body: 'Explore candidate profiles and skill evidence as additional signals to support screening, evaluation and hiring decisions.',
    points: ['Skill evidence alongside experience', 'Richer context for screening', 'Fair, reviewable signals'],
    mockTitle: 'Candidate evidence',
    mockRows: [
      ['Demonstrated skill', 'Inspectable'],
      ['Assessment outcome', 'With context'],
      ['Verification', 'Human review'],
    ],
  },
  {
    id: 'colleges',
    label: 'Colleges',
    icon: <Users size={20} aria-hidden="true" />,
    headline: (
      <>
        Make progress <em>visible.</em>
      </>
    ),
    body: 'Support student development, coordinate placement activity and build a clearer view of applications and outcomes.',
    points: ['Student development in one place', 'Placement coordination', 'Outcome visibility'],
    mockTitle: 'College Command Centre',
    mockRows: [
      ['Student progress', 'Visible'],
      ['Placement activity', 'Coordinated'],
      ['Recruiter engagement', 'Tracked'],
    ],
  },
];

export function AudienceTabs() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (active + delta + audiences.length) % audiences.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const audience = audiences[active];

  return (
    <div className="audience-tabs">
      <div className="audience-tablist" role="tablist" aria-label="Who CareerStarts serves" onKeyDown={onKeyDown}>
        {audiences.map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`audience-tab-${a.id}`}
            aria-selected={active === i}
            aria-controls="audience-panel"
            tabIndex={active === i ? 0 : -1}
            className={active === i ? 'is-active' : ''}
            onClick={() => setActive(i)}
          >
            {a.icon}
            {a.label}
          </button>
        ))}
        <span
          className="audience-tab-glider"
          aria-hidden="true"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
      </div>

      <div
        className="audience-panel"
        role="tabpanel"
        id="audience-panel"
        aria-labelledby={`audience-tab-${audience.id}`}
        key={audience.id}
      >
        <div className="audience-copy">
          <p className="card-kicker">For {audience.label.toLowerCase()}</p>
          <h3>{audience.headline}</h3>
          <p>{audience.body}</p>
          <ul className="audience-points">
            {audience.points.map((point) => (
              <li key={point}>
                <Check size={16} aria-hidden="true" /> {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="audience-mock" aria-hidden="true">
          <div className="mock-window">
            <div className="mock-window-bar">
              <span />
              <span />
              <span />
              <strong>{audience.mockTitle}</strong>
            </div>
            {audience.mockRows.map(([label, status], i) => (
              <div className="mock-row" key={label} style={{ animationDelay: `${i * 0.12}s` }}>
                <span className="mock-row-icon">
                  {i === 0 ? <Target size={15} /> : i === 1 ? <Layers size={15} /> : <BadgeCheck size={15} />}
                </span>
                <span className="mock-row-label">{label}</span>
                <span className="mock-row-status">{status}</span>
              </div>
            ))}
            <p className="mock-caption">Illustrative interface</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Career Passport tilt card ---------------- */

const passportEntries: Array<[string, string, ReactNode]> = [
  ['Skills', 'Demonstrated, with evidence', <Target size={17} key="s" aria-hidden="true" />],
  ['Projects', 'Work you can show', <Layers size={17} key="p" aria-hidden="true" />],
  ['Learning', 'Progress over time', <GraduationCap size={17} key="l" aria-hidden="true" />],
  ['Experience', 'Roles and achievements', <BriefcaseBusiness size={17} key="e" aria-hidden="true" />],
];

export function PassportCard() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { ref: wrapRef, inView } = useInView<HTMLDivElement>(0.3);

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--tilt-y', `${(x - 0.5) * 14}deg`);
    card.style.setProperty('--tilt-x', `${(0.5 - y) * 12}deg`);
    card.style.setProperty('--sheen-x', `${x * 100}%`);
    card.style.setProperty('--sheen-y', `${y * 100}%`);
  }, []);

  const onPointerLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--tilt-y', '0deg');
    card.style.setProperty('--tilt-x', '0deg');
  }, []);

  return (
    <div ref={wrapRef} className={`passport-card-wrap ${inView ? 'is-inview' : ''}`}>
      <div
        ref={cardRef}
        className="passport-card"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className="passport-card-head">
          <span>
            <ShieldCheck size={18} aria-hidden="true" /> Career Passport
          </span>
          <span className="passport-card-chip">CS</span>
        </div>
        <p className="passport-card-title">
          Your work. <em>Your proof.</em>
        </p>
        <ul className="passport-entries">
          {passportEntries.map(([label, detail, icon], i) => (
            <li key={label} style={{ transitionDelay: `${0.15 + i * 0.14}s` }}>
              <span className="passport-entry-icon">{icon}</span>
              <span>
                <strong>{label}</strong>
                <small>{detail}</small>
              </span>
              <BadgeCheck size={18} aria-hidden="true" className="passport-entry-check" />
            </li>
          ))}
        </ul>
        <p className="passport-card-foot">
          <ClipboardCheck size={15} aria-hidden="true" /> Portable · User-controlled · Evolving
        </p>
        <span className="passport-sheen" aria-hidden="true" />
      </div>
      <span className="passport-orbit passport-orbit-a" aria-hidden="true">
        <Building2 size={16} /> Opportunity
      </span>
      <span className="passport-orbit passport-orbit-b" aria-hidden="true">
        <Sparkles size={16} /> Evidence
      </span>
    </div>
  );
}
