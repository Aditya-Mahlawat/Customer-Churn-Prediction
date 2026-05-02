"use client"
import { useState } from 'react'

const API = 'http://localhost:8002'

const defaultCustomer = {
  billing_amount: 50.0,
  last_payment_days_ago: 5,
  plan_tier: 'Basic',
  tenure_months: 6,
  monthly_usage_hours: 15.0,
  active_days: 10,
  login_count: 5,
  avg_session_min: 20.0,
  device_count: 1,
  add_on_count: 0,
  support_tickets: 3,
  sla_breaches: 1,
  promotions_redeemed: 0,
  email_opens: 2,
  email_clicks: 0,
  last_campaign_days_ago: 10,
  nps_score: 4,
  region: 'North',
  is_autopay: false,
  is_discounted: false,
  has_family_bundle: false,
}

const sampleProfiles = [
  { label: 'High Risk', billing_amount: 120, last_payment_days_ago: 25, plan_tier: 'Basic', tenure_months: 2, monthly_usage_hours: 4, active_days: 5, login_count: 3, avg_session_min: 8, device_count: 1, add_on_count: 0, support_tickets: 6, sla_breaches: 2, promotions_redeemed: 0, email_opens: 0, email_clicks: 0, last_campaign_days_ago: 90, nps_score: 2, region: 'South', is_autopay: false, is_discounted: false, has_family_bundle: false },
  { label: 'Medium Risk', billing_amount: 75, last_payment_days_ago: 10, plan_tier: 'Standard', tenure_months: 12, monthly_usage_hours: 25, active_days: 15, login_count: 20, avg_session_min: 22, device_count: 2, add_on_count: 1, support_tickets: 2, sla_breaches: 0, promotions_redeemed: 1, email_opens: 10, email_clicks: 2, last_campaign_days_ago: 30, nps_score: 6, region: 'East', is_autopay: false, is_discounted: true, has_family_bundle: false },
  { label: 'Low Risk', billing_amount: 100, last_payment_days_ago: 1, plan_tier: 'Premium', tenure_months: 48, monthly_usage_hours: 80, active_days: 28, login_count: 60, avg_session_min: 45, device_count: 4, add_on_count: 3, support_tickets: 0, sla_breaches: 0, promotions_redeemed: 4, email_opens: 40, email_clicks: 15, last_campaign_days_ago: 5, nps_score: 9, region: 'West', is_autopay: true, is_discounted: true, has_family_bundle: true },
]

function RiskGauge({ prob }: { prob: number }) {
  const pct = Math.round(prob * 100)
  const color = prob >= 0.5 ? '#ef4444' : prob >= 0.25 ? '#f59e0b' : '#10b981'
  const angle = -135 + prob * 270
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: 160, height: 90 }}>
        <svg viewBox="0 0 160 90" style={{ width: '100%' }}>
          <path d="M 10 80 A 70 70 0 0 1 150 80" fill="none" stroke="#2e3247" strokeWidth="14" strokeLinecap="round" />
          <path d="M 10 80 A 70 70 0 0 1 150 80" fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${prob * 220} 220`} style={{ transition: 'stroke-dasharray 0.6s ease' }} />
        </svg>
        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color }}>{pct}%</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, fontSize: 12 }}>
        {[{ l: 'Low', c: '#10b981' }, { l: 'Medium', c: '#f59e0b' }, { l: 'High', c: '#ef4444' }].map(s => (
          <span key={s.l} style={{ background: s.c + '22', color: s.c, border: `1px solid ${s.c}44`, borderRadius: 6, padding: '2px 10px', fontWeight: 600 }}>{s.l}</span>
        ))}
      </div>
    </div>
  )
}

function StatCard({ label, value, color = '#6366f1' }: any) {
  return (
    <div style={{ background: '#1a1d27', border: '1px solid #2e3247', borderRadius: 10, padding: '16px 20px' }}>
      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
    </div>
  )
}

export default function ChurnApp() {
  const [form, setForm] = useState<any>(defaultCustomer)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [error, setError] = useState('')

  function handleChange(k: string, v: any) {
    setForm((p: any) => ({ ...p, [k]: v }))
  }

  async function score() {
    setLoading(true); setError('')
    try {
      const r = await fetch(`${API}/score`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const d = await r.json()
      setResult(d)
      setHistory(h => [{ ...d, plan: form.plan_tier, tenure: form.tenure_months, ts: new Date().toLocaleTimeString() }, ...h.slice(0, 9)])
    } catch { setError('Cannot reach backend. Start FastAPI on port 8000.') }
    setLoading(false)
  }

  async function explain() {
    setError('')
    try {
      const r = await fetch(`${API}/explain`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const d = await r.json()
      alert('Top factors: ' + d.top_factors_hint.join(', '))
    } catch { setError('Explain endpoint failed.') }
  }

  function loadProfile(p: any) {
    const { label, ...fields } = p
    setForm(fields); setResult(null)
  }

  const segColor = result ? (result.segment === 'high' ? '#ef4444' : result.segment === 'med' ? '#f59e0b' : '#10b981') : '#6366f1'

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', color: '#e2e8f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1a1d27, #22263a)', borderBottom: '1px solid #2e3247', padding: '20px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ChurnGuard AI</div>
          <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>Customer Churn Risk Intelligence Platform</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {sampleProfiles.map(p => (
            <button key={p.label} onClick={() => loadProfile(p)} style={{ background: '#22263a', border: '1px solid #2e3247', borderRadius: 8, padding: '8px 16px', color: '#e2e8f0', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
              Load {p.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '32px 40px', display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        {/* LEFT: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Billing & Account */}
          <div style={{ background: '#1a1d27', border: '1px solid #2e3247', borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#6366f1', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 1 }}>💳 Billing & Account</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { k: 'billing_amount', l: 'Monthly Billing ($)', type: 'number' },
                { k: 'last_payment_days_ago', l: 'Days Since Last Payment', type: 'number' },
                { k: 'tenure_months', l: 'Tenure (months)', type: 'number' },
              ].map(f => (
                <div key={f.k}>
                  <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>{f.l}</label>
                  <input className="input" type={f.type} value={form[f.k]} onChange={e => handleChange(f.k, Number(e.target.value))}
                    style={{ width: '100%', background: '#22263a', border: '1px solid #2e3247', borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none' }} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Plan Tier</label>
                <select value={form.plan_tier} onChange={e => handleChange('plan_tier', e.target.value)}
                  style={{ width: '100%', background: '#22263a', border: '1px solid #2e3247', borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none' }}>
                  {['Basic', 'Standard', 'Premium'].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Region</label>
                <select value={form.region} onChange={e => handleChange('region', e.target.value)}
                  style={{ width: '100%', background: '#22263a', border: '1px solid #2e3247', borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none' }}>
                  {['North', 'South', 'East', 'West'].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'flex-end', paddingBottom: 2 }}>
                {[['is_autopay', 'Auto Pay'], ['is_discounted', 'Discounted'], ['has_family_bundle', 'Family Bundle']].map(([k, l]) => (
                  <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#e2e8f0', cursor: 'pointer' }}>
                    <input type="checkbox" checked={form[k]} onChange={e => handleChange(k, e.target.checked)} style={{ width: 16, height: 16, accentColor: '#6366f1' }} /> {l}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Usage */}
          <div style={{ background: '#1a1d27', border: '1px solid #2e3247', borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#8b5cf6', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 1 }}>📊 Usage Behavior</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { k: 'monthly_usage_hours', l: 'Monthly Usage (hrs)' },
                { k: 'active_days', l: 'Active Days / Month' },
                { k: 'login_count', l: 'Login Count' },
                { k: 'avg_session_min', l: 'Avg Session (min)' },
                { k: 'device_count', l: 'Devices Connected' },
                { k: 'add_on_count', l: 'Add-Ons Subscribed' },
              ].map(f => (
                <div key={f.k}>
                  <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>{f.l}</label>
                  <input type="number" value={form[f.k]} onChange={e => handleChange(f.k, Number(e.target.value))}
                    style={{ width: '100%', background: '#22263a', border: '1px solid #2e3247', borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Support & Engagement */}
          <div style={{ background: '#1a1d27', border: '1px solid #2e3247', borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#f59e0b', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 1 }}>🎯 Support & Engagement</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { k: 'support_tickets', l: 'Support Tickets' },
                { k: 'sla_breaches', l: 'SLA Breaches' },
                { k: 'promotions_redeemed', l: 'Promos Redeemed' },
                { k: 'email_opens', l: 'Email Opens' },
                { k: 'email_clicks', l: 'Email Clicks' },
                { k: 'last_campaign_days_ago', l: 'Days Since Campaign' },
                { k: 'nps_score', l: 'NPS Score (1-10)' },
              ].map(f => (
                <div key={f.k}>
                  <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>{f.l}</label>
                  <input type="number" value={form[f.k]} onChange={e => handleChange(f.k, Number(e.target.value))}
                    style={{ width: '100%', background: '#22263a', border: '1px solid #2e3247', borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={score} disabled={loading}
              style={{ flex: 2, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: 10, padding: '14px 24px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              {loading ? '⏳ Scoring...' : '🔍 Analyze Churn Risk'}
            </button>
            <button onClick={explain}
              style={{ flex: 1, background: '#22263a', color: '#e2e8f0', border: '1px solid #2e3247', borderRadius: 10, padding: '14px 24px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
              💡 Explain Factors
            </button>
            <button onClick={() => { setForm(defaultCustomer); setResult(null) }}
              style={{ flex: 1, background: '#22263a', color: '#64748b', border: '1px solid #2e3247', borderRadius: 10, padding: '14px 24px', fontSize: 15, cursor: 'pointer' }}>
              ↺ Reset
            </button>
          </div>

          {error && <div style={{ background: '#ef444422', border: '1px solid #ef4444', borderRadius: 8, padding: 12, color: '#ef4444', fontSize: 14 }}>⚠️ {error}</div>}
        </div>

        {/* RIGHT: Results Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Risk Score Card */}
          <div style={{ background: '#1a1d27', border: `1px solid ${result ? segColor + '66' : '#2e3247'}`, borderRadius: 12, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Churn Risk Score</div>
            {result ? (
              <>
                <RiskGauge prob={result.churn_prob} />
                <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
                  <span style={{ background: segColor + '22', color: segColor, border: `1px solid ${segColor}66`, borderRadius: 8, padding: '6px 20px', fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                    {result.segment} RISK
                  </span>
                </div>
                {result.segment === 'high' && (
                  <div style={{ marginTop: 12, background: '#ef444422', border: '1px solid #ef444466', borderRadius: 8, padding: 10, fontSize: 13, color: '#ef4444' }}>
                    ⚠️ Immediate intervention recommended
                  </div>
                )}
              </>
            ) : (
              <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 14 }}>
                Score a customer to see results
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div style={{ background: '#1a1d27', border: '1px solid #2e3247', borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Current Profile Stats</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { l: 'Plan Tier', v: form.plan_tier, c: '#6366f1' },
                { l: 'Tenure', v: `${form.tenure_months}mo`, c: '#8b5cf6' },
                { l: 'NPS Score', v: `${form.nps_score}/10`, c: form.nps_score >= 7 ? '#10b981' : form.nps_score >= 5 ? '#f59e0b' : '#ef4444' },
                { l: 'SLA Breaches', v: form.sla_breaches, c: form.sla_breaches > 0 ? '#ef4444' : '#10b981' },
                { l: 'Auto Pay', v: form.is_autopay ? 'Yes ✓' : 'No ✗', c: form.is_autopay ? '#10b981' : '#ef4444' },
                { l: 'Tickets', v: form.support_tickets, c: form.support_tickets > 3 ? '#ef4444' : '#10b981' },
              ].map(s => (
                <div key={s.l} style={{ background: '#22263a', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{s.l}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: s.c, marginTop: 2 }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Scoring History */}
          <div style={{ background: '#1a1d27', border: '1px solid #2e3247', borderRadius: 12, padding: 20, flex: 1 }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Scoring History</div>
            {history.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No scores yet</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {history.map((h, i) => {
                  const c = h.segment === 'high' ? '#ef4444' : h.segment === 'med' ? '#f59e0b' : '#10b981'
                  return (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#22263a', borderRadius: 8, padding: '10px 12px' }}>
                      <div>
                        <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>{h.plan} • {h.tenure}mo</span>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{h.ts}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: c }}>{Math.round(h.churn_prob * 100)}%</div>
                        <div style={{ fontSize: 11, color: c, textTransform: 'uppercase' }}>{h.segment}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
