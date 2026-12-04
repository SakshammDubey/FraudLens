
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  Command,
  Database,
  Eye,
  EyeOff,
  Fingerprint,
  Gauge,
  Layers3,
  LoaderCircle,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  askInvestigationQuestion,
  clearToken,
  currentUser,
  fetchInvestigation,
  fetchTransactions,
  getToken,
  login,
  register,
  type AssistantResponse,
  type Investigation,
  type Transaction,
  type AuthUser,
  fetchStreamingTransactions,
  type StreamingTransaction,
  evaluateManualTransaction,
  type ManualEvaluationRequest,
  type ManualEvaluationResponse,
  fetchManualEvaluations,
  type SavedManualEvaluation,
  submitLiveTransaction,
  type LiveTransactionRequest,
} from './api'
import './index.css'

type User = AuthUser
type Page = 'overview' | 'transactions' | 'investigations' | 'live'
type AuthMode = 'login' | 'register'

const FEATURE_DISPLAY_LABELS: Record<string, string> = {
  TransactionAmt: 'Transaction Amount',
  ProductCD: 'Product Category',
  card4: 'Card Network',
  card6: 'Card Type',
  P_emaildomain: 'Email Domain',
  card1: 'Card ID 1',
  card2: 'Card ID 2',
  card3: 'Card ID 3',
  card5: 'Card ID 5',
  addr1: 'Address ID',
  dist1: 'Distance',
  C1: 'Count C1',
  C2: 'Count C2',
  C3: 'Count C3',
  C5: 'Count C5',
  C6: 'Count C6',
  C9: 'Count C9',
  D1: 'Time Delta D1',
  D2: 'Time Delta D2',
  D3: 'Time Delta D3',
  D4: 'Time Delta D4',
  D10: 'Time Delta D10',
  D15: 'Time Delta D15',
}

const ADVANCED_NUMERIC_FIELDS: {
  key: string
  label: string
  placeholder: string
}[] = [
  { key: 'card1', label: 'Card identifier 1', placeholder: 'e.g. 13926' },
  { key: 'card2', label: 'Card identifier 2', placeholder: 'e.g. 321' },
  { key: 'card3', label: 'Card identifier 3', placeholder: 'e.g. 150' },
  { key: 'card5', label: 'Card identifier 5', placeholder: 'e.g. 226' },
  { key: 'addr1', label: 'Address identifier', placeholder: 'e.g. 315' },
  { key: 'dist1', label: 'Distance feature', placeholder: 'e.g. 19' },
  { key: 'C1', label: 'Count feature C1', placeholder: 'e.g. 1' },
  { key: 'C2', label: 'Count feature C2', placeholder: 'e.g. 1' },
  { key: 'C3', label: 'Count feature C3', placeholder: 'e.g. 0' },
  { key: 'C5', label: 'Count feature C5', placeholder: 'e.g. 0' },
  { key: 'C6', label: 'Count feature C6', placeholder: 'e.g. 1' },
  { key: 'C9', label: 'Count feature C9', placeholder: 'e.g. 1' },
  { key: 'D1', label: 'Time-delta D1', placeholder: 'e.g. 14' },
  { key: 'D2', label: 'Time-delta D2', placeholder: 'e.g. 14' },
  { key: 'D3', label: 'Time-delta D3', placeholder: 'e.g. 13' },
  { key: 'D4', label: 'Time-delta D4', placeholder: 'e.g. 94' },
  { key: 'D10', label: 'Time-delta D10', placeholder: 'e.g. 13' },
  { key: 'D15', label: 'Time-delta D15', placeholder: 'e.g. 0' },
]

const money = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)

const shortId = (id: number) => `TX-${String(id).slice(-7)}`
const initials = (email: string) => email.slice(0, 1).toUpperCase()

function Brand({ mini = false }: { mini?: boolean }) {
  return (
    <div className="brand">
      <span className="brand-mark">
        <ShieldCheck size={20} />
      </span>
      <span>
        FraudLens
        {!mini && <small>RISK INTELLIGENCE</small>}
      </span>
    </div>
  )
}

function Orb() {
  return (
    <div className="orb-scene" aria-hidden="true">
      <div className="orb-halo" />
      <div className="orb-ring orb-ring-one" />
      <div className="orb-ring orb-ring-two" />
      <div className="orb-ring orb-ring-three" />
      <div className="orb-core">
        <div className="orb-shine" />
        <div className="orb-grid" />
        <div className="orb-continent" />
      </div>
      <i className="orb-node node-one" />
      <i className="orb-node node-two" />
      <i className="orb-node node-three" />
      <div className="orb-caption">
        <span className="status-dot" />
        RISK SIGNALS / MODEL INFERENCE
      </div>
    </div>
  )
}

function RiskChip({
  tx,
}: {
  tx: Pick<Transaction, 'prediction' | 'risk_score'>
}) {
  const high = tx.prediction === 'fraud'

  return (
    <span className={`risk-chip ${high ? 'risk-high' : 'risk-low'}`}>
      <span />
      {high ? 'REVIEW' : 'LOW RISK'}
    </span>
  )
}

/* PUBLIC LANDING PAGE */

function Landing({ onAuth }: { onAuth: (mode: AuthMode) => void }) {
  return (
    <main className="landing">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="site-header">
        <a href="#" aria-label="FraudLens home">
          <Brand />
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#capabilities">Capabilities</a>
          <a href="#methodology">Methodology</a>
        </nav>

        <div className="header-actions">
          <button className="button button-quiet" onClick={() => onAuth('login')}>
            Sign in
          </button>
          <button
            className="button button-primary header-action"
            onClick={() => onAuth('register')}
          >
            Open workspace <ArrowRight size={14} />
          </button>
        </div>
      </header>

      <section className="hero page-width">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            FRAUD INVESTIGATION / RISK INTELLIGENCE
          </div>

          <h1>
            See the signal.
            <br />
            Understand the <span className="accent-word">risk.</span>
          </h1>

          <p className="hero-description">
            A focused workspace for transaction risk scoring, review
            prioritisation, and structured investigation—built to make
            model output easier to inspect.
          </p>

          <div className="hero-actions">
            <button
              className="button button-primary button-large"
              onClick={() => onAuth('register')}
            >
              Enter the workspace <ArrowRight size={16} />
            </button>
            <button
              className="button button-outline button-large"
              onClick={() => onAuth('login')}
            >
              Explore workspace <ArrowRight size={16} />
            </button>
          </div>

          <div className="hero-proof">
            <span><ShieldCheck size={14} /> Explainable review workflow</span>
            <span><Database size={14} /> IEEE-CIS dataset</span>
            <span><Fingerprint size={14} /> Protected workspace</span>
          </div>
        </div>

        <div className="hero-visual">
          <Orb />
          <div className="floating-stat stat-top">
            <span>INFERENCE ENGINE</span>
            <strong><span className="status-dot" /> MODEL ONLINE</strong>
            <small>Baseline classifier · threshold 0.50</small>
          </div>
          <div className="floating-stat stat-bottom">
            <span>INVESTIGATION MODE</span>
            <strong>Risk <span>→</span> Evidence</strong>
            <small>Score · observations · review status</small>
          </div>
        </div>
      </section>

      <section className="page-width metrics-strip" aria-label="Dataset and model metrics">
        <div><span>590,540</span><small>HISTORICAL TRANSACTIONS</small></div>
        <div><span>3.50%</span><small>DATASET FRAUD PREVALENCE</small></div>
        <div><span>0.7772</span><small>BASELINE ROC-AUC</small></div>
        <div><span>0.1314</span><small>BASELINE AVERAGE PRECISION</small></div>
        <p>
          Dataset and baseline validation figures. They are not live banking
          statistics or production service-level guarantees.
        </p>
      </section>

      <section id="capabilities" className="page-width capabilities">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              BUILT FOR INSPECTION
            </div>
            <h2>From score to review.</h2>
          </div>
          <p>
            One coherent workflow from the first risk signal to a traceable,
            structured investigation view.
          </p>
        </div>

        <div className="capability-grid">
          <article className="capability-card">
            <span><Gauge size={20} /></span>
            <small>01 / SCORING</small>
            <h3>Risk prioritisation</h3>
            <p>
              Review model scores and threshold-based flags without
              confusing prediction with ground truth.
            </p>
            <ArrowUpRight className="card-arrow" />
          </article>

          <article className="capability-card">
            <span><Layers3 size={20} /></span>
            <small>02 / INVESTIGATION</small>
            <h3>Structured evidence</h3>
            <p>
              Inspect transaction attributes, missing-data observations,
              score, and review status in one place.
            </p>
            <ArrowUpRight className="card-arrow" />
          </article>

          <article className="capability-card">
            <span><Shield size={20} /></span>
            <small>03 / ACCESS</small>
            <h3>Protected workspace</h3>
            <p>
              Sign-in is required for the transaction explorer and
              individual investigation endpoint.
            </p>
            <ArrowUpRight className="card-arrow" />
          </article>
        </div>
      </section>

      <section id="methodology" className="page-width methodology-section">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          HOW FRAUDLENS WORKS
        </div>
        <h2>From transaction to investigation.</h2>
        <p className="methodology-intro">
          Historical transaction data is prepared, scored by a baseline
          classifier, and presented for analyst review. Flagged transactions
          can then be inspected through a structured investigation view.
        </p>

        <div className="methodology-steps">
          <article>
            <span>01</span>
            <h3>Transaction data</h3>
            <p>IEEE-CIS historical transaction records provide the input data.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Model scoring</h3>
            <p>A baseline classifier assigns a risk score to each transaction.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Risk review</h3>
            <p>Threshold-based flags help prioritise transactions for human review.</p>
          </article>
          <article>
            <span>04</span>
            <h3>Evidence inspection</h3>
            <p>Inspect transaction attributes and data observations for context.</p>
          </article>
        </div>

        <p className="methodology-disclaimer">
          Model scores are not proof of fraud. The current baseline does not
          establish causal explanations for individual predictions.
        </p>
      </section>

      <footer className="page-width site-footer">
        <span className="brand-mini"><ShieldCheck size={15} /> FraudLens</span>
        <span>Academic prototype · historical dataset replay</span>
        <span>Not connected to live financial institutions</span>
      </footer>
    </main>
  )
}


function AuthPage({
  initialMode,
  onSuccess,
  onBack,
}: {
  initialMode: AuthMode
  onSuccess: (user: User) => void
  onBack: () => void
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setConfirmation('')
    setBusy(true)

    try {
      if (mode === 'register') {
        const result = await register(email.trim(), password)

        if (result.confirmationRequired) {
          setConfirmation(
            result.message ||
            `A confirmation email has been requested for ${email.trim()}. Check your inbox and spam folder, then confirm your address before signing in.`,
          )
          setPassword('')
          return
        }

        if (!getToken()) {
          setConfirmation(
            'Your registration was received. Check your email for a confirmation link, then return here and sign in.',
          )
          setPassword('')
          return
        }

        onSuccess(result.user)
        return
      }

      const user = await login(email.trim(), password)
      onSuccess(user)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  if (confirmation) {
    return (
      <main className="auth-page">
        <div className="auth-backdrop" />

        <button className="auth-back" onClick={onBack}>
          <ChevronLeft size={15} /> Back to overview
        </button>

        <div className="auth-layout">
          <div className="auth-brand-side">
            <Brand />
            <div className="eyebrow" style={{ marginTop: 48 }}>
              <span className="eyebrow-line" />
              EMAIL VERIFICATION
            </div>
            <h1>
              One step
              <br />
              <span className="accent-word">remaining.</span>
            </h1>
            <p>
              Confirm your email address before accessing the FraudLens
              analyst workspace.
            </p>
            <div className="auth-assurance">
              <ShieldCheck size={23} />
              <span>
                <strong>Protected access</strong>
                <small>Supabase authentication</small>
              </span>
            </div>
            <Orb />
          </div>

          <section className="auth-card">
            <div className="auth-card-top">
              <span className="brand-mark"><BadgeCheck size={17} /></span>
              EMAIL CONFIRMATION
            </div>

            <h2>Check your inbox</h2>
            <p className="auth-subtitle">
              Registration has been received for <strong>{email.trim()}</strong>.
            </p>

            <div className="form-success" role="status">
              <BadgeCheck size={18} />
              <span>{confirmation}</span>
            </div>

            <p className="auth-legal">
              Open the confirmation link sent by Supabase. Once your email
              is confirmed, return here and sign in with your email and
              password. Registration alone does not open the dashboard.
            </p>

            <button
              className="button button-primary auth-submit"
              onClick={() => {
                setMode('login')
                setConfirmation('')
                setError('')
                setPassword('')
              }}
            >
              Continue to sign in <ArrowRight size={15} />
            </button>

            <button
              className="button button-outline auth-submit"
              onClick={onBack}
              style={{ marginTop: 10 }}
            >
              Back to overview
            </button>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <div className="auth-backdrop" />

      <button className="auth-back" onClick={onBack}>
        <ChevronLeft size={15} /> Back to overview
      </button>

      <div className="auth-layout">
        <div className="auth-brand-side">
          <Brand />

          <div className="eyebrow" style={{ marginTop: 48 }}>
            <span className="eyebrow-line" />
            SECURE ANALYST WORKSPACE
          </div>

          <h1>
            Investigate with
            <br />
            <span className="accent-word">clarity.</span>
          </h1>

          <p>
            Access transaction scoring, risk prioritisation, and structured
            investigation details in one focused workspace.
          </p>

          <div className="auth-assurance">
            <ShieldCheck size={23} />
            <span>
              <strong>Protected access</strong>
              <small>Token-authenticated API · Supabase auth</small>
            </span>
          </div>

          <Orb />
        </div>

        <section className="auth-card">
          <div className="auth-card-top">
            <span className="brand-mark"><Command size={17} /></span>
            FRAUDLENS ACCESS
          </div>

          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Sign in to continue to your workspace.'
              : 'Register to open your analyst workspace.'}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login')
                setError('')
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register')
                setError('')
              }}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password
              <div className="password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  minLength={mode === 'register' ? 8 : 1}
                  maxLength={128}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder={
                    mode === 'register'
                      ? 'At least 8 characters'
                      : 'Enter your password'
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>

            {error && (
              <div className="form-error" role="alert">
                <CircleAlert size={15} />
                {error}
              </div>
            )}

            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy ? (
                <LoaderCircle size={15} className="spin" />
              ) : (
                <ArrowRight size={15} />
              )}
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign in to workspace'
                  : 'Create account'}
            </button>
          </form>

          <p className="auth-legal">
            Authentication is handled by Supabase. If email confirmation is
            enabled, confirm your email address before signing in.
          </p>
        </section>
      </div>
    </main>
  )
}



function InvestigationModal({
  id,
  onClose,
}: {
  id: number
  onClose: () => void
}) {
  const [detail, setDetail] = useState<Investigation | null>(null)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState<
    'reasons' | 'profile' | 'quality'
  >('reasons')

  useEffect(() => {
    let cancelled = false

    fetchInvestigation(id)
      .then(value => {
        if (!cancelled) setDetail(value)
      })
      .catch(e => {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : 'Investigation failed',
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const investigation = detail?.investigation
  const contributions = investigation?.feature_contributions

  const renderContribution = (
    item: NonNullable<
      NonNullable<Investigation['investigation']['feature_contributions']>
    >['increases_risk'][number],
    direction: 'up' | 'down',
  ) => (
    <article
      key={item.key}
      className="observation-row"
      style={{
        alignItems: 'flex-start',
        padding: '14px 16px',
        gap: 12,
      }}
    >
      <span
        style={{
          flexShrink: 0,
          color: direction === 'up' ? '#e87967' : '#9bcf8a',
        }}
      >
        {direction === 'up' ? (
          <ArrowUpRight size={16} />
        ) : (
          <ChevronLeft
            size={16}
            style={{ transform: 'rotate(-45deg)' }}
          />
        )}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <strong>{item.label || item.key}</strong>
          <strong
            style={{
              color: direction === 'up' ? '#e87967' : '#9bcf8a',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {item.contribution > 0 ? '+' : ''}
            {item.contribution.toFixed(6)}
          </strong>
        </div>

        <p style={{ margin: '5px 0 0', overflowWrap: 'anywhere' }}>
          Feature: <code>{item.key}</code>
          {' · '}Observed value:{' '}
          <strong>
            {item.value === null || item.value === undefined
              ? 'Missing'
              : String(item.value)}
          </strong>
        </p>

        <p style={{ margin: '5px 0 0' }}>
          {item.value === null || item.value === undefined
            ? direction === 'up'
              ? 'This missing value contributes toward a higher fraud score in this model.'
              : 'This missing value contributes toward a lower fraud score in this model.'
            : direction === 'up'
              ? 'This feature value pushes the model prediction toward fraud.'
              : 'This feature value pushes the model prediction away from fraud.'}
        </p>
      </div>
    </article>
  )

  const profile = investigation?.transaction_profile ?? []
  const profileGroups = Array.from(
    profile.reduce((groups, field) => {
      const category = field.category || 'Other'
      const fields = groups.get(category) ?? []
      fields.push(field)
      groups.set(category, fields)
      return groups
    }, new Map<string, typeof profile>()),
  )

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="investigation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="investigation-title"
      >
        <div className="modal-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              CASE REVIEW / EVIDENCE REPORT
            </div>
            <h2 id="investigation-title">Transaction investigation</h2>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close investigation"
          >
            <X size={16} />
          </button>
        </div>

        <div className="investigation-body">
          {error ? (
            <div className="form-error" role="alert">
              <CircleAlert size={15} />
              {error}
            </div>
          ) : !detail || !investigation ? (
            <div className="empty-state">
              <LoaderCircle className="spin" size={18} />
              Loading investigation…
            </div>
          ) : (
            <>
              {/* Risk summary */}
              <div className="investigation-score">
                <div>
                  <span>MODEL RISK SCORE</span>
                  <strong
                    className={
                      detail.risk_score >= detail.threshold * 100
                        ? 'text-alert'
                        : ''
                    }
                  >
                    {detail.risk_score.toFixed(2)}
                    <small>%</small>
                  </strong>
                  <RiskChip tx={detail} />
                </div>

                <div className="score-gauge">
                  <span>{detail.risk_score.toFixed(0)}</span>
                  <small>/100</small>
                </div>
              </div>

              <div className="investigation-facts">
                <div>
                  <span>TRANSACTION ID</span>
                  <strong>{detail.transaction_id}</strong>
                </div>
                <div>
                  <span>AMOUNT</span>
                  <strong>{money(detail.amount)}</strong>
                </div>
                <div>
                  <span>PRODUCT</span>
                  <strong>{detail.product || 'Unknown'}</strong>
                </div>
                <div>
                  <span>DECISION THRESHOLD</span>
                  <strong>{(detail.threshold * 100).toFixed(0)}%</strong>
                </div>
              </div>

              {/* Main reason for the flag */}
              <section className="explanation-block">
                <h3>
                  <ShieldAlert size={16} />
                  Why was this transaction flagged?
                </h3>

                <p>{investigation.explanation}</p>

                <p>
                  {detail.prediction === 'fraud'
                    ? `The model score is ${detail.risk_score.toFixed(2)
                    }%, at or above the ${(detail.threshold * 100).toFixed(0)
                    }% review threshold. This is a model-generated flag, not a confirmed fraud finding.`
                    : `The model score is ${detail.risk_score.toFixed(2)
                    }%, below the ${(detail.threshold * 100).toFixed(0)
                    }% review threshold. A low score does not guarantee a legitimate transaction.`}
                </p>
              </section>

              {/* Section navigation */}
              <div
                className="auth-tabs"
                role="tablist"
                aria-label="Investigation details"
                style={{ margin: '22px 0 16px' }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'reasons'}
                  className={activeSection === 'reasons' ? 'active' : ''}
                  onClick={() => setActiveSection('reasons')}
                >
                  Risk factors
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'profile'}
                  className={activeSection === 'profile' ? 'active' : ''}
                  onClick={() => setActiveSection('profile')}
                >
                  Transaction profile
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'quality'}
                  className={activeSection === 'quality' ? 'active' : ''}
                  onClick={() => setActiveSection('quality')}
                >
                  Data quality
                </button>
              </div>

              {activeSection === 'reasons' && (
                <>
                  <section className="observation-block">
                    <h3>
                      <ArrowUpRight size={16} />
                      Factors increasing risk
                      <span style={{ marginLeft: 'auto', opacity: 0.7 }}>
                        {contributions?.increases_risk.length ?? 0}
                      </span>
                    </h3>

                    {contributions?.increases_risk.length ? (
                      contributions.increases_risk.map(item =>
                        renderContribution(item, 'up'),
                      )
                    ) : (
                      <p>
                        No positive feature contributions were returned by
                        the model.
                      </p>
                    )}
                  </section>

                  <section className="observation-block">
                    <h3>
                      <ArrowRight
                        size={16}
                        style={{ transform: 'rotate(180deg)' }}
                      />
                      Factors decreasing risk
                      <span style={{ marginLeft: 'auto', opacity: 0.7 }}>
                        {contributions?.decreases_risk.length ?? 0}
                      </span>
                    </h3>

                    {contributions?.decreases_risk.length ? (
                      contributions.decreases_risk.map(item =>
                        renderContribution(item, 'down'),
                      )
                    ) : (
                      <p>
                        No negative feature contributions were returned by
                        the model.
                      </p>
                    )}
                  </section>

                  {contributions && (
                    <section className="observation-block">
                      <h3>
                        <Activity size={15} /> Contribution consistency
                      </h3>
                      <p>
                        Method: {contributions.method} · Unit:{' '}
                        {contributions.unit}
                      </p>
                      <p>
                        Contributions sum:{' '}
                        {contributions.contribution_sum.toFixed(6)}
                      </p>
                      <p>
                        Model calculation consistency:{' '}
                        {contributions.consistency_check
                          ? 'Passed'
                          : 'Not verified'}
                      </p>
                    </section>
                  )}

                  <section className="observation-block">
                    <h3>
                      <Layers3 size={15} /> Investigation observations
                    </h3>

                    {investigation.observations.length ? (
                      investigation.observations.map((item, index) => (
                        <div className="observation-row" key={index}>
                          <span><CircleAlert size={12} /></span>
                          {item}
                        </div>
                      ))
                    ) : (
                      <p>No additional observations were returned.</p>
                    )}
                  </section>

                  <section className="explanation-block">
                    <h3>
                      <BadgeCheck size={15} /> Recommended review
                    </h3>
                    <p>{investigation.recommendation}</p>
                  </section>
                </>
              )}

              {activeSection === 'profile' && (
                <>
                  {profileGroups.length ? (
                    profileGroups.map(([category, fields]) => (
                      <section
                        className="observation-block"
                        key={category}
                      >
                        <h3>
                          <Database size={15} /> {category}
                        </h3>

                        {fields.map(field => (
                          <div
                            className="observation-row"
                            key={field.key}
                            style={{ alignItems: 'flex-start' }}
                          >
                            <span>
                              {field.available ? (
                                <BadgeCheck size={12} />
                              ) : (
                                <CircleAlert size={12} />
                              )}
                            </span>

                            <div style={{ flex: 1, minWidth: 0 }}>
                              <strong>{field.label}</strong>
                              <p style={{ margin: '4px 0 0' }}>
                                {field.value === null
                                  ? 'Missing'
                                  : String(field.value)}
                                {' · '}
                                <code>{field.key}</code>
                              </p>
                            </div>
                          </div>
                        ))}
                      </section>
                    ))
                  ) : (
                    <div className="empty-state">
                      No transaction profile fields were returned.
                    </div>
                  )}

                  <p className="modal-disclaimer">
                    IEEE-CIS contains anonymized and engineered fields.
                    Their exact real-world meanings may not be documented.
                    Individual values are not proof of suspicious activity.
                  </p>
                </>
              )}

              {activeSection === 'quality' && (
                <>
                  <div className="investigation-facts">
                    <div>
                      <span>TOTAL FIELDS</span>
                      <strong>{investigation.data_quality.total_fields}</strong>
                    </div>
                    <div>
                      <span>AVAILABLE</span>
                      <strong>
                        {investigation.data_quality.available_fields}
                      </strong>
                    </div>
                    <div>
                      <span>MISSING</span>
                      <strong>
                        {investigation.data_quality.missing_fields}
                      </strong>
                    </div>
                    <div>
                      <span>COMPLETENESS</span>
                      <strong>
                        {investigation.data_quality.completeness_percent.toFixed(1)}%
                      </strong>
                    </div>
                  </div>

                  <section className="observation-block">
                    <h3>
                      <CircleAlert size={15} /> Missing fields
                    </h3>

                    {investigation.data_quality.missing_field_labels.length ? (
                      investigation.data_quality.missing_field_labels.map(
                        (label, index) => (
                          <div className="observation-row" key={index}>
                            <span><CircleAlert size={12} /></span>
                            {label}
                          </div>
                        ),
                      )
                    ) : (
                      <p>
                        No missing fields were reported by the data-quality
                        analysis.
                      </p>
                    )}
                  </section>

                  <section className="observation-block">
                    <h3>
                      <Shield size={15} /> Model limitations
                    </h3>

                    {investigation.limitations.length ? (
                      investigation.limitations.map((item, index) => (
                        <div className="observation-row" key={index}>
                          <span><CircleAlert size={12} /></span>
                          {item}
                        </div>
                      ))
                    ) : (
                      <p>No additional limitations were returned.</p>
                    )}
                  </section>
                </>
              )}

              <p className="modal-disclaimer">
                Feature contributions explain how the trained model arrived
                at its score; they do not establish causation. Anonymized
                dataset attributes should not be interpreted as verified
                real-world behavior. Final decisions require human review.
              </p>

              <IntelligenceAssistant id={id} />
            </>
          )}
        </div>
      </section>
    </div>
  )
}

function IntelligenceAssistant({ id }: { id: number }) {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<AssistantResponse | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedQuestion = question.trim()

    if (trimmedQuestion.length < 3) {
      setError('Enter a question with at least 3 characters.')
      return
    }

    setBusy(true)
    setError('')
    setResult(null)

    try {
      const data = await askInvestigationQuestion(id, trimmedQuestion)
      setResult(data)
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to answer the question.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      className="observation-block"
      style={{ marginTop: 24 }}
      aria-labelledby="intelligence-assistant-title"
    >
      <h3 id="intelligence-assistant-title">
        <BookOpen size={16} />
        Intelligence assistant
        <span
          style={{
            marginLeft: 'auto',
            fontSize: 10,
            letterSpacing: '0.08em',
            opacity: 0.7,
          }}
        >
          RAG
        </span>
      </h3>

      <p>
        Ask a question about this transaction. FraudLens retrieves
        reference passages and writes an answer from them.
      </p>

      <form
        onSubmit={ask}
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'stretch',
          marginTop: 14,
        }}
      >
        <input
          value={question}
          onChange={event => setQuestion(event.target.value)}
          placeholder="Why is a high risk score not proof of fraud?"
          minLength={3}
          maxLength={1000}
          disabled={busy}
          aria-label="Question for the intelligence assistant"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '12px 14px',
            borderRadius: 9,
            border: '1px solid rgba(255,255,255,0.14)',
            background: 'rgba(255,255,255,0.035)',
            color: 'inherit',
            font: 'inherit',
          }}
        />

        <button
          className="button button-primary"
          type="submit"
          disabled={busy || question.trim().length < 3}
          style={{ flexShrink: 0 }}
        >
          {busy ? (
            <LoaderCircle size={15} className="spin" />
          ) : (
            <Send size={14} />
          )}
          {busy ? 'Answering…' : 'Ask'}
        </button>
      </form>

      {error && (
        <div
          className="form-error"
          role="alert"
          style={{ marginTop: 14 }}
        >
          <CircleAlert size={15} />
          {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: 20 }}>
          <div className="investigation-facts">
            <div>
              <span>TRANSACTION</span>
              <strong>{result.transaction_id}</strong>
            </div>
            <div>
              <span>MODEL RISK</span>
              <strong>{result.transaction.risk_score.toFixed(2)}%</strong>
            </div>
            <div>
              <span>PREDICTION</span>
              <strong>{result.transaction.prediction.toUpperCase()}</strong>
            </div>
            <div>
              <span>PASSAGES FOUND</span>
              <strong>{result.evidence_count}</strong>
            </div>
          </div>

          <section className="explanation-block" style={{ marginTop: 16 }}>
            <h3>Generated answer</h3>
            <p style={{ whiteSpace: 'pre-wrap' }}>{result.answer}</p>
          </section>

          <div style={{ marginTop: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 12 }}>
              Retrieved reference evidence
            </h3>

            {result.evidence.length === 0 ? (
              <p>No matching passages were found in the knowledge base.</p>
            ) : (
              result.evidence.map((item, index) => (
                <article
                  key={`${item.source}-${item.chunk}-${index}`}
                  style={{
                    padding: 14,
                    marginBottom: 10,
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.025)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginBottom: 9,
                    }}
                  >
                    <strong style={{ fontSize: 12, overflowWrap: 'anywhere' }}>
                      <BookOpen
                        size={13}
                        style={{
                          display: 'inline',
                          verticalAlign: 'middle',
                          marginRight: 7,
                        }}
                      />
                      {item.source}
                    </strong>

                    <span style={{ fontSize: 11, opacity: 0.7 }}>
                      Chunk {item.chunk} · Distance {item.distance.toFixed(4)}
                    </span>
                  </div>

                  <p style={{ lineHeight: 1.7, overflowWrap: 'anywhere' }}>
                    {item.text}
                  </p>
                </article>
              ))
            )}
          </div>

          <p className="modal-disclaimer">
            {result.disclaimer}
          </p>
        </div>
      )}
    </section>
  )
}

function ManualEvaluationPage() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [result, setResult] = useState<ManualEvaluationResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const updateValue = (key: string, value: string) => {
    setValues(current => ({ ...current, [key]: value }))
  }

  const resetForm = () => {
    setValues({})
    setResult(null)
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setResult(null)

    const amount = Number(values.TransactionAmt)

    if (
      !values.TransactionAmt?.trim() ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setError('Enter a valid transaction amount.')
      return
    }

    const payload: ManualEvaluationRequest = {
      TransactionAmt: amount,
    }

    for (const field of ADVANCED_NUMERIC_FIELDS) {
      const raw = values[field.key]?.trim()
      if (!raw) continue
      const parsed = Number(raw)
      if (!Number.isFinite(parsed)) {
        setError(`Enter a valid numeric value for ${field.label}.`)
        return
      }
      payload[field.key] = parsed
    }

    const categoricalKeys = [
      'ProductCD',
      'card4',
      'card6',
      'P_emaildomain',
    ]

    for (const key of categoricalKeys) {
      const value = values[key]?.trim()
      if (value) payload[key] = value
    }

    setLoading(true)

    try {
      const response = await evaluateManualTransaction(payload)
      setResult(response)
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Transaction evaluation failed.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="evaluation-page">
      <div className="evaluation-intro">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            FRAUD DETECTION / RISK ASSESSMENT
          </div>
          <h2>Evaluate a transaction</h2>
          <p>
            Enter basic transaction information to generate a
            model-based fraud risk assessment.
          </p>
        </div>

        <button
          type="button"
          className="evaluation-reset"
          onClick={resetForm}
        >
          <RefreshCw size={14} />
          Reset
        </button>
      </div>

      <form className="evaluation-form" onSubmit={handleSubmit}>
        <div className="evaluation-section">
          <h3>Transaction information</h3>

          <div className="evaluation-fields">
            <label className="evaluation-field">
              <span>
                Transaction amount (USD)
                <b className="required-mark"> *</b>
              </span>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={values.TransactionAmt ?? ''}
                onChange={event =>
                  updateValue('TransactionAmt', event.target.value)
                }
                placeholder="e.g. 250.00"
              />
            </label>

            <label className="evaluation-field">
              <span>Product category</span>
              <input
                type="text"
                value={values.ProductCD ?? ''}
                onChange={event =>
                  updateValue('ProductCD', event.target.value)
                }
                placeholder="e.g. W, H, C"
              />
            </label>

            <label className="evaluation-field">
              <span>Card network</span>
              <input
                type="text"
                value={values.card4 ?? ''}
                onChange={event =>
                  updateValue('card4', event.target.value)
                }
                placeholder="e.g. visa, mastercard"
              />
            </label>

            <label className="evaluation-field">
              <span>Card type</span>
              <input
                type="text"
                value={values.card6 ?? ''}
                onChange={event =>
                  updateValue('card6', event.target.value)
                }
                placeholder="e.g. credit, debit"
              />
            </label>

            <label className="evaluation-field">
              <span>Purchaser email domain</span>
              <input
                type="text"
                value={values.P_emaildomain ?? ''}
                onChange={event =>
                  updateValue('P_emaildomain', event.target.value)
                }
                placeholder="e.g. gmail.com"
              />
            </label>
          </div>

          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              onClick={() => setShowAdvanced(prev => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.03)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {showAdvanced
                ? 'Hide advanced model features'
                : 'Add advanced model features (18 optional)'}
            </button>

            {showAdvanced && (
              <div
                className="evaluation-fields"
                style={{ marginTop: 14 }}
              >
                {ADVANCED_NUMERIC_FIELDS.map(field => (
                  <label key={field.key} className="evaluation-field">
                    <span>{field.label}</span>
                    <input
                      type="number"
                      step="any"
                      value={values[field.key] ?? ''}
                      onChange={event =>
                        updateValue(field.key, event.target.value)
                      }
                      placeholder={field.placeholder}
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="evaluation-notice">
          <CircleAlert size={16} />
          <p>
            Only the transaction amount is required. Other attributes
            are optional. The model automatically handles missing
            features using its training pipeline. Predictions are
            estimates and require human verification.
          </p>
        </div>

        {error && (
          <div className="dashboard-error">
            <CircleAlert size={16} />
            {error}
          </div>
        )}

        <button
          type="submit"
          className="evaluation-submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle className="spin" size={16} />
              Assessing transaction...
            </>
          ) : (
            <>
              <ShieldCheck size={16} />
              Evaluate transaction
              <ArrowRight size={15} />
            </>
          )}
        </button>
      </form>

      {result && (
        <section className="evaluation-result">
          <div className="evaluation-result-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                MODEL EVALUATION
              </div>
              <h2>Assessment complete</h2>
            </div>

            <span
              className={`evaluation-prediction ${result.prediction === 'fraud'
                ? 'fraud'
                : 'legitimate'
                }`}
            >
              {result.prediction === 'fraud'
                ? 'REVIEW REQUIRED'
                : 'NOT FLAGGED'}
            </span>
          </div>

          <div className="evaluation-result-grid">
            <article className="evaluation-result-card">
              <span>FRAUD PROBABILITY</span>
              <strong>
                {(result.fraud_probability * 100).toFixed(2)}%
              </strong>
              <small>Model probability output</small>
            </article>

            <article className="evaluation-result-card">
              <span>RISK SCORE</span>
              <strong>{result.risk_score.toFixed(2)}</strong>
              <small>Out of 100</small>
            </article>

            <article className="evaluation-result-card">
              <span>FEATURE COVERAGE</span>
              <strong>
                {result.input_completeness.provided}/
                {result.input_completeness.total}
              </strong>
              <small>
                Model features supplied
              </small>
            </article>
          </div>

          <div className="evaluation-completeness">
            <div className="evaluation-completeness-heading">
              <span>Available model feature coverage</span>
              <strong>
                {result.input_completeness.percentage.toFixed(1)}%
              </strong>
            </div>
            <div className="evaluation-progress">
              <i
                style={{
                  width: `${result.input_completeness.percentage}%`,
                }}
              />
            </div>
          </div>

          <div className="evaluation-recommendation">
            <h3>Model recommendation</h3>
            <p>{result.recommendation}</p>
          </div>

          <div className="evaluation-limitations">
            <h3>Assessment limitations</h3>
            <ul>
              {result.limitations.map((limitation, index) => (
                <li key={index}>{limitation}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </section>
  )
}

type LiveFormValues = Record<keyof LiveTransactionRequest, string>

const initialLiveFormValues: LiveFormValues = {
  TransactionAmt: '',
  ProductCD: '',
  card4: '',
  card6: '',
  P_emaildomain: '',
}

const liveNumericFields: { key: keyof LiveTransactionRequest; label: string }[] = [
  { key: 'TransactionAmt', label: 'Transaction Amount' },
]


const liveCategoricalFields: { key: keyof LiveTransactionRequest; label: string; placeholder: string }[] = [
  { key: 'ProductCD', label: 'Product Code', placeholder: 'e.g. W' },
  { key: 'card4', label: 'Card Network', placeholder: 'e.g. visa' },
  { key: 'card6', label: 'Card Type', placeholder: 'e.g. credit' },
  { key: 'P_emaildomain', label: 'Purchaser Email Domain', placeholder: 'e.g. gmail.com' },
]

function LiveTransactionSubmissionForm({
  onSubmitted,
}: {
  onSubmitted: () => void | Promise<void>
}) {
  const [values, setValues] = useState<LiveFormValues>(initialLiveFormValues)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState<{
    event_id: string
    source_transaction_id: number
    message_id?: string
  } | null>(null)

  const updateField = (key: keyof LiveTransactionRequest, value: string) => {
    setValues(previous => ({ ...previous, [key]: value }))
    setError('')
    setSuccess(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess(null)

    const numericValues = liveNumericFields.map(field => ({
      key: field.key,
      value: Number(values[field.key]),
    }))

    if (numericValues.some(field => values[field.key].trim() === '')) {
      setError('Enter a valid transaction amount.')
      return
    }

    if (numericValues.some(field => !Number.isFinite(field.value))) {
      setError('Enter a valid number for every numeric feature.')
      return
    }

    if (Number(values.TransactionAmt) < 0) {
      setError('Transaction amount cannot be negative.')
      return
    }

    const categoricalValues = liveCategoricalFields.map(field =>
      values[field.key].trim(),
    )

    if (categoricalValues.some(value => value.length === 0)) {
      setError('Complete all four categorical features.')
      return
    }

    const payload: LiveTransactionRequest = {
      TransactionAmt: Number(values.TransactionAmt),
      ProductCD: values.ProductCD.trim(),
      card4: values.card4.trim(),
      card6: values.card6.trim(),
      P_emaildomain: values.P_emaildomain.trim(),
    }

    setSubmitting(true)

    try {
      const response = await submitLiveTransaction(payload)

      setSuccess({
        event_id: response.event_id,
        source_transaction_id: response.source_transaction_id,
        message_id: response.message_id,
      })

      setValues({ ...initialLiveFormValues })
      await onSubmitted()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Transaction submission failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 12px',
    borderRadius: 9,
    border: '1px solid rgba(255,255,255,0.12)',
    background: 'rgba(255,255,255,0.035)',
    color: 'inherit',
    outline: 'none',
    fontSize: 13,
  }

  const fieldStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 7,
    minWidth: 0,
  }

  return (
    <section
      className="table-panel"
      style={{ marginBottom: 22, padding: 22 }}
    >
      <div className="table-panel-head" style={{ marginBottom: 8 }}>
        <div>
          <h2>Submit a Live Transaction</h2>
          <p>
            Submit a complete transaction record to the streaming inference
            pipeline.
          </p>
        </div>
        <Zap size={20} />
      </div>

      <div
        style={{
          padding: '12px 14px',
          margin: '16px 0 22px',
          borderRadius: 10,
          background: 'rgba(59,130,246,0.07)',
          border: '1px solid rgba(59,130,246,0.18)',
          fontSize: 12,
          lineHeight: 1.6,
        }}
      >
        Complete all 5 live transaction attributes. The backend processes the
        event asynchronously through the model pipeline and imputes any
        remaining features from training statistics.
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 22 }}>
          <h3 style={{ marginBottom: 14 }}>Numeric Features</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))',
              gap: 8,
            }}
          >
            {liveNumericFields.map(field => (
              <label key={field.key} style={fieldStyle}>
                <span style={{ fontSize: 12, opacity: 0.8 }}>
                  {field.label} *
                </span>
                <input
                  type="number"
                  step="any"
                  min={field.key === 'TransactionAmt' ? 0 : undefined}
                  required
                  value={values[field.key]}
                  onChange={event =>
                    updateField(field.key, event.target.value)
                  }
                  placeholder="Enter value"
                  style={inputStyle}
                />
              </label>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <h3 style={{ marginBottom: 8 }}>Categorical Features</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 8,
            }}
          >
            {liveCategoricalFields.map(field => (
              <label key={field.key} style={fieldStyle}>
                <span style={{ fontSize: 12, opacity: 0.8 }}>
                  {field.label} *
                </span>
                <input
                  type="text"
                  required
                  value={values[field.key]}
                  onChange={event =>
                    updateField(field.key, event.target.value)
                  }
                  placeholder={field.placeholder}
                  style={inputStyle}
                />
              </label>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: 12,
              marginBottom: 8,
              borderRadius: 9,
              color: '#fca5a5',
              background: 'rgba(239,68,68,0.08)',
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              padding: 14,
              marginBottom: 8,
              borderRadius: 9,
              color: '#86efac',
              background: 'rgba(34,197,94,0.08)',
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            <strong>Transaction accepted for real-time processing.</strong>
            <div>Event ID: {success.event_id}</div>
            <div>Source Transaction ID: {success.source_transaction_id}</div>
            {success.message_id && (
              <div>Pub/Sub Message ID: {success.message_id}</div>
            )}
            <div style={{ opacity: 0.8, marginTop: 4 }}>
              Submission confirmed. Model processing will appear in the Live
              feed shortly.
            </div>
          </div>
        )}

        <button
          type="submit"
          className="button button-primary"
          disabled={submitting}
          style={{ minWidth: 190 }}
        >
          {submitting ? (
            <>
              <LoaderCircle size={16} className="spin" />
              Publishing...
            </>
          ) : (
            <>
              <Send size={16} />
              Submit Transaction
            </>
          )}
        </button>
      </form>
    </section>
  )
}


function Dashboard({
  user,
  onLogout,
}: {
  user: User
  onLogout: () => void
}) {
  const [page, setPage] = useState<Page>('overview')
  const [liveTransactions, setLiveTransactions] = useState<StreamingTransaction[]>([])
  const [liveTotal, setLiveTotal] = useState(0)
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState('')
  const [liveSearch, setLiveSearch] = useState('')
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [manualEvaluations, setManualEvaluations] = useState<
    SavedManualEvaluation[]
  >([])
  const [manualEvaluationsLoading, setManualEvaluationsLoading] =
    useState(false)
  const [manualEvaluationsError, setManualEvaluationsError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const load = useCallback(async (nextOffset: number) => {
    setLoading(true)
    setError('')

    try {
      const result = await fetchTransactions(20, nextOffset)
      setTransactions(result.transactions ?? [])
      setTotal(result.total ?? 0)
      setOffset(nextOffset)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load transactions')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadLiveTransactions = useCallback(async () => {
    setLiveLoading(true)
    setLiveError('')

    try {
      const response = await fetchStreamingTransactions(20, 0)
      setLiveTransactions(response.transactions ?? [])
      setLiveTotal(response.total ?? 0)
    } catch (e) {
      setLiveError(
        e instanceof Error ? e.message : 'Failed to load live transactions',
      )
    } finally {
      setLiveLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    void Promise.resolve().then(() => {
      if (!cancelled) void load(0)
    })

    return () => {
      cancelled = true
    }
  }, [load])

  useEffect(() => {
    if (page !== 'live') return

    let cancelled = false

    void Promise.resolve().then(() => {
      if (!cancelled) void loadLiveTransactions()
    })

    const interval = window.setInterval(() => {
      void loadLiveTransactions()
    }, 5000)

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [page, loadLiveTransactions])


  const loadManualEvaluations = useCallback(async () => {
    setManualEvaluationsLoading(true)
    setManualEvaluationsError('')

    try {
      const response = await fetchManualEvaluations()
      setManualEvaluations(response.evaluations ?? [])
    } catch (e) {
      setManualEvaluationsError(
        e instanceof Error
          ? e.message
          : 'Unable to load manual evaluations',
      )
    } finally {
      setManualEvaluationsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (page !== 'investigations') return

    let cancelled = false

    void Promise.resolve().then(() => {
      if (!cancelled) void loadManualEvaluations()
    })

    return () => {
      cancelled = true
    }
  }, [page, loadManualEvaluations])

  const filtered = useMemo(
    () =>
      transactions.filter(tx =>
        String(tx.transaction_id).includes(search.trim()),
      ),
    [transactions, search],
  )

  const liveFiltered = useMemo(() => {
    const query = liveSearch.trim().toLowerCase()

    return liveTransactions.filter(tx =>
      String(tx.source_transaction_id).toLowerCase().includes(query) ||
      tx.event_id.toLowerCase().includes(query),
    )
  }, [liveTransactions, liveSearch])

  const flagged = transactions.filter(tx => tx.prediction === 'fraud').length

  const averageRisk = transactions.length
    ? transactions.reduce((sum, tx) => sum + tx.risk_score, 0) /
    transactions.length
    : 0

  const riskDistribution = useMemo(() => {
    const buckets = [
      { label: '0–20%', count: 0, highRisk: false },
      { label: '20–40%', count: 0, highRisk: false },
      { label: '40–60%', count: 0, highRisk: false },
      { label: '60–80%', count: 0, highRisk: true },
      { label: '80–100%', count: 0, highRisk: true },
    ]

    for (const tx of transactions) {
      const index = Math.min(Math.floor(tx.risk_score / 20), 4)
      buckets[Math.max(index, 0)].count += 1
    }

    return buckets
  }, [transactions])

  const openPage = (next: Page) => {
    setPage(next)
    setSidebarOpen(false)
  }

  const refreshCurrentPage = () => {
    if (page === 'live') {
      void loadLiveTransactions()
    } else {
      void load(offset)
    }
  }

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <Brand />
        </div>

        <p className="side-label">WORKSPACE</p>

        <button
          className={`side-link ${page === 'overview' ? 'active' : ''}`}
          onClick={() => openPage('overview')}
        >
          <Gauge size={16} /> Overview
          {page === 'overview' && <i className="side-active-mark" />}
        </button>

        <button
          className={`side-link ${page === 'transactions' ? 'active' : ''}`}
          onClick={() => openPage('transactions')}
        >
          <Database size={16} /> Transaction explorer
          {page === 'transactions' && <i className="side-active-mark" />}
        </button>

        <button
          className={`side-link ${page === 'investigations' ? 'active' : ''}`}
          onClick={() => openPage('investigations')}
        >
          <ShieldAlert size={16} /> Investigations
          {page === 'investigations' && <i className="side-active-mark" />}
        </button>

        <button
          className={`side-link ${page === 'live' ? 'active' : ''}`}
          onClick={() => openPage('live')}
        >
          <Activity size={16} /> Live transaction feed
          {page === 'live' && <i className="side-active-mark" />}
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot" />
            <span>
              <strong>API SERVICE</strong>
              <small>Local prototype</small>
            </span>
          </div>

          <div className="sidebar-user">
            <span className="avatar">{initials(user.email)}</span>
            <span className="user-meta">
              <strong>{user.email}</strong>
              <small>Analyst session</small>
            </span>
            <button
              className="icon-button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(value => !value)}
              aria-label="Toggle navigation"
            >
              <Menu size={16} />
            </button>

            <div className="breadcrumb">
              FraudLens <ChevronRight size={12} />{' '}
              <strong>
                {page === 'overview'
                  ? 'Overview'
                  : page === 'transactions'
                    ? 'Transaction explorer'
                    : page === 'investigations'
                      ? 'Investigations'
                      : 'Live transaction feed'}
              </strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="replay-badge">
              <span className="status-dot" />
              {page === 'live' ? 'LIVE EVENT STREAM' : 'HISTORICAL REPLAY'}
            </span>
            <span className="top-avatar">{initials(user.email)}</span>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="dashboard-welcome">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                RISK INTELLIGENCE / WORKSPACE
              </div>

              <h1>
                {page === 'overview'
                  ? 'Good to have you back.'
                  : page === 'transactions'
                    ? 'Transaction explorer.'
                    : page === 'investigations'
                      ? 'Investigation queue.'
                      : 'Live transaction stream.'}
              </h1>

              <p>
                {page === 'overview'
                  ? 'Review model-scored transactions and inspect the signals that need attention.'
                  : page === 'transactions'
                    ? 'Search the currently loaded page and open a transaction for investigation.'
                    : page === 'investigations'
                      ? 'Open any transaction to inspect its score and data observations.'
                      : 'Monitor simulated transaction events as they pass through the inference pipeline.'}
              </p>
            </div>

            <button
              className="button button-outline"
              onClick={refreshCurrentPage}
              disabled={page === 'live' ? liveLoading : loading}
            >
              <RefreshCw
                size={14}
                className={
                  (page === 'live' ? liveLoading : loading) ? 'spin' : ''
                }
              />
              Refresh data
            </button>
          </div>

          {error && page !== 'live' && (
            <div className="dashboard-error">
              <CircleAlert size={16} />
              {error}
              <button onClick={() => void load(offset)}>Retry</button>
            </div>
          )}

          {page === 'live' && liveError && (
            <div className="dashboard-error">
              <CircleAlert size={16} />
              {liveError}
              <button onClick={() => void loadLiveTransactions()}>
                Retry
              </button>
            </div>
          )}

          {page === 'overview' && (
            <div className="dashboard-stat-grid">
              <article className="dash-stat">
                <div className="dash-stat-head">
                  DATASET TRANSACTIONS
                  <span className="stat-symbol">
                    <Database size={15} />
                  </span>
                </div>
                <strong>{total.toLocaleString()}</strong>
                <div className="dash-stat-foot">
                  <span className="stat-foot-icon">
                    <BadgeCheck size={12} />
                  </span>
                  Loaded historical dataset size
                </div>
                <Database className="stat-watermark" size={70} />
              </article>

              <article className="dash-stat">
                <div className="dash-stat-head">
                  FLAGGED ON THIS PAGE
                  <span className="stat-symbol alert-symbol">
                    <ShieldAlert size={15} />
                  </span>
                </div>
                <strong>
                  {flagged}
                  <small> / {transactions.length}</small>
                </strong>
                <div className="dash-stat-foot">
                  <span className="stat-foot-alert">THRESHOLD ≥ 50%</span>
                </div>
                <div className="stat-ring">
                  <span>
                    {transactions.length
                      ? Math.round((flagged / transactions.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
              </article>

              <article className="dash-stat">
                <div className="dash-stat-head">
                  MEAN PAGE RISK
                  <span className="stat-symbol">
                    <Activity size={15} />
                  </span>
                </div>
                <strong>
                  {averageRisk.toFixed(2)}
                  <small>%</small>
                </strong>
                <div className="dash-stat-foot">
                  Mean model score of loaded rows
                </div>
                <div className="mini-bars">
                  {(transactions.length
                    ? transactions.slice(0, 9).map(tx =>
                        Math.max(8, Math.round((tx.risk_score / 100) * 32)),
                      )
                    : [8, 8, 8, 8, 8, 8, 8, 8, 8]
                  ).map((height, i) => (
                    <i key={i} style={{ height }} />
                  ))}
                </div>
              </article>

              <article className="dash-stat">
                <div className="dash-stat-head">
                  MODEL VALIDATION
                  <span className="stat-symbol">
                    <Zap size={15} />
                  </span>
                </div>
                <strong>0.7772</strong>
                <div className="dash-stat-foot">
                  ROC-AUC · held-out validation
                </div>
                <div className="risk-track">
                  <i style={{ width: '77.72%' }} />
                </div>
              </article>
            </div>
          )}

          {page === 'live' && (
            <div className="dashboard-stat-grid">
              <article className="dash-stat">
                <div className="dash-stat-head">
                  PROCESSED EVENTS
                  <span className="stat-symbol">
                    <Activity size={15} />
                  </span>
                </div>
                <strong>{liveTotal.toLocaleString()}</strong>
                <div className="dash-stat-foot">
                  Total events stored in SQLite
                </div>
                <Activity className="stat-watermark" size={70} />
              </article>

              <article className="dash-stat">
                <div className="dash-stat-head">
                  EVENTS DISPLAYED
                  <span className="stat-symbol">
                    <Database size={15} />
                  </span>
                </div>
                <strong>{liveTransactions.length}</strong>
                <div className="dash-stat-foot">
                  Latest fetched event records
                </div>
              </article>

              <article className="dash-stat">
                <div className="dash-stat-head">
                  FLAGGED EVENTS
                  <span className="stat-symbol alert-symbol">
                    <ShieldAlert size={15} />
                  </span>
                </div>
                <strong>
                  {liveTransactions.filter(tx => tx.prediction === 'fraud').length}
                </strong>
                <div className="dash-stat-foot">
                  Model score at or above threshold
                </div>
              </article>

              <article className="dash-stat">
                <div className="dash-stat-head">
                  STREAM STATUS
                  <span className="stat-symbol">
                    <Zap size={15} />
                  </span>
                </div>
                <strong style={{ fontSize: 22 }}>
                  {liveLoading ? 'SYNCING' : 'ACTIVE'}
                </strong>
                <div className="dash-stat-foot">
                  Automatic refresh every 5 seconds
                </div>
              </article>
            </div>
          )}
          {page === 'overview' && transactions.length > 0 && (
            <section
              className="table-panel"
              style={{ marginBottom: 22, padding: '20px 22px' }}
              aria-label="Page risk score distribution"
            >
              <div className="table-panel-head" style={{ marginBottom: 14 }}>
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    SCORE DISTRIBUTION
                  </div>
                  <h2>Loaded page risk profile</h2>
                </div>
              </div>
              <div style={{ width: '100%', height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={riskDistribution}
                    margin={{ top: 6, right: 12, left: -16, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="label"
                      stroke="#85877c"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      stroke="#85877c"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                      contentStyle={{
                        background: '#121410',
                        border: '1px solid rgba(237, 241, 220, 0.14)',
                        borderRadius: 10,
                        fontSize: 12,
                        color: '#f1f0e9',
                      }}
                    />
                    <Bar dataKey="count" name="Transactions" radius={[6, 6, 0, 0]}>
                      {riskDistribution.map(entry => (
                        <Cell
                          key={entry.label}
                          fill={entry.highRisk ? '#ff8c5b' : '#c9fa55'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}
          {page === 'transactions' && <ManualEvaluationPage />}
          {page === 'live' && (
            <LiveTransactionSubmissionForm
              onSubmitted={loadLiveTransactions}
            />
          )}
          {page === 'live' ? (
            <section className="table-panel">
              <div className="table-panel-head">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    PUB/SUB / INFERENCE / SQLITE
                  </div>
                  <h2>
                    Live transaction feed <span>{liveFiltered.length}</span>
                  </h2>
                  <p>
                    Latest processed events. Model predictions are risk signals,
                    not confirmed fraud findings.
                  </p>
                </div>

                <div className="table-tools">
                  <label className="search-box">
                    <Search size={14} />
                    <input
                      value={liveSearch}
                      onChange={event => setLiveSearch(event.target.value)}
                      placeholder="Search transaction or event ID"
                    />
                  </label>
                </div>
              </div>

              <div className="table-scroll">
                <table className="transaction-table">
                  <thead>
                    <tr>
                      <th>TRANSACTION</th>
                      <th>AMOUNT</th>
                      <th>PRODUCT</th>
                      <th>MODEL RISK</th>
                      <th>STATUS</th>
                      <th>SCENARIO</th>
                      <th>PROCESSED AT</th>
                    </tr>
                  </thead>

                  <tbody>
                    {liveLoading && liveTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={7}>
                          <div className="empty-state">
                            <LoaderCircle className="spin" size={17} />
                            Loading live events…
                          </div>
                        </td>
                      </tr>
                    ) : (
                      liveFiltered.map(tx => (
                        <tr key={tx.event_id}>
                          <td>
                            <span className="transaction-id">
                              <i className="tx-dot" />
                              {shortId(tx.source_transaction_id)}
                            </span>
                            <small
                              style={{
                                display: 'block',
                                marginTop: 5,
                                opacity: 0.55,
                                fontSize: 10,
                              }}
                            >
                              {tx.event_id.slice(0, 8)}…
                            </small>
                          </td>

                          <td className="amount-cell">
                            {tx.amount === null ? '—' : money(tx.amount)}
                          </td>

                          <td>
                            <span className="product-pill">
                              {tx.product || '—'}
                            </span>
                          </td>

                          <td>
                            <div className="risk-cell">
                              <strong
                                className={
                                  tx.risk_score >= tx.threshold * 100
                                    ? 'text-alert'
                                    : ''
                                }
                              >
                                {tx.risk_score.toFixed(2)}%
                              </strong>
                              <span className="risk-bar">
                                <i
                                  className={
                                    tx.risk_score >= tx.threshold * 100
                                      ? 'bar-high'
                                      : ''
                                  }
                                  style={{
                                    width: `${Math.min(
                                      Math.max(tx.risk_score, 0),
                                      100,
                                    )}%`,
                                  }}
                                />
                              </span>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`risk-chip ${tx.prediction === 'fraud'
                                ? 'risk-high'
                                : 'risk-low'
                                }`}
                            >
                              <span />
                              {tx.prediction === 'fraud'
                                ? 'REVIEW'
                                : 'LOW RISK'}
                            </span>
                          </td>

                          <td>
                            <span className="product-pill">
                              {tx.simulation_mode}
                            </span>
                          </td>

                          <td>
                            <span style={{ fontSize: 12, opacity: 0.8 }}>
                              {new Date(tx.processed_at).toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                {!liveLoading && !liveError && liveFiltered.length === 0 && (
                  <div className="empty-state">
                    {liveTransactions.length === 0
                      ? 'No processed events yet. Start the simulator and inference worker.'
                      : 'No matching live transactions.'}
                  </div>
                )}
              </div>

              <div className="table-footer">
                <span>
                  Showing {liveFiltered.length} of{' '}
                  {liveTotal.toLocaleString()} stored events
                </span>
                <span style={{ fontSize: 11, opacity: 0.7 }}>
                  Auto-refresh: 5 seconds
                </span>
              </div>
            </section>
          ) : (
            <section className="table-panel">

              {page === 'investigations' && (
                <div
                  style={{
                    padding: '24px',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <div className="table-panel-head">
                    <div>
                      <div className="eyebrow">
                        <span className="eyebrow-line" />
                        USER-SUBMITTED TRANSACTIONS
                      </div>
                      <h2>
                        Manual Evaluations{' '}
                        <span>{manualEvaluations.length}</span>
                      </h2>
                      <p>
                        Independently evaluated transactions submitted through
                        the Transaction Explorer.
                      </p>
                    </div>


                    <button
                      onClick={() => void loadManualEvaluations()}
                      disabled={manualEvaluationsLoading}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 9,
                        padding: '10px 16px',
                        borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.13)',
                        background: 'rgba(255,255,255,0.055)',
                        color: 'inherit',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: manualEvaluationsLoading ? 'wait' : 'pointer',
                        opacity: manualEvaluationsLoading ? 0.6 : 1,
                      }}
                    >
                      <RefreshCw size={14} />
                      {manualEvaluationsLoading ? 'Refreshing...' : 'Refresh records'}
                    </button>

                  </div>

                  {manualEvaluationsLoading && (
                    <div className="empty-state">
                      Loading manual evaluations...
                    </div>
                  )}

                  {!manualEvaluationsLoading && manualEvaluationsError && (
                    <div className="dashboard-error">
                      <CircleAlert size={16} />
                      {manualEvaluationsError}
                    </div>
                  )}

                  {!manualEvaluationsLoading &&
                    !manualEvaluationsError &&
                    manualEvaluations.length === 0 && (
                      <div className="empty-state">
                        No manual evaluations saved yet. Evaluate a transaction
                        through Transaction Explorer to see it here.
                      </div>
                    )}

                  {!manualEvaluationsLoading &&
                    !manualEvaluationsError &&
                    manualEvaluations.length > 0 && (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                          gap: 14,
                        }}
                      >
                        {manualEvaluations.map(evaluation => (
                          <article
                            key={evaluation.evaluation_id}
                            style={{
                              padding: 22,
                              borderRadius: 16,
                              border: '1px solid rgba(255,255,255,0.10)',
                              background: 'linear-gradient(145deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015))',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 20,
                            }}
                          >
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 12,
                            }}>
                              <div>
                                <div className="eyebrow">MANUAL ASSESSMENT</div>
                                <strong style={{ fontSize: 16 }}>
                                  Evaluation #{evaluation.evaluation_id}
                                </strong>
                              </div>

                              <span className={`risk-chip ${evaluation.prediction === 'fraud' ? 'risk-high' : 'risk-low'
                                }`}>
                                <span />
                                {evaluation.prediction === 'fraud' ? 'REVIEW REQUIRED' : 'LOW RISK'}
                              </span>
                            </div>

                            <div style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                              gap: 12,
                            }}>
                              <div style={{
                                padding: 16,
                                borderRadius: 12,
                                background: 'rgba(255,255,255,0.035)',
                              }}>
                                <div className="eyebrow">RISK SCORE</div>
                                <strong style={{ fontSize: 26 }}>
                                  {evaluation.risk_score.toFixed(2)}%
                                </strong>
                                <div style={{ fontSize: 11, opacity: 0.6, marginTop: 5 }}>
                                  Model-estimated risk
                                </div>
                              </div>

                              <div style={{
                                padding: 16,
                                borderRadius: 12,
                                background: 'rgba(255,255,255,0.035)',
                              }}>
                                <div className="eyebrow">FEATURE COVERAGE</div>
                                <strong style={{ fontSize: 26 }}>
                                  {evaluation.input_completeness.percentage.toFixed(1)}%
                                </strong>
                                <div style={{ fontSize: 11, opacity: 0.6, marginTop: 5 }}>
                                  {evaluation.input_completeness.provided} of {evaluation.input_completeness.total} features supplied
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="eyebrow" style={{ marginBottom: 12 }}>
                                SUBMITTED TRANSACTION DETAILS
                              </div>

                              <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                                gap: 10,
                              }}>
                                {Object.entries(evaluation.transaction_features).map(([key, value]) => {
                                  const displayValue = key === 'TransactionAmt'
                                    ? money(Number(value))
                                    : String(value)

                                  return (
                                    <div
                                      key={key}
                                      style={{
                                        padding: '12px 14px',
                                        borderRadius: 10,
                                        background: 'rgba(255,255,255,0.035)',
                                        border: '1px solid rgba(255,255,255,0.06)',
                                        minWidth: 0,
                                      }}
                                    >
                                      <div style={{
                                        fontSize: 10,
                                        opacity: 0.55,
                                        marginBottom: 7,
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                      }}>
                                        {FEATURE_DISPLAY_LABELS[key] ?? key}
                                      </div>
                                      <strong style={{
                                        fontSize: 13,
                                        overflowWrap: 'anywhere',
                                      }}>
                                        {displayValue}
                                      </strong>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>

                            <div style={{
                              padding: 15,
                              borderRadius: 11,
                              background: 'rgba(255,255,255,0.035)',
                              borderLeft: '3px solid rgba(190,170,100,0.75)',
                            }}>
                              <div className="eyebrow" style={{ marginBottom: 7 }}>
                                ANALYST RECOMMENDATION
                              </div>
                              <p style={{
                                fontSize: 12,
                                lineHeight: 1.7,
                                margin: 0,
                                opacity: 0.85,
                              }}>
                                {evaluation.recommendation}
                              </p>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              fontSize: 11,
                              opacity: 0.55,
                              paddingTop: 12,
                              borderTop: '1px solid rgba(255,255,255,0.07)',
                            }}>
                              <Database size={13} />
                              Saved on {new Date(evaluation.created_at).toLocaleString()}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                </div>
              )}

              <div className="table-panel-head">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    {page === 'investigations'
                      ? 'REVIEW QUEUE'
                      : 'TRANSACTION DATA'}
                  </div>
                  <h2>
                    {page === 'investigations'
                      ? 'Flagged transactions'
                      : 'Recent transactions'}{' '}
                    <span>
                      {
                        filtered.filter(
                          tx =>
                            page !== 'investigations' ||
                            tx.prediction === 'fraud',
                        ).length
                      }
                    </span>
                  </h2>
                  <p>
                    Scores are model outputs; review flags are not confirmed
                    fraud labels.
                  </p>
                </div>

                <div className="table-tools">
                  <label className="search-box">
                    <Search size={14} />
                    <input
                      value={search}
                      onChange={event => setSearch(event.target.value)}
                      placeholder="Search transaction ID"
                    />
                  </label>
                </div>
              </div>

              <div className="table-scroll">
                <table className="transaction-table">
                  <thead>
                    <tr>
                      <th>TRANSACTION</th>
                      <th>AMOUNT</th>
                      <th>PRODUCT</th>
                      <th>MODEL RISK</th>
                      <th>STATUS</th>
                      <th />
                    </tr>
                  </thead>

                  <tbody>
                    {loading && !transactions.length ? (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">
                            <LoaderCircle className="spin" size={17} />
                            Loading transactions…
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered
                        .filter(
                          tx =>
                            page !== 'investigations' ||
                            tx.prediction === 'fraud',
                        )
                        .map(tx => (
                          <tr
                            key={tx.transaction_id}
                            onClick={() => setSelected(tx.transaction_id)}
                          >
                            <td>
                              <span className="transaction-id">
                                <i className="tx-dot" />
                                {shortId(tx.transaction_id)}
                              </span>
                            </td>

                            <td className="amount-cell">
                              {money(tx.amount)}
                            </td>

                            <td>
                              <span className="product-pill">
                                {tx.product || '—'}
                              </span>
                            </td>

                            <td>
                              <div className="risk-cell">
                                <strong
                                  className={
                                    tx.risk_score >= 50 ? 'text-alert' : ''
                                  }
                                >
                                  {tx.risk_score.toFixed(2)}%
                                </strong>
                                <span className="risk-bar">
                                  <i
                                    className={
                                      tx.risk_score >= 50 ? 'bar-high' : ''
                                    }
                                    style={{
                                      width: `${Math.min(
                                        tx.risk_score,
                                        100,
                                      )}%`,
                                    }}
                                  />
                                </span>
                              </div>
                            </td>

                            <td>
                              <RiskChip tx={tx} />
                            </td>

                            <td>
                              <button
                                className="row-open"
                                aria-label={`Investigate ${tx.transaction_id}`}
                                onClick={event => {
                                  event.stopPropagation()
                                  setSelected(tx.transaction_id)
                                }}
                              >
                                <ArrowUpRight size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>

                {!loading &&
                  !error &&
                  filtered.filter(
                    tx =>
                      page !== 'investigations' ||
                      tx.prediction === 'fraud',
                  ).length === 0 && (
                    <div className="empty-state">
                      No matching transactions on this page.
                    </div>
                  )}
              </div>

              <div className="table-footer">
                <span>
                  {total
                    ? `${offset + 1}–${Math.min(
                      offset + transactions.length,
                      total,
                    )} of ${total.toLocaleString()} transactions`
                    : 'No transactions loaded'}
                </span>

                <span style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="icon-button"
                    disabled={offset <= 0 || loading}
                    onClick={() => void load(Math.max(0, offset - 20))}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  <button
                    className="icon-button"
                    disabled={offset + 20 >= total || loading}
                    onClick={() => void load(offset + 20)}
                    aria-label="Next page"
                  >
                    <ChevronRight size={14} />
                  </button>
                </span>
              </div>
            </section>
          )}

          <div className="dashboard-note">
            <ShieldCheck size={16} />
            <div>
              <strong>Prototype limitation.</strong>{' '}
              {page === 'live'
                ? 'Live events are simulated from historical dataset records and processed through the local event pipeline. Model predictions are not confirmed fraud findings.'
                : 'The dashboard scores a historical IEEE-CIS dataset slice. A threshold-based model flag is not proof of fraud, and the baseline explanation reports data observations rather than causal feature attribution.'}
            </div>
          </div>
        </div>
      </main>

      {selected !== null && (
        <InvestigationModal
          key={selected}
          id={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function getSupabaseCallbackNotice(): {
  notice: { kind: 'success' | 'error'; message: string } | null
  callbackDetected: boolean
} {
  const url = new URL(window.location.href)
  const hash = url.hash.startsWith('#') ? url.hash.slice(1) : url.hash
  const hashParams = new URLSearchParams(hash)
  const queryParams = url.searchParams

  const type = hashParams.get('type') ?? queryParams.get('type')
  const accessToken = hashParams.get('access_token')
  const refreshToken = hashParams.get('refresh_token')
  const errorCode =
    hashParams.get('error_code') ?? queryParams.get('error_code')
  const errorDescription =
    hashParams.get('error_description') ??
    queryParams.get('error_description') ??
    hashParams.get('error') ??
    queryParams.get('error')

  const callbackDetected = Boolean(
    type || accessToken || refreshToken || errorCode || errorDescription,
  )

  if (!callbackDetected) {
    return { notice: null, callbackDetected: false }
  }

  window.history.replaceState(
    window.history.state,
    document.title,
    url.pathname,
  )

  if (errorCode || errorDescription) {
    return {
      callbackDetected: true,
      notice: {
        kind: 'error',
        message:
          errorDescription ??
          `Supabase confirmation failed (${errorCode}). Try signing in again.`,
      },
    }
  }

  if (type === 'signup' && accessToken) {
    return {
      callbackDetected: true,
      notice: {
        kind: 'success',
        message:
          'Supabase returned a signup confirmation session. Your email appears to be confirmed. Sign in with your email and password to access FraudLens.',
      },
    }
  }

  if (type === 'signup' || type === 'email') {
    return {
      callbackDetected: true,
      notice: {
        kind: 'error',
        message:
          'The confirmation redirect did not contain the expected session token. Try signing in; if that fails, check your Supabase confirmation settings.',
      },
    }
  }

  return {
    callbackDetected: true,
    notice: {
      kind: 'success',
      message:
        'Supabase returned an authentication redirect. Sign in to FraudLens to establish your workspace session.',
    },
  }
}

export default function App() {
  const [initialCallback] = useState(() => getSupabaseCallbackNotice())
  const [user, setUser] = useState<User | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(() =>
    initialCallback.callbackDetected ? 'login' : null,
  )
  const [checkingSession, setCheckingSession] = useState(
    () => !initialCallback.callbackDetected && Boolean(getToken()),
  )
  const [confirmationNotice, setConfirmationNotice] = useState<{
    kind: 'success' | 'error'
    message: string
  } | null>(() => initialCallback.notice)

  useEffect(() => {
    if (initialCallback.callbackDetected || !getToken()) {
      return
    }

    let cancelled = false

    currentUser()
      .then(value => {
        if (!cancelled) setUser(value)
      })
      .catch(() => {
        clearToken()
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false)
      })

    return () => {
      cancelled = true
    }
  }, [initialCallback.callbackDetected])

  const logout = () => {
    clearToken()
    setUser(null)
    setAuthMode(null)
    setConfirmationNotice(null)
  }

  if (checkingSession) {
    return (
      <div className="app-loading">
        <span className="brand-mark">
          <ShieldCheck size={20} />
        </span>
        <span>Loading FraudLens…</span>
      </div>
    )
  }

  if (user) {
    return <Dashboard user={user} onLogout={logout} />
  }

  if (authMode) {
    return (
      <>
        {confirmationNotice && (
          <div
            role={confirmationNotice.kind === 'error' ? 'alert' : 'status'}
            style={{
              position: 'fixed',
              top: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10000,
              width: 'min(680px, calc(100% - 32px))',
              padding: '14px 18px',
              borderRadius: 12,
              background:
                confirmationNotice.kind === 'error' ? '#351b1b' : '#183126',
              color: '#f4f5f7',
              border:
                confirmationNotice.kind === 'error'
                  ? '1px solid #8f4545'
                  : '1px solid #39775a',
              boxShadow: '0 12px 40px rgba(0,0,0,.25)',
              fontSize: 14,
              lineHeight: 1.55,
            }}
          >
            <strong style={{ display: 'block', marginBottom: 4 }}>
              {confirmationNotice.kind === 'error'
                ? 'Confirmation issue'
                : 'Email confirmation redirect received'}
            </strong>
            {confirmationNotice.message}
            <button
              type="button"
              onClick={() => setConfirmationNotice(null)}
              aria-label="Dismiss confirmation message"
              style={{
                float: 'right',
                marginLeft: 12,
                border: 0,
                background: 'transparent',
                color: 'inherit',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        <AuthPage
          key={authMode}
          initialMode={authMode}
          onSuccess={setUser}
          onBack={() => {
            setAuthMode(null)
            setConfirmationNotice(null)
          }}
        />
      </>
    )
  }

  return <Landing onAuth={setAuthMode} />
}




