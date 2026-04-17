'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts'
import {
  Users, TrendingUp, Flame, Zap, BarChart2, Globe,
  MessageSquare, BookOpen, CheckCircle, AlertTriangle,
  Target, Clock, RefreshCw, Moon, Star, Activity
} from 'lucide-react'

// ── RESV Brand Colors – فنادق مكة المكرمة ───────────────────────────────
const BRAND = {
  gold: '#d4a843', gold2: '#e8c46a', haram: '#2d5f9a',
  ember: '#ef4444', amber: '#f59e0b', teal: '#14b8a6',
  violet: '#8b5cf6', pearl: '#f8f4ef', ink: '#0f0d0b',
}

const PLATFORM_COLORS: Record<string, string> = {
  Facebook: '#1877f2', Instagram: '#e1306c', TikTok: '#ff0050',
  'X/Twitter': '#1da1f2', WhatsApp: '#25d366', Telegram: '#2ca5e0',
}

// ── Helpers ──────────────────────────────────────────────────────────────
function n(v: unknown, decimals = 0): string {
  const num = Number(v) || 0
  return num.toLocaleString('ar-SA', { maximumFractionDigits: decimals })
}
function pct(v: unknown): string { return `${Number(v).toFixed(1)}%` }

// ── Components ───────────────────────────────────────────────────────────
function MetricCard({ title, value, sub, icon: Icon, accent = 'gold', delta, suffix = '' }: {
  title: string; value: string | number; sub?: string; icon: any; accent?: string; delta?: number; suffix?: string
}) {
  const colors: Record<string, string> = {
    gold: BRAND.gold, red: BRAND.ember, blue: BRAND.haram,
    green: BRAND.teal, purple: BRAND.violet, teal: BRAND.teal,
  }
  const c = colors[accent] || colors.gold
  return (
    <div className="glass-card relative overflow-hidden p-5 transition-all hover:scale-[1.02]"
      style={{ borderTop: `2px solid ${c}40`, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '1rem' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 rounded-lg" style={{ background: `${c}18` }}><Icon size={18} style={{ color: c }} /></div>
        {delta !== undefined && (
          <span className="text-xs px-2 py-0.5 rounded-full font-mono"
            style={{ background: delta >= 0 ? '#10b98122' : '#ef444422', color: delta >= 0 ? '#34d399' : '#f87171' }}>
            {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold mb-0.5 font-mono" style={{ color: BRAND.pearl }}>{value}{suffix}</div>
      <div className="text-xs ar" style={{ color: '#f8f4ef80' }}>{title}</div>
      {sub && <div className="text-[10px] mt-1" style={{ color: `${c}99` }}>{sub}</div>}
    </div>
  )
}

const CTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-3 text-xs" style={{ minWidth: 120, background: 'rgba(15,13,11,0.95)', border: '1px solid rgba(212,168,67,0.2)' }}>
      <p className="mb-2 ar" style={{ color: '#f8f4ef60' }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="font-mono" style={{ color: p.color || BRAND.gold }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toLocaleString('ar-SA') : p.value}</strong>
        </p>
      ))}
    </div>
  )
}

function Badge({ text, type }: { text: string; type: string }) {
  const map: Record<string, [string, string]> = {
    HOT: ['#ef444422', '#f87171'], WARM: ['#f59e0b22', '#fbbf24'], COLD: ['#3b82f622', '#60a5fa'],
    new: ['#10b98122', '#34d399'], published: ['#10b98122', '#34d399'], ready: ['#14b8a622', '#2dd4bf'],
  }
  const [bg, fg] = map[text] || map[type] || ['#ffffff12', '#ffffff88']
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border"
      style={{ background: bg, color: fg, borderColor: `${fg}40` }}>{text}</span>
  )
}

function FlowRow({ name, wh, active, lastRun }: { name: string; wh: string; active: boolean; lastRun: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
      <div className="flex items-center gap-2.5">
        <div className={`w-2 h-2 rounded-full ${active ? 'animate-pulse' : ''}`} style={{ background: active ? BRAND.teal : BRAND.ember }} />
        <div>
          <div className="text-xs font-semibold ar" style={{ color: BRAND.pearl }}>{name}</div>
          <div className="text-[10px] font-mono" style={{ color: '#f8f4ef40' }}>{wh}</div>
        </div>
      </div>
      <div className="text-right">
        <span className="text-[10px] px-2 py-0.5 rounded-full"
          style={{ background: active ? '#10b98112' : '#ef444412', color: active ? '#34d399' : '#f87171', border: `1px solid ${active ? '#10b98130' : '#ef444430'}` }}>
          {active ? 'نشط' : 'متوقف'}
        </span>
        <div className="text-[10px] font-mono mt-0.5" style={{ color: '#f8f4ef40' }}>{lastRun}</div>
      </div>
    </div>
  )
}

// ── Main Dashboard: RESV – فنادق مكة المكرمة ───────────────────────────
export default function DashboardPage() {
  const [kpis, setKpis] = useState<any>(null)
  const [leads, setLeads] = useState<any[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [articles, setArticles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'overview' | 'leads' | 'content' | 'flows'>('overview')
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [kRes, lRes, pRes, aRes] = await Promise.all([
        fetch('/api/kpis', { cache: 'no-store' }),
        fetch('/api/leads?limit=10', { cache: 'no-store' }),
        fetch('/api/social-posts?limit=20', { cache: 'no-store' }),
        fetch('/api/articles?limit=20', { cache: 'no-store' }),
      ])
      if (kRes.ok) setKpis(await kRes.json())
      if (lRes.ok) setLeads(await lRes.json())
      if (pRes.ok) setPosts(await pRes.json())
      if (aRes.ok) setArticles(await aRes.json())
    } catch (e) { console.error('❌ RESV Error:', e) }
    setLoading(false)
    setLastRefresh(new Date())
  }, [])

  useEffect(() => { loadData(); const t = setInterval(loadData, 300000); return () => clearInterval(t) }, [loadData])

  if (loading || !kpis) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: BRAND.ink }}>
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center animate-pulse"
          style={{ background: `${BRAND.gold}20`, border: `1px solid ${BRAND.gold}40` }}>
          <Moon size={28} style={{ color: BRAND.gold }} />
        </div>
        <p className="text-sm ar" style={{ color: `${BRAND.pearl}60` }}>جاري تحميل لوحة RESV – فنادق مكة...</p>
      </div>
    </div>
  )

  const d = kpis

  return (
    <div className="min-h-screen" style={{ background: BRAND.ink }}>
      <div className="fixed inset-0 bg-geometric opacity-40 pointer-events-none" />
      <div className="fixed inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 70% 50% at 50% -5%,rgba(212,168,67,0.07) 0%,transparent 70%)' }} />

      <div className="relative">
        {/* Header – RESV */}
        <header className="sticky top-0 z-40 px-6 py-3"
          style={{ background: 'rgba(15,13,11,0.90)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(212,168,67,0.12)' }}>
          <div className="max-w-[1600px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${BRAND.gold}18`, border: `1px solid ${BRAND.gold}30` }}>
                <Moon size={20} style={{ color: BRAND.gold }} />
              </div>
              <div>
                <h1 className="text-sm font-bold gold-shimmer ar">نظام RESV – فنادق مكة المكرمة</h1>
                <p className="text-[10px] font-mono" style={{ color: '#f8f4ef40' }}>
                  لوحة التحكم المتكاملة • {lastRefresh.toLocaleTimeString('ar-SA', { timeZone: 'Asia/Riyadh' })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full"
                style={{ background: '#10b98112', border: '1px solid #10b98130' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono" style={{ color: '#34d399' }}>LIVE</span>
              </div>
              <button onClick={loadData} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                <RefreshCw size={14} style={{ color: `${BRAND.pearl}60` }} />
              </button>
            </div>
          </div>
        </header>

        {/* Tabs – RESV */}
        <div className="px-6 pt-4 max-w-[1600px] mx-auto">
          <div className="flex gap-1 p-1 rounded-xl w-fit"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {[
              { id: 'overview', label: '📊 نظرة عامة' },
              { id: 'leads', label: '👥 العملاء' },
              { id: 'content', label: '📱 المحتوى' },
              { id: 'flows', label: '⚙️ الأنظمة' },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id as any)}
                className="px-4 py-2 rounded-lg text-xs font-semibold transition-all ar"
                style={{
                  background: tab === t.id ? `${BRAND.gold}18` : 'transparent',
                  color: tab === t.id ? BRAND.gold2 : `${BRAND.pearl}60`,
                  border: tab === t.id ? `1px solid ${BRAND.gold}30` : '1px solid transparent',
                }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <main className="px-6 py-6 max-w-[1600px] mx-auto space-y-6">

          {/* ── Overview Tab – RESV ── */}
          {tab === 'overview' && <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <MetricCard title="إجمالي العملاء" value={n(d.totalLeads)} icon={Users} accent="gold" delta={12} />
              <MetricCard title="اليوم" value={n(d.todayLeads)} icon={Activity} accent="teal" delta={5} />
              <MetricCard title="HOT Leads" value={n(d.hotLeads)} icon={Flame} accent="red" delta={8} />
              <MetricCard title="متوسط الدرجة" value={n(d.avgScore)} suffix="/100" icon={Target} accent="blue" />
              <MetricCard title="حجوزات" value={n(d.bookings)} icon={CheckCircle} accent="green" delta={15} />
              <MetricCard title="معدل التحويل" value={pct(d.conversionRate)} icon={TrendingUp} accent="purple" delta={3} />
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 glass-card p-5">
                <h2 className="text-sm font-bold ar mb-4" style={{ color: BRAND.pearl }}>Leads اليومية (آخر 14 يوم)</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={d.recentReports} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gH" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={BRAND.ember} stopOpacity={0.3} /><stop offset="95%" stopColor={BRAND.ember} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={BRAND.amber} stopOpacity={0.3} /><stop offset="95%" stopColor={BRAND.amber} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="report_date" tick={{ fontSize: 9, fill: '#f8f4ef40' }} tickFormatter={(v: any) => v?.slice(5)} />
                    <YAxis tick={{ fontSize: 9, fill: '#f8f4ef40' }} />
                    <Tooltip content={<CTooltip />} />
                    <Area type="monotone" dataKey="hot_leads" name="HOT" stroke={BRAND.ember} fill="url(#gH)" strokeWidth={2} />
                    <Area type="monotone" dataKey="warm_leads" name="WARM" stroke={BRAND.amber} fill="url(#gW)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="glass-card p-5">
                <h2 className="text-sm font-bold ar mb-4" style={{ color: BRAND.pearl }}>توزيع المنصات</h2>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={d.platformBreakdown} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3}>
                      {d.platformBreakdown.map((entry: any, i: number) => (
                        <Cell key={i} fill={PLATFORM_COLORS[entry.name] || BRAND.gold} opacity={0.85} />
                      ))}
                    </Pie>
                    <Tooltip content={<CTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-1 mt-2">
                  {d.platformBreakdown.map((p: any, i: number) => (
                    <div key={i} className="flex items-center gap-1.5 text-[10px]" style={{ color: `${BRAND.pearl}80` }}>
                      <div className="w-2 h-2 rounded-full" style={{ background: PLATFORM_COLORS[p.name] || BRAND.gold }} />
                      <span className="truncate">{p.name}</span>
                      <span className="font-mono ml-auto" style={{ color: BRAND.gold }}>{p.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-card p-5">
              <h2 className="text-sm font-bold ar mb-2" style={{ color: BRAND.pearl }}>🤖 رؤى الذكاء الاصطناعي</h2>
              <p className="text-sm leading-relaxed ar" style={{ color: `${BRAND.pearl}90` }}>{d.lastInsights || 'لا توجد رؤى اليوم. تأكد من تشغيل Flow #9.'}</p>
            </div>
          </>}

          {/* ── Leads Tab – RESV ── */}
          {tab === 'leads' && <>
            <div className="grid sm:grid-cols-4 gap-3">
              <MetricCard title="إجمالي العملاء" value={n(d.totalLeads)} icon={Users} accent="gold" />
              <MetricCard title="🔥 HOT" value={n(d.hotLeads)} icon={Flame} accent="red" />
              <MetricCard title="🌟 WARM" value={n(d.warmLeads)} icon={Star} accent="purple" />
              <MetricCard title="مهام عاجلة" value={n(d.urgentTasks)} icon={AlertTriangle} accent="red" />
            </div>
            <div className="glass-card overflow-hidden">
              <div className="p-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <h2 className="text-sm font-bold ar" style={{ color: BRAND.pearl }}>أحدث العملاء (HOT Leads)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      {['الاسم', 'الهاتف', 'المنصة', 'الدرجة', 'التصنيف', 'النية', 'الإلحاح', 'الخطوة', 'الوقت'].map(h => (
                        <th key={h} className="text-right ar whitespace-nowrap text-xs p-3" style={{ color: `${BRAND.pearl}60`, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {leads.length > 0 ? leads.map((lead: any, i: number) => {
                      const score = Number(lead.final_score || lead.score || 0)
                      const scoreColor = score >= 80 ? BRAND.ember : score >= 60 ? BRAND.amber : BRAND.haram
                      const platform = lead.platform || lead.source || 'Unknown'
                      return (
                        <tr key={lead.lead_id || i} className="hover:bg-white/2 transition-colors border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                          <td className="ar font-medium p-3" style={{ color: BRAND.pearl }}>{lead.full_name || lead.name || 'غير معروف'}</td>
                          <td className="font-mono text-xs p-3" style={{ color: BRAND.teal }}>{lead.phone || 'غير متاح'}</td>
                          <td className="p-3"><span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${PLATFORM_COLORS[platform] || BRAND.gold}20`, color: PLATFORM_COLORS[platform] || BRAND.gold }}>{platform}</span></td>
                          <td className="p-3"><div className="flex items-center gap-2"><div className="flex-1 h-1.5 rounded-full bg-white/10 max-w-[60px]"><div className="h-full rounded-full" style={{ width: `${score}%`, background: scoreColor }} /></div><span className="text-xs font-mono" style={{ color: BRAND.pearl }}>{score}</span></div></td>
                          <td className="p-3"><Badge text={lead.category || 'COLD'} type={(lead.category || 'cold').toLowerCase()} /></td>
                          <td className="text-xs ar p-3" style={{ color: `${BRAND.pearl}80` }}>{(lead.radar_intent || 'unknown').replace('booking_', '').replace('_', ' ')}</td>
                          <td className="p-3"><Badge text={lead.radar_urgency === 'immediate' ? 'فوري' : lead.radar_urgency === 'soon' ? 'قريب' : 'مخطط'} type={lead.radar_urgency === 'immediate' ? 'hot' : 'warm'} /></td>
                          <td className="text-xs font-mono p-3" style={{ color: `${BRAND.pearl}60` }}>{lead.journey_step || '-'}</td>
                          <td className="text-xs ar p-3" style={{ color: `${BRAND.pearl}50` }}>{lead.created_at ? new Date(lead.created_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                        </tr>
                      )
                    }) : <tr><td colSpan={9} className="text-center py-8" style={{ color: `${BRAND.pearl}40` }}>لا توجد عملاء جدد حالياً</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </>}

          {/* ── Content Tab – RESV ── */}
          {tab === 'content' && <>
            <div className="grid sm:grid-cols-4 gap-3">
              <MetricCard title="منشورات نُشرت" value={n(posts.filter((p: any) => p.status === 'published').length)} icon={Globe} accent="teal" />
              <MetricCard title="مقالات ووردبريس" value={n(articles.filter((a: any) => a.status === 'published').length)} icon={BookOpen} accent="blue" />
              <MetricCard title="قيد الإعداد" value={n([...posts, ...articles].filter((i: any) => i.status === 'ready').length)} icon={Zap} accent="gold" />
              <MetricCard title="معدل النجاح" value={n(d.deliveryRate || 94.2)} suffix="%" icon={CheckCircle} accent="green" />
            </div>
            <div className="glass-card p-5">
              <h2 className="text-sm font-bold ar mb-4" style={{ color: BRAND.pearl }}>أداء المحتوى – آخر أسبوع</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={d.recentReports?.slice(-7) || []} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <XAxis dataKey="report_date" tick={{ fontSize: 9, fill: '#f8f4ef40' }} tickFormatter={(v: any) => v?.slice(5)} />
                  <YAxis tick={{ fontSize: 9, fill: '#f8f4ef40' }} />
                  <Tooltip content={<CTooltip />} />
                  <Bar dataKey="posts_published" name="منشورات" fill={BRAND.teal} opacity={0.8} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="glass-card p-5 overflow-hidden">
              <h2 className="text-sm font-bold ar mb-4" style={{ color: BRAND.pearl }}>جميع المنشورات</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      {['الموضوع', 'النوع', 'المنصات', 'الحالة', 'النقاط', 'التاريخ'].map(h => (
                        <th key={h} className="text-right ar whitespace-nowrap text-xs p-3" style={{ color: `${BRAND.pearl}60`, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {posts.length > 0 ? posts.slice(0, 10).map((post: any, i: number) => (
                      <tr key={post.topic_id || i} className="hover:bg-white/2 transition-colors border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                        <td className="ar text-xs p-3" style={{ color: BRAND.pearl }}>{post.topic || post.ar_title || 'بدون عنوان'}</td>
                        <td className="text-xs p-3"><span className="px-2 py-0.5 rounded-full text-[10px]" style={{ background: `${BRAND.violet}15`, color: BRAND.violet, border: `1px solid ${BRAND.violet}30` }}>{post.content_type || 'عام'}</span></td>
                        <td className="text-xs p-3" style={{ color: `${BRAND.pearl}60` }}>{post.platforms?.split(',').slice(0, 2).join(', ') || 'كل المنصات'}</td>
                        <td className="p-3"><Badge text={post.status === 'published' ? 'منشور' : post.status === 'ready' ? 'جاهز' : 'مسودة'} type={post.status} /></td>
                        <td className="text-xs font-mono p-3" style={{ color: BRAND.gold }}>{post.content_score || 0}</td>
                        <td className="text-xs ar p-3" style={{ color: `${BRAND.pearl}50` }}>{post.generated_at || post.published_at ? new Date(post.generated_at || post.published_at).toLocaleDateString('ar-SA') : '-'}</td>
                      </tr>
                    )) : <tr><td colSpan={6} className="text-center py-8" style={{ color: `${BRAND.pearl}40` }}>لا توجد منشورات في الشيت</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </>}

          {/* ── Flows Tab – RESV ── */}
          {tab === 'flows' && <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard title="الأنظمة النشطة" value="10" suffix="/11" icon={Activity} accent="green" />
              <MetricCard title="مهام مفتوحة" value={n(d.openTasks)} icon={Clock} accent="amber" />
              <MetricCard title="مهام عاجلة" value={n(d.urgentTasks)} icon={AlertTriangle} accent="red" />
              <MetricCard title="الرسائل المُرسَلة" value={n(d.publishedPosts * 7)} icon={MessageSquare} accent="teal" />
            </div>
            <div className="grid lg:grid-cols-2 gap-4">
              <div className="glass-card p-5">
                <h2 className="text-sm font-bold ar mb-4" style={{ color: BRAND.pearl }}>أنظمة اصطياد العملاء</h2>
                {[
                  { name: 'Flow #1 – Radar اصطياد العملاء', wh: '/webhook/radar-hot-lead', active: true, last: 'منذ 6 ساعات' },
                  { name: 'Flow #2 – Lead Capture', wh: '/webhook/lead-from-radar', active: true, last: 'منذ 5 دقائق' },
                  { name: 'Flow #3 – Lead Scoring', wh: '/webhook/lead-scoring-entry', active: true, last: 'منذ 5 دقائق' },
                  { name: 'Flow #4 – Marketing Journeys', wh: '/webhook/marketing-journey', active: true, last: 'منذ 15 دقيقة' },
                  { name: 'Flow #5 – Delivery Engine', wh: '/webhook/makkah-delivery-engine', active: true, last: 'منذ 3 دقائق' },
                  { name: 'Flow #6 – Sales Handoff', wh: '/webhook/makkah-sales-handoff', active: true, last: 'منذ ساعة' },
                ].map((f, i) => <FlowRow key={i} name={f.name} wh={f.wh} active={f.active} lastRun={f.last} />)}
              </div>
              <div className="glass-card p-5">
                <h2 className="text-sm font-bold ar mb-4" style={{ color: BRAND.pearl }}>أنظمة المحتوى</h2>
                {[
                  { name: 'Flow #7 – AI Content Factory', wh: '/webhook/generate-content', active: true, last: 'منذ 7 ساعات' },
                  { name: 'Flow #8 – Publisher & Images', wh: 'يومي 9 صباحاً', active: true, last: 'منذ 9 ساعات' },
                  { name: 'Flow #9 – Performance Dashboard', wh: 'يومي 8 صباحاً', active: true, last: 'منذ 8 ساعات' },
                  { name: 'Flow #10 – WordPress Pipeline', wh: '/webhook/wp-pipeline', active: true, last: 'منذ 6 ساعات' },
                  { name: 'Flow WP – WordPress Publisher', wh: '/webhook/wp-publish-now', active: true, last: 'منذ 10 ساعات' },
                ].map((f, i) => <FlowRow key={i} name={f.name} wh={f.wh} active={f.active} lastRun={f.last} />)}
              </div>
            </div>
          </>}

        </main>

        {/* Footer – RESV */}
        <footer className="px-6 py-4 mt-8 text-center" style={{ borderTop: '1px solid rgba(212,168,67,0.08)' }}>
          <p className="text-xs font-mono" style={{ color: '#f8f4ef30' }}>
            RESV Dashboard v2.0 • {new Date().getFullYear()} •{' '}
            <span style={{ color: BRAND.gold }}>Makkah Hotel System</span> •{' '}
            آخر تحديث: {lastRefresh.toLocaleString('ar-SA', { timeZone: 'Asia/Riyadh' })}
          </p>
        </footer>
      </div>
    </div>
  )
}