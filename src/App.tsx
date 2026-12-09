import GlobalCounters from './GlobalCounters'
import { useEffect, useMemo, useState } from 'react'
import { isCloudEnabled, supabase } from './lib/supabase'
import './App.css'

type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Converted'
  | 'Not Interested'

type Lead = {
  id: string
  business: string
  contact: string
  phone: string
  email: string
  website: string
  category: string
  address: string
  city: string
  state: string
  zip: string
  location?: string
  status: LeadStatus
  notes: string
  createdAt: string
}

type DomainRole =
  | 'Primary Brand'
  | 'SEO Content Node'
  | 'Client Domain'
  | 'Landing Page'

type IndexingStatus =
  | 'Indexed'
  | 'Submitted'
  | 'Pending Verification'
  | 'Needs Attention'

type DomainRecord = {
  id: string
  domain: string
  role: DomainRole
  provider: string
  sslActive: boolean
  indexingStatus: IndexingStatus
  articlesPublished: number
  targetKeywords: string
  linkedLeadId: string
  notes: string
  createdAt: string
}

type ReputationPlatform =
  | 'Google Business Profile'
  | 'Yelp'
  | 'Trustpilot'
  | 'Facebook'
  | 'Better Business Bureau'
  | 'Industry Directory'
  | 'Other'

type ReputationSentiment =
  | 'Positive'
  | 'Neutral'
  | 'Negative'
  | 'Disputed'

type ReputationStatus =
  | 'Needs Response'
  | 'Drafted'
  | 'Responded'
  | 'Escalated'
  | 'Resolved'

type ReputationRecord = {
  id: string
  linkedLeadId: string
  businessName: string
  platform: ReputationPlatform
  reviewer: string
  rating: number
  sentiment: ReputationSentiment
  status: ReputationStatus
  claimSummary: string
  responseDraft: string
  sourceUrl: string
  createdAt: string
}

type CampaignChannel =
  | 'Email Outreach'
  | 'Phone / Cold Call'
  | 'LinkedIn / Social'
  | 'Direct Mail / Flyer'
  | 'Multi-Channel'

type CampaignStatus =
  | 'Draft'
  | 'Active'
  | 'Paused'
  | 'Completed'

type CampaignRecord = {
  id: string
  name: string
  channel: CampaignChannel
  status: CampaignStatus
  targetLeadStatus: string
  targetIndustry: string
  targetState: string
  subjectLine: string
  messageTemplate: string
  sentCount: number
  responsesCount: number
  createdAt: string
}

type ExportFormatMode = 'boss-8-column' | 'full-crm'

type PulseSettings = {
  operatorName: string
  organizationName: string
  exportFormat: ExportFormatMode
  defaultImportStatus: LeadStatus
  showImportAlerts: boolean
  excellentThreshold: number
  strongThreshold: number
}

type ImportReport = {
  fileName: string
  added: number
  skipped: number
  invalid: number
}

const sections = [
  { name: 'Overview', icon: '◈' },
  { name: 'Lead Intelligence', icon: '◎' },
  { name: 'Data Management', icon: '▤' },
  { name: 'Domain & SEO', icon: '⌘' },
  { name: 'Reputation', icon: '✧' },
  { name: 'Campaigns', icon: '➤' },
  { name: 'AI Strategist', icon: '✳' },
  { name: 'Settings', icon: '⚙' },
]

const defaultSettings: PulseSettings = {
  operatorName: 'Workspace Admin',
  organizationName: 'PULSE Business Intelligence',
  exportFormat: 'boss-8-column',
  defaultImportStatus: 'New',
  showImportAlerts: true,
  excellentThreshold: 85,
  strongThreshold: 65,
}

const emptyForm = {
  business: '',
  contact: '',
  phone: '',
  email: '',
  website: '',
  category: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  status: 'New' as LeadStatus,
  notes: '',
}

const emptyDomainForm = {
  domain: '',
  role: 'SEO Content Node' as DomainRole,
  provider: 'Cloudflare',
  sslActive: true,
  indexingStatus: 'Pending Verification' as IndexingStatus,
  articlesPublished: 0,
  targetKeywords: '',
  linkedLeadId: '',
  notes: '',
}

const emptyReputationForm = {
  linkedLeadId: '',
  businessName: '',
  platform: 'Google Business Profile' as ReputationPlatform,
  reviewer: '',
  rating: 5,
  sentiment: 'Positive' as ReputationSentiment,
  status: 'Needs Response' as ReputationStatus,
  claimSummary: '',
  responseDraft: '',
  sourceUrl: '',
}

const emptyCampaignForm = {
  name: '',
  channel: 'Email Outreach' as CampaignChannel,
  status: 'Draft' as CampaignStatus,
  targetLeadStatus: 'New',
  targetIndustry: '',
  targetState: '',
  subjectLine: 'Enhancing online visibility for {{company}}',
  messageTemplate:
    'Hi {{contact}},\n\nI was reviewing {{company}} in {{city}}, {{state}} and wanted to share a quick opportunity to strengthen your {{industry}} search presence and online reputation.\n\nWould you be open to a brief 10-minute chat this week?\n\nBest regards,',
  sentCount: 0,
  responsesCount: 0,
}

const validStatuses: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Not Interested',
]

const domainRoles: DomainRole[] = [
  'Primary Brand',
  'SEO Content Node',
  'Client Domain',
  'Landing Page',
]

const indexingStatuses: IndexingStatus[] = [
  'Indexed',
  'Submitted',
  'Pending Verification',
  'Needs Attention',
]

const reputationPlatforms: ReputationPlatform[] = [
  'Google Business Profile',
  'Yelp',
  'Trustpilot',
  'Facebook',
  'Better Business Bureau',
  'Industry Directory',
  'Other',
]

const reputationSentiments: ReputationSentiment[] = [
  'Positive',
  'Neutral',
  'Negative',
  'Disputed',
]

const reputationStatuses: ReputationStatus[] = [
  'Needs Response',
  'Drafted',
  'Responded',
  'Escalated',
  'Resolved',
]

const campaignChannels: CampaignChannel[] = [
  'Email Outreach',
  'Phone / Cold Call',
  'LinkedIn / Social',
  'Direct Mail / Flyer',
  'Multi-Channel',
]

const campaignStatuses: CampaignStatus[] = [
  'Draft',
  'Active',
  'Paused',
  'Completed',
]

function normalizeWebsite(website: string) {
  const value = website.trim()
  if (!value) return ''

  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`,
    )

    return url.hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return ''
  }
}

function normalizeBusiness(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
}

function normalizePhone(value: string) {
  return value.replace(/\D/g, '')
}

function normalizeZip(value: unknown) {
  const str = String(value ?? '').trim()
  if (!str) return ''
  return str.replace(/\.0+$/, '')
}

function getFullLocation(lead: Lead) {
  const cityStateZip = [lead.city, [lead.state, lead.zip].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')

  const structured = [lead.address, cityStateZip].filter(Boolean).join(', ')
  return structured || (lead.location ?? '').trim()
}

function getLeadScore(lead: Lead) {
  let score = 0

  if (lead.business.trim()) score += 15
  if (lead.contact.trim()) score += 15
  if (lead.phone.trim()) score += 15
  if (lead.email.trim()) score += 20
  if (lead.website.trim()) score += 15
  if (lead.category.trim()) score += 10
  if (getFullLocation(lead)) score += 10

  return score
}

function getLeadGrade(
  score: number,
  excellentThreshold = 85,
  strongThreshold = 65,
) {
  if (score >= excellentThreshold) return 'Excellent'
  if (score >= strongThreshold) return 'Strong'
  if (score >= 40) return 'Developing'
  return 'Needs Data'
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function validatePhone(phone: string) {
  const digits = normalizePhone(phone)
  return digits.length >= 10 && digits.length <= 15
}

function migrateLead(raw: Record<string, unknown>): Lead {
  const rawStatus = String(raw.status ?? 'New') as LeadStatus
  return {
    id: String(raw.id || crypto.randomUUID()),
    business: String(raw.business ?? ''),
    contact: String(raw.contact ?? ''),
    phone: String(raw.phone ?? ''),
    email: String(raw.email ?? ''),
    website: String(raw.website ?? ''),
    category: String(raw.category ?? ''),
    address: String(raw.address ?? raw.location ?? ''),
    city: String(raw.city ?? ''),
    state: String(raw.state ?? ''),
    zip: normalizeZip(raw.zip),
    location: raw.location ? String(raw.location) : undefined,
    status: validStatuses.includes(rawStatus) ? rawStatus : 'New',
    notes: String(raw.notes ?? ''),
    createdAt: String(raw.createdAt || raw.created_at || new Date().toISOString()),
  }
}

function mapDomainRow(raw: Record<string, unknown>): DomainRecord {
  const rawRole = String(raw.role ?? 'SEO Content Node') as DomainRole
  const rawStatus = String(
    raw.indexingStatus ?? raw.indexing_status ?? 'Pending Verification',
  ) as IndexingStatus
  return {
    id: String(raw.id || crypto.randomUUID()),
    domain: String(raw.domain ?? ''),
    role: domainRoles.includes(rawRole) ? rawRole : 'SEO Content Node',
    provider: String(raw.provider ?? 'Cloudflare'),
    sslActive: Boolean(raw.sslActive ?? raw.ssl_active ?? true),
    indexingStatus: indexingStatuses.includes(rawStatus)
      ? rawStatus
      : 'Pending Verification',
    articlesPublished: Number(raw.articlesPublished ?? raw.articles_published ?? 0) || 0,
    targetKeywords: String(raw.targetKeywords ?? raw.target_keywords ?? ''),
    linkedLeadId: String(raw.linkedLeadId ?? raw.linked_lead_id ?? ''),
    notes: String(raw.notes ?? ''),
    createdAt: String(raw.createdAt || raw.created_at || new Date().toISOString()),
  }
}

function mapReputationRow(raw: Record<string, unknown>): ReputationRecord {
  const rawPlatform = String(
    raw.platform ?? 'Google Business Profile',
  ) as ReputationPlatform
  const rawSentiment = String(raw.sentiment ?? 'Positive') as ReputationSentiment
  const rawStatus = String(raw.status ?? 'Needs Response') as ReputationStatus
  return {
    id: String(raw.id || crypto.randomUUID()),
    linkedLeadId: String(raw.linkedLeadId ?? raw.linked_lead_id ?? ''),
    businessName: String(raw.businessName ?? raw.business_name ?? ''),
    platform: reputationPlatforms.includes(rawPlatform)
      ? rawPlatform
      : 'Google Business Profile',
    reviewer: String(raw.reviewer ?? ''),
    rating: Math.min(5, Math.max(1, Number(raw.rating ?? 5) || 5)),
    sentiment: reputationSentiments.includes(rawSentiment)
      ? rawSentiment
      : 'Positive',
    status: reputationStatuses.includes(rawStatus)
      ? rawStatus
      : 'Needs Response',
    claimSummary: String(raw.claimSummary ?? raw.claim_summary ?? ''),
    responseDraft: String(raw.responseDraft ?? raw.response_draft ?? ''),
    sourceUrl: String(raw.sourceUrl ?? raw.source_url ?? ''),
    createdAt: String(raw.createdAt || raw.created_at || new Date().toISOString()),
  }
}

function mapCampaignRow(raw: Record<string, unknown>): CampaignRecord {
  const rawChannel = String(raw.channel ?? 'Email Outreach') as CampaignChannel
  const rawStatus = String(raw.status ?? 'Draft') as CampaignStatus
  return {
    id: String(raw.id || crypto.randomUUID()),
    name: String(raw.name ?? ''),
    channel: campaignChannels.includes(rawChannel)
      ? rawChannel
      : 'Email Outreach',
    status: campaignStatuses.includes(rawStatus) ? rawStatus : 'Draft',
    targetLeadStatus: String(
      raw.targetLeadStatus ?? raw.target_lead_status ?? 'New',
    ),
    targetIndustry: String(
      raw.targetIndustry ?? raw.target_industry ?? '',
    ),
    targetState: String(raw.targetState ?? raw.target_state ?? ''),
    subjectLine: String(raw.subjectLine ?? raw.subject_line ?? ''),
    messageTemplate: String(
      raw.messageTemplate ?? raw.message_template ?? '',
    ),
    sentCount: Number(raw.sentCount ?? raw.sent_count ?? 0) || 0,
    responsesCount: Number(raw.responsesCount ?? raw.responses_count ?? 0) || 0,
    createdAt: String(raw.createdAt || raw.created_at || new Date().toISOString()),
  }
}

function toLeadDbPayload(lead: Lead) {
  return {
    id: lead.id,
    business: lead.business,
    contact: lead.contact,
    phone: lead.phone,
    email: lead.email,
    website: lead.website,
    category: lead.category,
    address: lead.address || lead.location || '',
    city: lead.city,
    state: lead.state,
    zip: normalizeZip(lead.zip),
    status: lead.status,
    notes: lead.notes,
    created_at: lead.createdAt,
  }
}

function toDomainDbPayload(record: DomainRecord) {
  return {
    id: record.id,
    domain: record.domain,
    role: record.role,
    provider: record.provider,
    ssl_active: record.sslActive,
    indexing_status: record.indexingStatus,
    articles_published: record.articlesPublished,
    target_keywords: record.targetKeywords,
    linked_lead_id: record.linkedLeadId || null,
    notes: record.notes,
    created_at: record.createdAt,
  }
}

function toReputationDbPayload(record: ReputationRecord) {
  return {
    id: record.id,
    linked_lead_id: record.linkedLeadId || null,
    business_name: record.businessName,
    platform: record.platform,
    reviewer: record.reviewer,
    rating: record.rating,
    sentiment: record.sentiment,
    status: record.status,
    claim_summary: record.claimSummary,
    response_draft: record.responseDraft,
    source_url: record.sourceUrl,
    created_at: record.createdAt,
  }
}

function toCampaignDbPayload(record: CampaignRecord) {
  return {
    id: record.id,
    name: record.name,
    channel: record.channel,
    status: record.status,
    target_lead_status: record.targetLeadStatus,
    target_industry: record.targetIndustry,
    target_state: record.targetState,
    subject_line: record.subjectLine,
    message_template: record.messageTemplate,
    sent_count: record.sentCount,
    responses_count: record.responsesCount,
    created_at: record.createdAt,
  }
}

function buildReputationDraft(params: {
  businessName: string
  reviewer: string
  sentiment: ReputationSentiment
  platform: ReputationPlatform
}) {
  const brand = params.businessName.trim() || 'our team'
  const person = params.reviewer.trim() || 'there'

  if (params.sentiment === 'Positive') {
    return `Hi ${person}, thank you so much for sharing your experience on ${params.platform}! We truly appreciate your support and are glad ${brand} could deliver a great experience. Please reach out anytime we can assist you again.`
  }

  if (params.sentiment === 'Neutral') {
    return `Hi ${person}, thank you for taking the time to leave feedback on ${params.platform}. At ${brand}, we are always working to improve our service and would welcome the chance to learn how we can earn a 5-star experience next time.`
  }

  if (params.sentiment === 'Disputed') {
    return `Hi ${person}, we take all feedback seriously at ${brand}, though we have been unable to verify this interaction in our records. Please contact our support team directly with your reference details so we can review this matter promptly.`
  }

  return `Hi ${person}, thank you for bringing this to our attention on ${params.platform}. We sincerely apologize that your experience did not meet the standards we set at ${brand}. Please reach out to our team directly so we can look into this right away and make things right.`
}

function getCampaignAudience(
  allLeads: Lead[],
  criteria: {
    targetLeadStatus: string
    targetIndustry: string
    targetState: string
  },
) {
  const industryQuery = criteria.targetIndustry.toLowerCase().trim()
  const stateQuery = criteria.targetState.toLowerCase().trim()

  return allLeads.filter(lead => {
    const matchesStatus =
      criteria.targetLeadStatus === 'All' ||
      lead.status === criteria.targetLeadStatus

    const matchesIndustry =
      !industryQuery ||
      lead.category.toLowerCase().includes(industryQuery)

    const matchesState =
      !stateQuery ||
      lead.state.toLowerCase().includes(stateQuery) ||
      getFullLocation(lead).toLowerCase().includes(stateQuery)

    return matchesStatus && matchesIndustry && matchesState
  })
}

function renderTemplateForLead(template: string, lead?: Lead) {
  const sample = lead || {
    business: 'Apex Local Services',
    contact: 'there',
    city: 'Las Vegas',
    state: 'NV',
    category: 'local business',
    website: 'example.com',
  }

  return template
    .replace(/\{\{company\}\}/gi, sample.business || 'your company')
    .replace(/\{\{contact\}\}/gi, sample.contact || 'there')
    .replace(/\{\{city\}\}/gi, sample.city || 'your area')
    .replace(/\{\{state\}\}/gi, sample.state || '')
    .replace(/\{\{industry\}\}/gi, sample.category || 'business')
    .replace(/\{\{website\}\}/gi, sample.website || 'your website')
}

function generateProspectDossier(
  lead: Lead,
  linkedDomains: DomainRecord[],
  linkedReputation: ReputationRecord[],
) {
  const score = getLeadScore(lead)
  const cleanSite = normalizeWebsite(lead.website)
  const locationText = getFullLocation(lead) || 'Location not specified'
  const industryText = lead.category.trim() || 'General Business'

  const gaps: string[] = []
  if (!cleanSite)
    gaps.push(
      'No active website detected — high opportunity for web presence & directory placement',
    )
  if (!lead.email.trim())
    gaps.push(
      'Missing direct email — prioritize phone outreach or domain WHOIS/contact lookup',
    )
  if (!lead.contact.trim())
    gaps.push(
      'Decision-maker name unverified — ask for owner/manager on initial call',
    )
  if (
    linkedReputation.some(
      r => r.sentiment === 'Negative' || r.sentiment === 'Disputed',
    )
  ) {
    gaps.push(
      'Active negative/disputed reputation signal logged — lead with brand protection angle',
    )
  }
  if (!gaps.length) {
    gaps.push(
      'Complete profile — ready for multi-channel SEO & authority positioning pitch',
    )
  }

  const channelRecommendation =
    lead.email.trim() && validateEmail(lead.email)
      ? `Primary: Email (${lead.email}) + Follow-up Call (${lead.phone || 'No phone'})`
      : lead.phone.trim()
        ? `Primary: Direct Phone Call (${lead.phone})`
        : 'Primary: Local Directory / Social Outreach'

  const pitch = `Hi ${lead.contact.trim() || 'there'}, I was looking at ${lead.business} (${industryText}) in ${lead.city || 'your area'} and noticed ${
    cleanSite
      ? `an opportunity to strengthen search visibility around ${cleanSite} and boost local directory authority`
      : `you don't currently have a primary website listed, which leaves local search traffic on the table`
  }. Would you be open to a quick 5-minute overview this week?`

  return {
    score,
    cleanSite,
    locationText,
    industryText,
    gaps,
    channelRecommendation,
    pitch,
    domainCount: linkedDomains.length,
    reputationCount: linkedReputation.length,
  }
}

function App() {
  const [activeSection, setActiveSection] = useState('Overview')
  const [cloudSyncing, setCloudSyncing] = useState(false)

  const [leads, setLeads] = useState<Lead[]>(() => {
    try {
      const saved = localStorage.getItem('pulse-leads')
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed.map(migrateLead) : []
    } catch {
      return []
    }
  })

  const [domains, setDomains] = useState<DomainRecord[]>(() => {
    try {
      const saved = localStorage.getItem('pulse-domains')
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed.map(mapDomainRow) : []
    } catch {
      return []
    }
  })

  const [reputations, setReputations] = useState<ReputationRecord[]>(() => {
    try {
      const saved = localStorage.getItem('pulse-reputation')
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed.map(mapReputationRow) : []
    } catch {
      return []
    }
  })

  const [campaigns, setCampaigns] = useState<CampaignRecord[]>(() => {
    try {
      const saved = localStorage.getItem('pulse-campaigns')
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed.map(mapCampaignRow) : []
    } catch {
      return []
    }
  })

  const [settings, setSettings] = useState<PulseSettings>(() => {
    try {
      const saved = localStorage.getItem('pulse-settings')
      const parsed = saved ? JSON.parse(saved) : null
      return parsed ? { ...defaultSettings, ...parsed } : defaultSettings
    } catch {
      return defaultSettings
    }
  })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [importReport, setImportReport] =
    useState<ImportReport | null>(null)

  const [dossierLeadId, setDossierLeadId] = useState<string | null>(null)

  const [domainSearch, setDomainSearch] = useState('')
  const [domainStatusFilter, setDomainStatusFilter] = useState('All')
  const [showDomainForm, setShowDomainForm] = useState(false)
  const [editingDomainId, setEditingDomainId] = useState<string | null>(null)
  const [domainForm, setDomainForm] = useState(emptyDomainForm)

  const [reputationSearch, setReputationSearch] = useState('')
  const [reputationSentimentFilter, setReputationSentimentFilter] =
    useState('All')
  const [reputationStatusFilter, setReputationStatusFilter] = useState('All')
  const [showReputationForm, setShowReputationForm] = useState(false)
  const [editingReputationId, setEditingReputationId] = useState<string | null>(
    null,
  )
  const [reputationForm, setReputationForm] = useState(emptyReputationForm)

  const [campaignSearch, setCampaignSearch] = useState('')
  const [campaignStatusFilter, setCampaignStatusFilter] = useState('All')
  const [showCampaignForm, setShowCampaignForm] = useState(false)
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(
    null,
  )
  const [campaignForm, setCampaignForm] = useState(emptyCampaignForm)

  useEffect(() => {
    localStorage.setItem('pulse-leads', JSON.stringify(leads))
  }, [leads])

  useEffect(() => {
    localStorage.setItem('pulse-domains', JSON.stringify(domains))
  }, [domains])

  useEffect(() => {
    localStorage.setItem('pulse-reputation', JSON.stringify(reputations))
  }, [reputations])

  useEffect(() => {
    localStorage.setItem('pulse-campaigns', JSON.stringify(campaigns))
  }, [campaigns])

  useEffect(() => {
    localStorage.setItem('pulse-settings', JSON.stringify(settings))
  }, [settings])

  async function refreshFromCloud() {
    if (!supabase) return
    setCloudSyncing(true)
    try {
      const [leadsRes, domainsRes, repRes, campRes] = await Promise.all([
        supabase
          .from('pulse_leads')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('pulse_domains')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('pulse_reputation')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('pulse_campaigns')
          .select('*')
          .order('created_at', { ascending: false }),
      ])

      // Preserve local records that have not yet been uploaded.
      // Cloud records take priority when the same ID exists in both places.
      
      const mergeRecords = <T extends { id: string }>(
        cloudRecords: T[],
        localRecords: T[],
      ): T[] => {
        const cloudIds = new Set(cloudRecords.map(record => record.id))
      
        return [
          ...cloudRecords,
          ...localRecords.filter(record => !cloudIds.has(record.id)),
        ]
      }
      
      if (!leadsRes.error && Array.isArray(leadsRes.data)) {
        const cloudLeads = leadsRes.data.map(row =>
          migrateLead(row as Record<string, unknown>),
        )
      
        setLeads(current => mergeRecords(cloudLeads, current))
      }
      
      if (!domainsRes.error && Array.isArray(domainsRes.data)) {
        const cloudDomains = domainsRes.data.map(row =>
          mapDomainRow(row as Record<string, unknown>),
        )
      
        setDomains(current => mergeRecords(cloudDomains, current))
      }
      
      if (!repRes.error && Array.isArray(repRes.data)) {
        const cloudReputations = repRes.data.map(row =>
          mapReputationRow(row as Record<string, unknown>),
        )
      
        setReputations(current =>
          mergeRecords(cloudReputations, current),
        )
      }
      
      if (!campRes.error && Array.isArray(campRes.data)) {
        const cloudCampaigns = campRes.data.map(row =>
          mapCampaignRow(row as Record<string, unknown>),
        )
      
        setCampaigns(current =>
          mergeRecords(cloudCampaigns, current),
        )
      }
    } finally {
      setCloudSyncing(false)
    }
  }

  useEffect(() => {
    if (!supabase) return

    refreshFromCloud()

    const channel = supabase
      .channel('pulse-realtime-workspace')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pulse_leads' },
        () => {
          refreshFromCloud()
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pulse_domains' },
        () => {
          refreshFromCloud()
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pulse_reputation' },
        () => {
          refreshFromCloud()
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pulse_campaigns' },
        () => {
          refreshFromCloud()
        },
      )
      .subscribe()

    return () => {
      supabase?.removeChannel(channel)
    }
  }, [])

  async function pushLocalToCloud() {
    if (!supabase) {
      alert('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.')
      return
    }
    setCloudSyncing(true)
    try {
      const results = await Promise.all([
        leads.length
          ? supabase.from('pulse_leads').upsert(leads.map(toLeadDbPayload))
          : Promise.resolve({ error: null }),
        domains.length
          ? supabase
              .from('pulse_domains')
              .upsert(domains.map(toDomainDbPayload))
          : Promise.resolve({ error: null }),
        reputations.length
          ? supabase
              .from('pulse_reputation')
              .upsert(reputations.map(toReputationDbPayload))
          : Promise.resolve({ error: null }),
        campaigns.length
          ? supabase
              .from('pulse_campaigns')
              .upsert(campaigns.map(toCampaignDbPayload))
          : Promise.resolve({ error: null }),
      ])

      const firstError = results.find(r => r.error)?.error
      if (firstError) {
        alert(`Cloud sync issue: ${firstError.message}`)
      } else {
        alert('All local PULSE workspace records synced to Supabase.')
      }
    } finally {
      setCloudSyncing(false)
    }
  }

  const counts = {
    total: leads.length,
    new: leads.filter(lead => lead.status === 'New').length,
    contacted: leads.filter(lead => lead.status === 'Contacted').length,
    qualified: leads.filter(lead => lead.status === 'Qualified').length,
    converted: leads.filter(lead => lead.status === 'Converted').length,
  }

  const territoryBreakdown = useMemo(() => {
    const map = new Map<string, number>()

    leads.forEach(lead => {
      const label =
        [lead.city.trim(), lead.state.trim()].filter(Boolean).join(', ') ||
        lead.state.trim() ||
        'Unassigned Territory'
      map.set(label, (map.get(label) || 0) + 1)
    })

    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [leads])

  const industryBreakdown = useMemo(() => {
    const map = new Map<string, number>()

    leads.forEach(lead => {
      const label = lead.category.trim() || 'Uncategorized'
      map.set(label, (map.get(label) || 0) + 1)
    })

    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [leads])

  const domainMetrics = useMemo(
    () => ({
      total: domains.length,
      indexed: domains.filter(d => d.indexingStatus === 'Indexed').length,
      sslActive: domains.filter(d => d.sslActive).length,
      totalArticles: domains.reduce(
        (sum, d) => sum + (Number(d.articlesPublished) || 0),
        0,
      ),
    }),
    [domains],
  )

  const reputationMetrics = useMemo(() => {
    const total = reputations.length
    const avgRating = total
      ? (
          reputations.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) /
          total
        ).toFixed(1)
      : '0.0'

    const needsResponse = reputations.filter(
      item =>
        item.status === 'Needs Response' ||
        item.status === 'Drafted' ||
        item.status === 'Escalated',
    ).length

    const resolvedCount = reputations.filter(
      item => item.status === 'Responded' || item.status === 'Resolved',
    ).length

    return {
      total,
      avgRating,
      needsResponse,
      resolvedCount,
    }
  }, [reputations])

  const campaignMetrics = useMemo(() => {
    const total = campaigns.length
    const active = campaigns.filter(c => c.status === 'Active').length
    const totalSent = campaigns.reduce(
      (sum, c) => sum + (Number(c.sentCount) || 0),
      0,
    )
    const totalResponses = campaigns.reduce(
      (sum, c) => sum + (Number(c.responsesCount) || 0),
      0,
    )
    const responseRate = totalSent
      ? `${Math.round((totalResponses / totalSent) * 100)}%`
      : '0%'

    return {
      total,
      active,
      totalSent,
      responseRate,
    }
  }, [campaigns])

  const filteredDomains = useMemo(() => {
    const query = domainSearch.toLowerCase().trim()

    return domains.filter(item => {
      const linkedLead = leads.find(l => l.id === item.linkedLeadId)
      const matchesSearch =
        !query ||
        [
          item.domain,
          item.role,
          item.provider,
          item.targetKeywords,
          item.notes,
          linkedLead?.business ?? '',
        ].some(value => value.toLowerCase().includes(query))

      const matchesStatus =
        domainStatusFilter === 'All' ||
        item.indexingStatus === domainStatusFilter

      return matchesSearch && matchesStatus
    })
  }, [domains, leads, domainSearch, domainStatusFilter])

  const filteredReputations = useMemo(() => {
    const query = reputationSearch.toLowerCase().trim()

    return reputations.filter(item => {
      const matchesSearch =
        !query ||
        [
          item.businessName,
          item.platform,
          item.reviewer,
          item.claimSummary,
          item.responseDraft,
        ].some(value => value.toLowerCase().includes(query))

      const matchesSentiment =
        reputationSentimentFilter === 'All' ||
        item.sentiment === reputationSentimentFilter

      const matchesStatus =
        reputationStatusFilter === 'All' ||
        item.status === reputationStatusFilter

      return matchesSearch && matchesSentiment && matchesStatus
    })
  }, [
    reputations,
    reputationSearch,
    reputationSentimentFilter,
    reputationStatusFilter,
  ])

  const filteredCampaigns = useMemo(() => {
    const query = campaignSearch.toLowerCase().trim()

    return campaigns.filter(item => {
      const matchesSearch =
        !query ||
        [
          item.name,
          item.channel,
          item.targetIndustry,
          item.targetState,
          item.subjectLine,
        ].some(value => value.toLowerCase().includes(query))

      const matchesStatus =
        campaignStatusFilter === 'All' ||
        item.status === campaignStatusFilter

      return matchesSearch && matchesStatus
    })
  }, [campaigns, campaignSearch, campaignStatusFilter])

  const filteredLeads = useMemo(() => {
    const query = search.toLowerCase().trim()

    return leads.filter(lead => {
      const matchesSearch =
        !query ||
        [
          lead.business,
          lead.contact,
          lead.phone,
          lead.email,
          lead.website,
          lead.category,
          lead.address,
          lead.city,
          lead.state,
          lead.zip,
          getFullLocation(lead),
        ].some(value => value.toLowerCase().includes(query))

      const matchesStatus =
        statusFilter === 'All' || lead.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [leads, search, statusFilter])

  const completeness = (lead: Lead) => {
    const fields = [
      lead.business,
      lead.contact,
      lead.phone,
      lead.email,
      lead.website,
      lead.category,
      getFullLocation(lead),
    ]

    return fields.filter(value => value.trim() !== '').length
  }

  const dataQuality = useMemo(() => {
    if (!leads.length) return 0

    const total = leads.reduce(
      (sum, lead) => sum + completeness(lead),
      0,
    )

    return Math.round((total / (leads.length * 7)) * 100)
  }, [leads])

  const incompleteLeads = useMemo(
    () =>
      leads.filter(
        lead =>
          !lead.phone.trim() ||
          !lead.email.trim() ||
          !lead.website.trim(),
      ),
    [leads],
  )

  const duplicatePairs = useMemo(() => {
    const pairs: {
      first: Lead
      second: Lead
      reason: string
    }[] = []

    for (let i = 0; i < leads.length; i++) {
      for (let j = i + 1; j < leads.length; j++) {
        const a = leads[i]
        const b = leads[j]

        let reason = ''

        if (
          normalizeBusiness(a.business) ===
          normalizeBusiness(b.business)
        ) {
          reason = 'Matching business name'
        } else if (
          normalizePhone(a.phone).length >= 7 &&
          normalizePhone(a.phone) === normalizePhone(b.phone)
        ) {
          reason = 'Matching phone number'
        } else if (
          normalizeWebsite(a.website) &&
          normalizeWebsite(a.website) === normalizeWebsite(b.website)
        ) {
          reason = 'Matching website'
        }

        if (reason) {
          pairs.push({ first: a, second: b, reason })
        }
      }
    }

    return pairs
  }, [leads])

  const enrichmentMetrics = useMemo(
    () => ({
      excellent: leads.filter(
        lead => getLeadScore(lead) >= settings.excellentThreshold,
      ).length,
      strong: leads.filter(lead => {
        const score = getLeadScore(lead)
        return (
          score >= settings.strongThreshold &&
          score < settings.excellentThreshold
        )
      }).length,
      developing: leads.filter(lead => {
        const score = getLeadScore(lead)
        return score >= 40 && score < settings.strongThreshold
      }).length,
      needsData: leads.filter(lead => getLeadScore(lead) < 40).length,
      invalidEmails: leads.filter(
        lead => lead.email.trim() && !validateEmail(lead.email),
      ).length,
      invalidPhones: leads.filter(
        lead => lead.phone.trim() && !validatePhone(lead.phone),
      ).length,
      missingWebsites: leads.filter(
        lead => !lead.website.trim(),
      ).length,
    }),
    [leads, settings.excellentThreshold, settings.strongThreshold],
  )

  const scoredLeads = useMemo(
    () =>
      [...leads].sort(
        (a, b) => getLeadScore(b) - getLeadScore(a),
      ),
    [leads],
  )

  const activeDossier = useMemo(() => {
    if (!dossierLeadId) return null
    const lead = leads.find(item => item.id === dossierLeadId)
    if (!lead) return null

    const linkedDomains = domains.filter(
      d =>
        d.linkedLeadId === lead.id ||
        (normalizeWebsite(lead.website) &&
          normalizeWebsite(d.domain) === normalizeWebsite(lead.website)),
    )

    const linkedReputation = reputations.filter(
      r =>
        r.linkedLeadId === lead.id ||
        normalizeBusiness(r.businessName) === normalizeBusiness(lead.business),
    )

    return {
      lead,
      data: generateProspectDossier(lead, linkedDomains, linkedReputation),
    }
  }, [dossierLeadId, leads, domains, reputations])

  function openNewLead() {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  function editLead(lead: Lead) {
    setEditingId(lead.id)

    setForm({
      business: lead.business,
      contact: lead.contact,
      phone: lead.phone,
      email: lead.email,
      website: lead.website,
      category: lead.category,
      address: lead.address,
      city: lead.city,
      state: lead.state,
      zip: lead.zip,
      status: lead.status,
      notes: lead.notes,
    })

    setShowForm(true)
  }

  async function saveLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.business.trim()) {
      alert('Please enter a business name.')
      return
    }

    const cleanedForm = {
      ...form,
      zip: normalizeZip(form.zip),
    }

    if (editingId) {
      const existing = leads.find(l => l.id === editingId)
      const updatedLead: Lead = {
        ...(existing || { id: editingId, createdAt: new Date().toISOString() }),
        ...cleanedForm,
        location: undefined,
      }
      setLeads(current =>
        current.map(lead => (lead.id === editingId ? updatedLead : lead)),
      )
      if (supabase) {
        await supabase.from('pulse_leads').upsert(toLeadDbPayload(updatedLead))
      }
    } else {
      const newLead: Lead = {
        ...cleanedForm,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }

      setLeads(current => [newLead, ...current])
      if (supabase) {
        await supabase.from('pulse_leads').insert(toLeadDbPayload(newLead))
      }
    }

    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  async function deleteLead(id: string) {
    if (!window.confirm('Delete this business record?')) return

    setLeads(current => current.filter(lead => lead.id !== id))
    if (supabase) {
      await supabase.from('pulse_leads').delete().eq('id', id)
    }
  }

  function filterLeadsBySegment(queryText: string) {
    setSearch(
      queryText === 'Unassigned Territory' || queryText === 'Uncategorized'
        ? ''
        : queryText,
    )
    setStatusFilter('All')
    setActiveSection('Lead Intelligence')
  }

  // DOMAIN & SEO ACTIONS

  function openNewDomain() {
    setEditingDomainId(null)
    setDomainForm(emptyDomainForm)
    setShowDomainForm(true)
  }

  function editDomain(record: DomainRecord) {
    setEditingDomainId(record.id)
    setDomainForm({
      domain: record.domain,
      role: record.role,
      provider: record.provider,
      sslActive: record.sslActive,
      indexingStatus: record.indexingStatus,
      articlesPublished: record.articlesPublished,
      targetKeywords: record.targetKeywords,
      linkedLeadId: record.linkedLeadId,
      notes: record.notes,
    })
    setShowDomainForm(true)
  }

  async function saveDomain(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanDomain =
      normalizeWebsite(domainForm.domain) ||
      domainForm.domain.trim().toLowerCase()

    if (!cleanDomain) {
      alert('Please enter a valid domain name.')
      return
    }

    const payload = {
      ...domainForm,
      domain: cleanDomain,
      articlesPublished: Math.max(0, Number(domainForm.articlesPublished) || 0),
    }

    if (editingDomainId) {
      const existing = domains.find(d => d.id === editingDomainId)
      const updatedRecord: DomainRecord = {
        ...(existing || {
          id: editingDomainId,
          createdAt: new Date().toISOString(),
        }),
        ...payload,
      }
      setDomains(current =>
        current.map(item =>
          item.id === editingDomainId ? updatedRecord : item,
        ),
      )
      if (supabase) {
        await supabase
          .from('pulse_domains')
          .upsert(toDomainDbPayload(updatedRecord))
      }
    } else {
      const newRecord: DomainRecord = {
        ...payload,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }
      setDomains(current => [newRecord, ...current])
      if (supabase) {
        await supabase
          .from('pulse_domains')
          .insert(toDomainDbPayload(newRecord))
      }
    }

    setShowDomainForm(false)
    setEditingDomainId(null)
    setDomainForm(emptyDomainForm)
  }

  async function deleteDomain(id: string) {
    if (!window.confirm('Remove this domain from your SEO portfolio?')) return
    setDomains(current => current.filter(item => item.id !== id))
    if (supabase) {
      await supabase.from('pulse_domains').delete().eq('id', id)
    }
  }

  async function syncDomainsFromLeads() {
    const existing = new Set(domains.map(d => normalizeWebsite(d.domain)))
    const toAdd: DomainRecord[] = []

    leads.forEach(lead => {
      const host = normalizeWebsite(lead.website)
      if (host && !existing.has(host)) {
        existing.add(host)
        toAdd.push({
          id: crypto.randomUUID(),
          domain: host,
          role: 'Client Domain',
          provider: 'Detected from Lead',
          sslActive: lead.website.toLowerCase().startsWith('https://'),
          indexingStatus: 'Pending Verification',
          articlesPublished: 0,
          targetKeywords: lead.category || '',
          linkedLeadId: lead.id,
          notes: `Imported from lead: ${lead.business}`,
          createdAt: new Date().toISOString(),
        })
      }
    })

    if (!toAdd.length) {
      alert('All unique lead websites are already tracked in Domain & SEO.')
      return
    }

    setDomains(current => [...toAdd, ...current])
    if (supabase) {
      await supabase
        .from('pulse_domains')
        .upsert(toAdd.map(toDomainDbPayload))
    }
    alert(`Added ${toAdd.length} domain(s) from your Lead Intelligence records.`)
  }

  // REPUTATION ACTIONS

  function openNewReputation() {
    setEditingReputationId(null)
    setReputationForm(emptyReputationForm)
    setShowReputationForm(true)
  }

  function editReputation(record: ReputationRecord) {
    setEditingReputationId(record.id)
    setReputationForm({
      linkedLeadId: record.linkedLeadId,
      businessName: record.businessName,
      platform: record.platform,
      reviewer: record.reviewer,
      rating: record.rating,
      sentiment: record.sentiment,
      status: record.status,
      claimSummary: record.claimSummary,
      responseDraft: record.responseDraft,
      sourceUrl: record.sourceUrl,
    })
    setShowReputationForm(true)
  }

  async function saveReputation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const linkedLead = leads.find(l => l.id === reputationForm.linkedLeadId)
    const resolvedBusiness =
      reputationForm.businessName.trim() || linkedLead?.business || ''

    if (!resolvedBusiness) {
      alert('Please select a linked business or enter a business name.')
      return
    }

    const payload = {
      ...reputationForm,
      businessName: resolvedBusiness,
      rating: Math.min(5, Math.max(1, Number(reputationForm.rating) || 5)),
    }

    if (editingReputationId) {
      const existing = reputations.find(r => r.id === editingReputationId)
      const updatedRecord: ReputationRecord = {
        ...(existing || {
          id: editingReputationId,
          createdAt: new Date().toISOString(),
        }),
        ...payload,
      }
      setReputations(current =>
        current.map(item =>
          item.id === editingReputationId ? updatedRecord : item,
        ),
      )
      if (supabase) {
        await supabase
          .from('pulse_reputation')
          .upsert(toReputationDbPayload(updatedRecord))
      }
    } else {
      const newRecord: ReputationRecord = {
        ...payload,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }
      setReputations(current => [newRecord, ...current])
      if (supabase) {
        await supabase
          .from('pulse_reputation')
          .insert(toReputationDbPayload(newRecord))
      }
    }

    setShowReputationForm(false)
    setEditingReputationId(null)
    setReputationForm(emptyReputationForm)
  }

  async function deleteReputation(id: string) {
    if (!window.confirm('Delete this reputation/claim record?')) return
    setReputations(current => current.filter(item => item.id !== id))
    if (supabase) {
      await supabase.from('pulse_reputation').delete().eq('id', id)
    }
  }

  function copyResponseDraft(record: ReputationRecord) {
    const draft =
      record.responseDraft.trim() ||
      buildReputationDraft({
        businessName: record.businessName,
        reviewer: record.reviewer,
        sentiment: record.sentiment,
        platform: record.platform,
      })

    navigator.clipboard?.writeText(draft)
    alert(`Copied response for ${record.businessName}:\n\n"${draft}"`)
  }

  // CAMPAIGN ACTIONS

  function openNewCampaign() {
    setEditingCampaignId(null)
    setCampaignForm(emptyCampaignForm)
    setShowCampaignForm(true)
  }

  function editCampaign(record: CampaignRecord) {
    setEditingCampaignId(record.id)
    setCampaignForm({
      name: record.name,
      channel: record.channel,
      status: record.status,
      targetLeadStatus: record.targetLeadStatus,
      targetIndustry: record.targetIndustry,
      targetState: record.targetState,
      subjectLine: record.subjectLine,
      messageTemplate: record.messageTemplate,
      sentCount: record.sentCount,
      responsesCount: record.responsesCount,
    })
    setShowCampaignForm(true)
  }

  async function saveCampaign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!campaignForm.name.trim()) {
      alert('Please enter a campaign name.')
      return
    }

    const payload = {
      ...campaignForm,
      name: campaignForm.name.trim(),
      sentCount: Math.max(0, Number(campaignForm.sentCount) || 0),
      responsesCount: Math.max(0, Number(campaignForm.responsesCount) || 0),
    }

    if (editingCampaignId) {
      const existing = campaigns.find(c => c.id === editingCampaignId)
      const updatedRecord: CampaignRecord = {
        ...(existing || {
          id: editingCampaignId,
          createdAt: new Date().toISOString(),
        }),
        ...payload,
      }
      setCampaigns(current =>
        current.map(item =>
          item.id === editingCampaignId ? updatedRecord : item,
        ),
      )
      if (supabase) {
        await supabase
          .from('pulse_campaigns')
          .upsert(toCampaignDbPayload(updatedRecord))
      }
    } else {
      const newRecord: CampaignRecord = {
        ...payload,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }
      setCampaigns(current => [newRecord, ...current])
      if (supabase) {
        await supabase
          .from('pulse_campaigns')
          .insert(toCampaignDbPayload(newRecord))
      }
    }

    setShowCampaignForm(false)
    setEditingCampaignId(null)
    setCampaignForm(emptyCampaignForm)
  }

  async function deleteCampaign(id: string) {
    if (!window.confirm('Delete this campaign?')) return
    setCampaigns(current => current.filter(item => item.id !== id))
    if (supabase) {
      await supabase.from('pulse_campaigns').delete().eq('id', id)
    }
  }

  function previewCampaignMessage(campaign: CampaignRecord) {
    const audience = getCampaignAudience(leads, campaign)
    const sampleLead = audience[0] || leads[0]
    const renderedSubject = renderTemplateForLead(
      campaign.subjectLine,
      sampleLead,
    )
    const renderedBody = renderTemplateForLead(
      campaign.messageTemplate,
      sampleLead,
    )

    const fullPreview = `Subject: ${renderedSubject}\n\n${renderedBody}`
    navigator.clipboard?.writeText(fullPreview)

    alert(
      `SAMPLE PREVIEW (${sampleLead ? sampleLead.business : 'Sample Business'}) — Copied to clipboard:\n\n${fullPreview}`,
    )
  }

  async function logOutreachBatch(campaign: CampaignRecord) {
    const audience = getCampaignAudience(leads, campaign)

    if (!audience.length) {
      alert('No leads currently match this campaign audience.')
      return
    }

    const newLeadsInAudience = audience.filter(lead => lead.status === 'New')
    const countToLog = newLeadsInAudience.length || audience.length

    if (
      !window.confirm(
        `Log outreach for ${countToLog} matched lead(s)${
          newLeadsInAudience.length
            ? ' and update "New" leads to "Contacted"'
            : ''
        }?`,
      )
    ) {
      return
    }

    if (newLeadsInAudience.length) {
      const targetIds = new Set(newLeadsInAudience.map(l => l.id))
      const updatedLeads = leads.map(lead =>
        targetIds.has(lead.id) ? { ...lead, status: 'Contacted' as LeadStatus } : lead,
      )
      setLeads(updatedLeads)
      if (supabase) {
        const changed = updatedLeads.filter(l => targetIds.has(l.id))
        await supabase
          .from('pulse_leads')
          .upsert(changed.map(toLeadDbPayload))
      }
    }

    const updatedCampaign: CampaignRecord = {
      ...campaign,
      status: campaign.status === 'Draft' ? 'Active' : campaign.status,
      sentCount: campaign.sentCount + countToLog,
    }
    setCampaigns(current =>
      current.map(c => (c.id === campaign.id ? updatedCampaign : c)),
    )
    if (supabase) {
      await supabase
        .from('pulse_campaigns')
        .upsert(toCampaignDbPayload(updatedCampaign))
    }
  }

  function exportCSV(mode: ExportFormatMode = settings.exportFormat) {
    const headers =
      mode === 'full-crm'
        ? [
            'COMPANY NAME',
            'CONTACT',
            'PHONE NUMBER',
            'EMAIL',
            'WEBSITE',
            'INDUSTRY',
            'ADDRESS',
            'CITY',
            'STATE',
            'ZIPCODE',
            'STATUS',
            'NOTES',
            'CREATED AT',
          ]
        : [
            'COMPANY NAME',
            'ADDRESS',
            'CITY',
            'STATE',
            'ZIPCODE',
            'PHONE NUMBER',
            'WEBSITE',
            'INDUSTRY',
          ]

    const rows = leads.map(lead => {
      const values =
        mode === 'full-crm'
          ? [
              lead.business,
              lead.contact,
              lead.phone,
              lead.email,
              lead.website,
              lead.category,
              lead.address || lead.location || '',
              lead.city,
              lead.state,
              normalizeZip(lead.zip),
              lead.status,
              lead.notes,
              lead.createdAt,
            ]
          : [
              lead.business,
              lead.address || lead.location || '',
              lead.city,
              lead.state,
              normalizeZip(lead.zip),
              lead.phone,
              lead.website,
              lead.category,
            ]

      return values
        .map(value => `"${String(value ?? '').replace(/"/g, '""')}"`)
        .join(',')
    })

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download =
      mode === 'full-crm' ? 'pulse-leads-full.csv' : 'pulse-leads.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  // SETTINGS & BACKUP ACTIONS

  function exportWorkspaceBackup() {
    const backup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      settings,
      leads,
      domains,
      reputations,
      campaigns,
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateTag = new Date().toISOString().slice(0, 10)

    link.href = url
    link.download = `pulse-workspace-backup-${dateTag}.json`
    link.click()

    URL.revokeObjectURL(url)
  }

  function importWorkspaceBackup(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = async result => {
      try {
        const text = String(result.target?.result ?? '')
        const parsed = JSON.parse(text)

        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid backup structure.')
        }

        const nextLeads = Array.isArray(parsed.leads)
          ? parsed.leads.map((r: Record<string, unknown>) => migrateLead(r))
          : leads
        const nextDomains = Array.isArray(parsed.domains)
          ? parsed.domains.map((r: Record<string, unknown>) => mapDomainRow(r))
          : domains
        const nextReputations = Array.isArray(parsed.reputations)
          ? parsed.reputations.map((r: Record<string, unknown>) =>
              mapReputationRow(r),
            )
          : reputations
        const nextCampaigns = Array.isArray(parsed.campaigns)
          ? parsed.campaigns.map((r: Record<string, unknown>) =>
              mapCampaignRow(r),
            )
          : campaigns

        if (
          !window.confirm(
            `Restore backup from ${file.name}?\n\nLeads: ${nextLeads.length}\nDomains: ${nextDomains.length}\nReputation records: ${nextReputations.length}\nCampaigns: ${nextCampaigns.length}\n\nThis will update current workspace records.`,
          )
        ) {
          return
        }

        setLeads(nextLeads)
        setDomains(nextDomains)
        setReputations(nextReputations)
        setCampaigns(nextCampaigns)

        if (supabase) {
          await Promise.all([
            nextLeads.length
              ? supabase
                  .from('pulse_leads')
                  .upsert(nextLeads.map(toLeadDbPayload))
              : Promise.resolve(),
            nextDomains.length
              ? supabase
                  .from('pulse_domains')
                  .upsert(nextDomains.map(toDomainDbPayload))
              : Promise.resolve(),
            nextReputations.length
              ? supabase
                  .from('pulse_reputation')
                  .upsert(nextReputations.map(toReputationDbPayload))
              : Promise.resolve(),
            nextCampaigns.length
              ? supabase
                  .from('pulse_campaigns')
                  .upsert(nextCampaigns.map(toCampaignDbPayload))
              : Promise.resolve(),
          ])
        }

        if (parsed.settings && typeof parsed.settings === 'object') {
          setSettings({ ...defaultSettings, ...parsed.settings })
        }

        alert('PULSE workspace backup restored successfully.')
      } catch {
        alert(
          'Unable to restore backup. Please select a valid PULSE JSON backup file.',
        )
      }
    }

    reader.readAsText(file)
    event.target.value = ''
  }

  async function resetAllWorkspaceData() {
    if (
      !window.confirm(
        'WARNING: This will permanently delete all Leads, Domains, Reputation records, and Campaigns from this workspace. Continue?',
      )
    ) {
      return
    }

    setLeads([])
    setDomains([])
    setReputations([])
    setCampaigns([])
    setImportReport(null)

    if (supabase) {
      await Promise.all([
        supabase.from('pulse_leads').delete().not('id', 'is', null),
        supabase.from('pulse_domains').delete().not('id', 'is', null),
        supabase.from('pulse_reputation').delete().not('id', 'is', null),
        supabase.from('pulse_campaigns').delete().not('id', 'is', null),
      ])
    }

    alert('All PULSE workspace records have been cleared.')
  }

  // BULK IMPORT ENGINE

  function normalizeHeader(header: string) {
    return String(header)
      .toLowerCase()
      .trim()
      .replace(/[_-]/g, ' ')
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
  }

  function getColumn(
    headers: string[],
    aliases: string[],
  ) {
    return headers.findIndex(header =>
      aliases.includes(normalizeHeader(header)),
    )
  }

  function importFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = async result => {
      try {
        const data = result.target?.result

        if (!data) throw new Error('File could not be read.')
        const XLSX = await import('xlsx')

        const workbook = XLSX.read(data, {
          type: 'array',
          cellDates: false,
          cellText: true,
        })

        const sheet = workbook.Sheets[workbook.SheetNames[0]]

        if (!sheet) throw new Error('No worksheet found.')

        const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
          header: 1,
          defval: '',
          raw: false,
        })

        if (rows.length < 2) {
          alert('This file does not contain any business records.')
          return
        }

        const headers = (rows[0] as unknown[]).map(value =>
          String(value ?? '').trim(),
        )

        const businessColumn = getColumn(headers, [
          'company name',
          'business',
          'business name',
          'company',
          'name',
          'organization',
          'organization name',
        ])

        if (businessColumn === -1) {
          alert(
            'Could not find a company/business name column. Please include COMPANY NAME, Business, Business Name, or Company.',
          )
          return
        }

        const columns = {
          business: businessColumn,
          address: getColumn(headers, [
            'address',
            'street address',
            'business address',
            'location',
            'full address',
          ]),
          city: getColumn(headers, [
            'city',
            'town',
          ]),
          state: getColumn(headers, [
            'state',
            'province',
            'region',
          ]),
          zip: getColumn(headers, [
            'zipcode',
            'zip code',
            'zip',
            'postal code',
            'postal',
          ]),
          phone: getColumn(headers, [
            'phone number',
            'phone',
            'telephone',
            'business phone',
            'mobile',
          ]),
          website: getColumn(headers, [
            'website',
            'url',
            'domain',
            'website url',
            'web address',
          ]),
          category: getColumn(headers, [
            'industry',
            'category',
            'type',
            'business category',
          ]),
          contact: getColumn(headers, [
            'contact',
            'contact name',
            'person',
            'contact person',
            'owner',
            'owner name',
          ]),
          email: getColumn(headers, [
            'email',
            'email address',
            'business email',
          ]),
          status: getColumn(headers, ['status', 'lead status']),
          notes: getColumn(headers, [
            'notes',
            'description',
            'comments',
            'additional information',
          ]),
        }

        const getValue = (
          row: unknown[],
          index: number,
        ) => {
          if (index < 0) return ''
          return String(row[index] ?? '').trim()
        }

        const existingKeys = new Set<string>()

        leads.forEach(lead => {
          const name = normalizeBusiness(lead.business)
          const phone = normalizePhone(lead.phone)
          const website = normalizeWebsite(lead.website)

          if (name) existingKeys.add(`name:${name}`)
          if (phone.length >= 7) existingKeys.add(`phone:${phone}`)
          if (website) existingKeys.add(`website:${website}`)
        })

        const imported: Lead[] = []

        let skipped = 0
        let invalid = 0

        rows.slice(1).forEach(rawRow => {
          const row = rawRow as unknown[]

          const business = getValue(row, columns.business)

          if (!business) {
            const hasOtherData = row.some(
              value => String(value ?? '').trim() !== '',
            )

            if (hasOtherData) invalid++
            return
          }

          const phone = getValue(row, columns.phone)
          const website = getValue(row, columns.website)

          const nameKey = `name:${normalizeBusiness(business)}`
          const phoneKey = `phone:${normalizePhone(phone)}`
          const websiteKey = `website:${normalizeWebsite(website)}`

          const isDuplicate =
            existingKeys.has(nameKey) ||
            (normalizePhone(phone).length >= 7 &&
              existingKeys.has(phoneKey)) ||
            (!!normalizeWebsite(website) &&
              existingKeys.has(websiteKey))

          if (isDuplicate) {
            skipped++
            return
          }

          const rawStatus = getValue(row, columns.status)
          const matchedStatus = validStatuses.find(
            status =>
              status.toLowerCase() === rawStatus.toLowerCase(),
          )

          const lead: Lead = {
            id: crypto.randomUUID(),
            business,
            contact: getValue(row, columns.contact),
            phone,
            email: getValue(row, columns.email),
            website,
            category: getValue(row, columns.category),
            address: getValue(row, columns.address),
            city: getValue(row, columns.city),
            state: getValue(row, columns.state),
            zip: normalizeZip(getValue(row, columns.zip)),
            status: matchedStatus || settings.defaultImportStatus,
            notes: getValue(row, columns.notes),
            createdAt: new Date().toISOString(),
          }

          imported.push(lead)

          existingKeys.add(nameKey)

          if (normalizePhone(phone).length >= 7) {
            existingKeys.add(phoneKey)
          }

          if (normalizeWebsite(website)) {
            existingKeys.add(websiteKey)
          }
        })

        if (imported.length) {
          setLeads(current => [...imported, ...current])
          if (supabase) {
            await supabase
              .from('pulse_leads')
              .insert(imported.map(toLeadDbPayload))
          }
        }

        setImportReport({
          fileName: file.name,
          added: imported.length,
          skipped,
          invalid,
        })

        if (settings.showImportAlerts) {
          alert(
            `PULSE IMPORT COMPLETE\n\nAdded: ${imported.length}\nSkipped duplicates: ${skipped}\nInvalid rows: ${invalid}`,
          )
        }
      } catch (error) {
        console.error('Import error:', error)
        alert(
          'Unable to import this file. Please check that it is a valid CSV or Excel spreadsheet.',
        )
      }
    }

    reader.onerror = () => {
      alert('There was a problem reading your file.')
    }

    reader.readAsArrayBuffer(file)
    event.target.value = ''
  }

  async function cleanExactDuplicates() {
    const sorted = [...leads].sort(
      (a, b) => completeness(b) - completeness(a),
    )

    const seen = new Set<string>()
    const duplicates = new Set<string>()

    for (const lead of sorted) {
      const key = normalizeBusiness(lead.business)

      if (key && seen.has(key)) {
        duplicates.add(lead.id)
      } else if (key) {
        seen.add(key)
      }
    }

    if (!duplicates.size) {
      alert('No exact duplicate business names found.')
      return
    }

    if (
      !window.confirm(
        `Remove ${duplicates.size} duplicate records? The most complete record will be kept.`,
      )
    ) {
      return
    }

    const idsToRemove = Array.from(duplicates)
    setLeads(current => current.filter(lead => !duplicates.has(lead.id)))
    if (supabase) {
      await supabase.from('pulse_leads').delete().in('id', idsToRemove)
    }
  }

  function renderStats() {
    return (
      <section className="stats-grid">
        {[
          { label: 'TOTAL LEADS', value: counts.total },
          { label: 'NEW LEADS', value: counts.new },
          { label: 'CONTACTED', value: counts.contacted },
          { label: 'QUALIFIED', value: counts.qualified },
        ].map(item => (
          <article className="stat-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value.toLocaleString()}</strong>
          </article>
        ))}
      </section>
    )
  }

  const formMatchedAudience = useMemo(
    () => getCampaignAudience(leads, campaignForm),
    [leads, campaignForm],
  )

  return (
    <div className="pulse-app">
      <aside className="sidebar">
        <div className="brand">
          <h1>PULSE<span>.</span></h1>
          <p>BUSINESS INTELLIGENCE</p>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav>
          {sections.map(section => (
            <button
              key={section.name}
              className={`nav-link ${
                activeSection === section.name ? 'active' : ''
              }`}
              onClick={() => setActiveSection(section.name)}
            >
              <span className="nav-icon">{section.icon}</span>
              {section.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="online-dot" />
          {isCloudEnabled
            ? cloudSyncing
              ? 'SYNCING CLOUD...'
              : 'SUPABASE CLOUD ACTIVE'
            : 'LOCAL MODE ACTIVE'}
          <p>THE INTELLIGENCE BEHIND THE INFORMATION.</p>
        </div>
      </aside>

      <main className="main-content">
        <header>
          <div>
            <p className="eyebrow">PULSE / WORKSPACE</p>
            <h2>{activeSection}</h2>
          </div>

          <div className="header-status">
            <span className="online-dot" />
            {settings.organizationName} •{' '}
            {isCloudEnabled ? 'Cloud synced' : 'Local storage mode'}
          </div>
        </header>

        {/* OVERVIEW */}

        {activeSection === 'Overview' && (
          <>
            <section className="welcome">
              <p>YOUR BUSINESS INTELLIGENCE COMMAND CENTER</p>
              <h2>Welcome to PULSE, {settings.operatorName}.</h2>
              <p>Your business data, connected in one place.</p>
            </section>
           
            <GlobalCounters />
           
            {renderStats()}

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">EXECUTIVE ANALYTICS</p>
                  <h3>Conversion Pipeline &amp; Stage Velocity</h3>
                </div>
                <span className="workspace-tag">
                  {counts.total
                    ? `${Math.round((counts.converted / counts.total) * 100)}% CONVERSION RATE`
                    : 'LIVE FUNNEL'}
                </span>
              </div>

              {[
                { label: 'New Prospects', count: counts.new },
                { label: 'Contacted', count: counts.contacted },
                { label: 'Qualified Opportunities', count: counts.qualified },
                { label: 'Converted Clients', count: counts.converted },
              ].map(stage => {
                const pct = counts.total
                  ? Math.round((stage.count / counts.total) * 100)
                  : 0

                return (
                  <div key={stage.label} style={{ margin: '16px 0' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 6,
                        color: '#d7e6f5',
                        fontSize: 13,
                      }}
                    >
                      <span>{stage.label}</span>
                      <strong style={{ color: '#39c8ff' }}>
                        {stage.count.toLocaleString()} ({pct}%)
                      </strong>
                    </div>
                    <div className="quality-track">
                      <div
                        className="quality-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </section>

            {leads.length > 0 && (
              <div className="dashboard-grid">
                <section className="lead-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">TERRITORY INTELLIGENCE</p>
                      <h3>Top Markets</h3>
                    </div>
                    <span className="workspace-tag">CLICK TO FILTER</span>
                  </div>

                  {territoryBreakdown.map(item => (
                    <div
                      key={item.name}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 0',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                      }}
                    >
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => filterLeadsBySegment(item.name)}
                      >
                        {item.name} →
                      </button>
                      <span className="duplicate-tag">
                        {item.count.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </section>

                <section className="lead-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">VERTICAL DISTRIBUTION</p>
                      <h3>Top Industries</h3>
                    </div>
                    <span className="workspace-tag">CLICK TO FILTER</span>
                  </div>

                  {industryBreakdown.map(item => (
                    <div
                      key={item.name}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 0',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                      }}
                    >
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => filterLeadsBySegment(item.name)}
                      >
                        {item.name} →
                      </button>
                      <span className="duplicate-tag">
                        {item.count.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </section>
              </div>
            )}

            <section className="dashboard-grid">
              {[
                {
                  icon: '◎',
                  name: 'Lead Intelligence',
                  description:
                    'Organize, search, import, and manage business prospects.',
                },
                {
                  icon: '▤',
                  name: 'Data Management',
                  description:
                    'Monitor database health and identify duplicates.',
                },
                {
                  icon: '⌘',
                  name: 'Domain & SEO',
                  description:
                    'Centralize domain intelligence and SEO operations.',
                },
                {
                  icon: '✧',
                  name: 'Reputation',
                  description:
                    'Manage business reputation and customer feedback.',
                },
                {
                  icon: '➤',
                  name: 'Campaigns',
                  description: 'Organize outreach and marketing campaigns.',
                },
                {
                  icon: '✳',
                  name: 'AI Strategist',
                  description:
                    'Analyze prospects and prioritize lead enrichment.',
                },
              ].map(card => (
                <article className="dashboard-card" key={card.name}>
                  <span className="card-icon">{card.icon}</span>
                  <h3>{card.name}</h3>
                  <p>{card.description}</p>
                  <button
                    className="text-btn"
                    onClick={() => setActiveSection(card.name)}
                  >
                    Open module →
                  </button>
                </article>
              ))}
            </section>
          </>
        )}

        {/* LEAD INTELLIGENCE */}

        {activeSection === 'Lead Intelligence' && (
          <>
            <section className="welcome compact-welcome">
              <p>PROSPECTING / CUSTOMER DATA</p>
              <h2>Lead Intelligence</h2>
              <p>Your centralized business prospect database.</p>
            </section>

            {renderStats()}

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">DATABASE / RECORDS</p>
                  <h3>Business Leads</h3>
                </div>

                <button className="primary-btn" onClick={openNewLead}>
                  + Add Lead
                </button>
              </div>

              <div className="toolbar">
                <input
                  className="search-input"
                  placeholder="Search businesses, location, phone, industry..."
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                />

                <select
                  className="status-select"
                  value={statusFilter}
                  onChange={event => setStatusFilter(event.target.value)}
                >
                  <option value="All">All Statuses</option>
                  {validStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  className="secondary-btn"
                  onClick={() => exportCSV()}
                >
                  Export CSV
                </button>

                <label className="secondary-btn import-label">
                  Import CSV / Excel
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={importFile}
                    hidden
                  />
                </label>
              </div>

              {importReport && (
                <section className="lead-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">LATEST BULK IMPORT</p>
                      <h3>{importReport.fileName}</h3>
                    </div>
                    <span className="workspace-tag">IMPORT COMPLETE</span>
                  </div>

                  <div className="stats-grid">
                    <article className="stat-card">
                      <span>ADDED</span>
                      <strong>{importReport.added}</strong>
                    </article>
                    <article className="stat-card">
                      <span>SKIPPED</span>
                      <strong>{importReport.skipped}</strong>
                    </article>
                    <article className="stat-card">
                      <span>INVALID</span>
                      <strong>{importReport.invalid}</strong>
                    </article>
                    <article className="stat-card">
                      <span>FILE</span>
                      <strong>✓</strong>
                    </article>
                  </div>
                </section>
              )}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>COMPANY NAME</th>
                      <th>LOCATION</th>
                      <th>PHONE</th>
                      <th>WEBSITE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLeads.map(lead => (
                      <tr key={lead.id}>
                        <td>
                          <strong>{lead.business}</strong>
                          <small>{lead.category}</small>
                        </td>
                        <td>{getFullLocation(lead) || '—'}</td>
                        <td>{lead.phone || '—'}</td>
                        <td>{lead.website || '—'}</td>
                        <td>
                          <select
                            className="status-select"
                            value={lead.status}
                            onChange={async event => {
                              const status = event.target.value as LeadStatus
                              const updatedLead = { ...lead, status }

                              setLeads(current =>
                                current.map(item =>
                                  item.id === lead.id ? updatedLead : item,
                                ),
                              )
                              if (supabase) {
                                await supabase
                                  .from('pulse_leads')
                                  .update({ status })
                                  .eq('id', lead.id)
                              }
                            }}
                          >
                            {validStatuses.map(status => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="actions">
                          <button onClick={() => setDossierLeadId(lead.id)}>
                            Dossier
                          </button>
                          <button onClick={() => editLead(lead)}>
                            Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => deleteLead(lead.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!filteredLeads.length && (
                  <div className="empty-state">
                    <span>◎</span>
                    <h3>No business records found</h3>
                    <p>Add a lead or import your business database.</p>
                  </div>
                )}
              </div>

              <div className="table-footer">
                Showing {filteredLeads.length} of {leads.length} records
              </div>
            </section>
          </>
        )}

        {/* DATA MANAGEMENT */}

        {activeSection === 'Data Management' && (
          <>
            <section className="welcome compact-welcome">
              <p>DATA OPERATIONS / QUALITY CONTROL</p>
              <h2>Data Management Center</h2>
              <p>Analyze, validate, and maintain your business database.</p>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span>TOTAL RECORDS</span>
                <strong>{leads.length}</strong>
              </article>
              <article className="stat-card">
                <span>DATA QUALITY</span>
                <strong>{dataQuality}%</strong>
              </article>
              <article className="stat-card">
                <span>INCOMPLETE RECORDS</span>
                <strong>{incompleteLeads.length}</strong>
              </article>
              <article className="stat-card">
                <span>POTENTIAL DUPLICATES</span>
                <strong>{duplicatePairs.length}</strong>
              </article>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">DATABASE HEALTH</p>
                  <h3>Data Quality Overview</h3>
                </div>
                <span className="workspace-tag">
                  {dataQuality >= 80 ? 'GOOD DATA HEALTH' : 'NEEDS ATTENTION'}
                </span>
              </div>

              <div className="quality-track">
                <div
                  className="quality-fill"
                  style={{ width: `${dataQuality}%` }}
                />
              </div>

              <p className="quality-description">
                Your database has a {dataQuality}% completeness score based
                on seven key business information fields.
              </p>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">DUPLICATE DETECTION</p>
                  <h3>Potential Duplicate Records</h3>
                </div>
                <button
                  className="secondary-btn"
                  onClick={cleanExactDuplicates}
                >
                  Clean Exact Duplicates
                </button>
              </div>

              {duplicatePairs.length === 0 ? (
                <div className="empty-state">
                  <span>✓</span>
                  <h3>No potential duplicates detected</h3>
                  <p>No matching names, phone numbers, or websites found.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>FIRST RECORD</th>
                        <th>SECOND RECORD</th>
                        <th>MATCH REASON</th>
                      </tr>
                    </thead>
                    <tbody>
                      {duplicatePairs.map((pair, index) => (
                        <tr key={`${pair.first.id}-${pair.second.id}-${index}`}>
                          <td>{pair.first.business}</td>
                          <td>{pair.second.business}</td>
                          <td>
                            <span className="duplicate-tag">
                              {pair.reason}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="quality-description">
                Automatic cleanup removes exact matching business names
                and keeps the most complete record. Phone and website
                matches are flagged for review, not automatically deleted.
              </p>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">RECORD VALIDATION</p>
                  <h3>Incomplete Business Records</h3>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>BUSINESS</th>
                      <th>PHONE</th>
                      <th>EMAIL</th>
                      <th>WEBSITE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incompleteLeads.map(lead => (
                      <tr key={lead.id}>
                        <td>{lead.business}</td>
                        <td>{lead.phone ? 'Complete' : 'Missing'}</td>
                        <td>{lead.email ? 'Complete' : 'Missing'}</td>
                        <td>{lead.website ? 'Complete' : 'Missing'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!incompleteLeads.length && (
                  <div className="empty-state">
                    <h3>All records have the required contact fields.</h3>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* DOMAIN & SEO */}

        {activeSection === 'Domain & SEO' && (
          <>
            <section className="welcome compact-welcome">
              <p>INFRASTRUCTURE / SEARCH VISIBILITY</p>
              <h2>Domain &amp; SEO Operations</h2>
              <p>
                Manage your domain portfolio, indexing status, SSL health, and SEO content assets.
              </p>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span>TOTAL DOMAINS</span>
                <strong>{domainMetrics.total}</strong>
              </article>
              <article className="stat-card">
                <span>INDEXED DOMAINS</span>
                <strong>{domainMetrics.indexed}</strong>
              </article>
              <article className="stat-card">
                <span>ACTIVE SSL</span>
                <strong>{domainMetrics.sslActive}</strong>
              </article>
              <article className="stat-card">
                <span>PUBLISHED ARTICLES</span>
                <strong>{domainMetrics.totalArticles.toLocaleString()}</strong>
              </article>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">PORTFOLIO / ASSETS</p>
                  <h3>Tracked Domains &amp; SEO Nodes</h3>
                </div>

                <div className="actions">
                  <button
                    className="secondary-btn"
                    onClick={syncDomainsFromLeads}
                  >
                    Sync from Leads
                  </button>
                  <button className="primary-btn" onClick={openNewDomain}>
                    + Add Domain
                  </button>
                </div>
              </div>

              <div className="toolbar">
                <input
                  className="search-input"
                  placeholder="Search domains, keywords, DNS provider, or linked lead..."
                  value={domainSearch}
                  onChange={event => setDomainSearch(event.target.value)}
                />

                <select
                  className="status-select"
                  value={domainStatusFilter}
                  onChange={event => setDomainStatusFilter(event.target.value)}
                >
                  <option value="All">All Indexing States</option>
                  {indexingStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>DOMAIN</th>
                      <th>ROLE &amp; PROVIDER</th>
                      <th>SSL</th>
                      <th>ARTICLES</th>
                      <th>INDEXING STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDomains.map(item => {
                      const linkedLead = leads.find(
                        l => l.id === item.linkedLeadId,
                      )

                      return (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.domain}</strong>
                            <small>
                              {item.targetKeywords ||
                                (linkedLead
                                  ? `Linked: ${linkedLead.business}`
                                  : 'No target keywords')}
                            </small>
                          </td>
                          <td>
                            <div>{item.role}</div>
                            <small>{item.provider || '—'}</small>
                          </td>
                          <td>
                            <span className="duplicate-tag">
                              {item.sslActive ? 'HTTPS Active' : 'No SSL'}
                            </span>
                          </td>
                          <td>
                            <strong>{item.articlesPublished}</strong>
                          </td>
                          <td>
                            <select
                              className="status-select"
                              value={item.indexingStatus}
                              onChange={async event => {
                                const indexingStatus =
                                  event.target.value as IndexingStatus

                                setDomains(current =>
                                  current.map(d =>
                                    d.id === item.id
                                      ? { ...d, indexingStatus }
                                      : d,
                                  ),
                                )
                                if (supabase) {
                                  await supabase
                                    .from('pulse_domains')
                                    .update({ indexing_status: indexingStatus })
                                    .eq('id', item.id)
                                }
                              }}
                            >
                              {indexingStatuses.map(status => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="actions">
                            <button onClick={() => editDomain(item)}>
                              Edit
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => deleteDomain(item.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {!filteredDomains.length && (
                  <div className="empty-state">
                    <span>⌘</span>
                    <h3>No domains tracked yet</h3>
                    <p>
                      Add a domain manually or click &ldquo;Sync from Leads&rdquo; to pull websites from your lead records.
                    </p>
                  </div>
                )}
              </div>

              <div className="table-footer">
                Showing {filteredDomains.length} of {domains.length} domains
              </div>
            </section>
          </>
        )}

        {/* REPUTATION */}

        {activeSection === 'Reputation' && (
          <>
            <section className="welcome compact-welcome">
              <p>BRAND PERCEPTION / CLAIM &amp; REVIEW RESPONSE</p>
              <h2>Reputation Management</h2>
              <p>
                Monitor reviews, track online claims, manage sentiment, and generate brand responses.
              </p>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span>TOTAL RECORDS</span>
                <strong>{reputationMetrics.total}</strong>
              </article>
              <article className="stat-card">
                <span>AVERAGE RATING</span>
                <strong>{reputationMetrics.avgRating} ★</strong>
              </article>
              <article className="stat-card">
                <span>NEEDS ACTION</span>
                <strong>{reputationMetrics.needsResponse}</strong>
              </article>
              <article className="stat-card">
                <span>RESPONDED / RESOLVED</span>
                <strong>{reputationMetrics.resolvedCount}</strong>
              </article>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">CLAIMS &amp; REVIEWS</p>
                  <h3>Reputation Monitor</h3>
                </div>

                <button className="primary-btn" onClick={openNewReputation}>
                  + Log Review / Claim
                </button>
              </div>

              <div className="toolbar">
                <input
                  className="search-input"
                  placeholder="Search business, platform, reviewer, or claim details..."
                  value={reputationSearch}
                  onChange={event => setReputationSearch(event.target.value)}
                />

                <select
                  className="status-select"
                  value={reputationSentimentFilter}
                  onChange={event =>
                    setReputationSentimentFilter(event.target.value)
                  }
                >
                  <option value="All">All Sentiments</option>
                  {reputationSentiments.map(sentiment => (
                    <option key={sentiment} value={sentiment}>
                      {sentiment}
                    </option>
                  ))}
                </select>

                <select
                  className="status-select"
                  value={reputationStatusFilter}
                  onChange={event =>
                    setReputationStatusFilter(event.target.value)
                  }
                >
                  <option value="All">All Response States</option>
                  {reputationStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>BUSINESS &amp; PLATFORM</th>
                      <th>REVIEWER &amp; RATING</th>
                      <th>SENTIMENT</th>
                      <th>CLAIM / SUMMARY</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredReputations.map(item => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.businessName}</strong>
                          <small>{item.platform}</small>
                        </td>
                        <td>
                          <div>{item.reviewer || 'Anonymous'}</div>
                          <small>
                            {'★'.repeat(item.rating)}
                            {'☆'.repeat(5 - item.rating)}
                          </small>
                        </td>
                        <td>
                          <span className="duplicate-tag">
                            {item.sentiment}
                          </span>
                        </td>
                        <td>
                          {item.claimSummary || 'No summary logged'}
                        </td>
                        <td>
                          <select
                            className="status-select"
                            value={item.status}
                            onChange={async event => {
                              const status =
                                event.target.value as ReputationStatus

                              setReputations(current =>
                                current.map(r =>
                                  r.id === item.id ? { ...r, status } : r,
                                ),
                              )
                              if (supabase) {
                                await supabase
                                  .from('pulse_reputation')
                                  .update({ status })
                                  .eq('id', item.id)
                              }
                            }}
                          >
                            {reputationStatuses.map(status => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="actions">
                          <button onClick={() => copyResponseDraft(item)}>
                            Copy Reply
                          </button>
                          <button onClick={() => editReputation(item)}>
                            Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => deleteReputation(item.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!filteredReputations.length && (
                  <div className="empty-state">
                    <span>✧</span>
                    <h3>No reputation records logged yet</h3>
                    <p>
                      Log a review, directory claim, or customer mention to track sentiment and draft responses.
                    </p>
                  </div>
                )}
              </div>

              <div className="table-footer">
                Showing {filteredReputations.length} of {reputations.length}{' '}
                records
              </div>
            </section>
          </>
        )}

        {/* CAMPAIGNS */}

        {activeSection === 'Campaigns' && (
          <>
            <section className="welcome compact-welcome">
              <p>OUTREACH / AUDIENCE TARGETING</p>
              <h2>Campaign Operations</h2>
              <p>
                Segment your business leads, personalize outreach templates, and track campaign execution.
              </p>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span>TOTAL CAMPAIGNS</span>
                <strong>{campaignMetrics.total}</strong>
              </article>
              <article className="stat-card">
                <span>ACTIVE CAMPAIGNS</span>
                <strong>{campaignMetrics.active}</strong>
              </article>
              <article className="stat-card">
                <span>OUTREACH SENT</span>
                <strong>{campaignMetrics.totalSent.toLocaleString()}</strong>
              </article>
              <article className="stat-card">
                <span>RESPONSE RATE</span>
                <strong>{campaignMetrics.responseRate}</strong>
              </article>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">OUTREACH / PIPELINE</p>
                  <h3>Marketing &amp; Prospecting Campaigns</h3>
                </div>

                <button className="primary-btn" onClick={openNewCampaign}>
                  + New Campaign
                </button>
              </div>

              <div className="toolbar">
                <input
                  className="search-input"
                  placeholder="Search campaigns, channel, industry, or state..."
                  value={campaignSearch}
                  onChange={event => setCampaignSearch(event.target.value)}
                />

                <select
                  className="status-select"
                  value={campaignStatusFilter}
                  onChange={event =>
                    setCampaignStatusFilter(event.target.value)
                  }
                >
                  <option value="All">All Campaign States</option>
                  {campaignStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>CAMPAIGN &amp; CHANNEL</th>
                      <th>AUDIENCE SEGMENT</th>
                      <th>MATCHED LEADS</th>
                      <th>SENT / REPLIES</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCampaigns.map(item => {
                      const audience = getCampaignAudience(leads, item)
                      const segmentLabels = [
                        item.targetLeadStatus !== 'All'
                          ? `Status: ${item.targetLeadStatus}`
                          : 'All Statuses',
                        item.targetIndustry || null,
                        item.targetState || null,
                      ]
                        .filter(Boolean)
                        .join(' • ')

                      return (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.name}</strong>
                            <small>{item.channel}</small>
                          </td>
                          <td>{segmentLabels}</td>
                          <td>
                            <span className="duplicate-tag">
                              {audience.length.toLocaleString()} leads
                            </span>
                          </td>
                          <td>
                            <strong>{item.sentCount}</strong> /{' '}
                            {item.responsesCount}
                          </td>
                          <td>
                            <select
                              className="status-select"
                              value={item.status}
                              onChange={async event => {
                                const status =
                                  event.target.value as CampaignStatus

                                setCampaigns(current =>
                                  current.map(c =>
                                    c.id === item.id ? { ...c, status } : c,
                                  ),
                                )
                                if (supabase) {
                                  await supabase
                                    .from('pulse_campaigns')
                                    .update({ status })
                                    .eq('id', item.id)
                                }
                              }}
                            >
                              {campaignStatuses.map(status => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="actions">
                            <button
                              onClick={() => previewCampaignMessage(item)}
                            >
                              Preview
                            </button>
                            <button onClick={() => logOutreachBatch(item)}>
                              Log Batch
                            </button>
                            <button onClick={() => editCampaign(item)}>
                              Edit
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => deleteCampaign(item.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {!filteredCampaigns.length && (
                  <div className="empty-state">
                    <span>➤</span>
                    <h3>No campaigns created yet</h3>
                    <p>
                      Create an outreach campaign to target specific industries, states, or lead statuses.
                    </p>
                  </div>
                )}
              </div>

              <div className="table-footer">
                Showing {filteredCampaigns.length} of {campaigns.length}{' '}
                campaigns
              </div>
            </section>
          </>
        )}

        {/* AI STRATEGIST */}

        {activeSection === 'AI Strategist' && (
          <>
            <section className="welcome compact-welcome">
              <p>INTELLIGENCE / LEAD ENRICHMENT &amp; DOSSIERS</p>
              <h2>AI Lead Intelligence</h2>
              <p>
                Evaluate prospect data quality and generate instant outreach dossiers.
              </p>
            </section>

            <section className="stats-grid">
              {[
                {
                  label: 'EXCELLENT PROSPECTS',
                  value: enrichmentMetrics.excellent,
                },
                { label: 'STRONG PROSPECTS', value: enrichmentMetrics.strong },
                {
                  label: 'INVALID EMAILS',
                  value: enrichmentMetrics.invalidEmails,
                },
                {
                  label: 'MISSING WEBSITES',
                  value: enrichmentMetrics.missingWebsites,
                },
              ].map(item => (
                <article className="stat-card" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </article>
              ))}
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">PROSPECT INTELLIGENCE</p>
                  <h3>Lead Scoring Distribution</h3>
                </div>
                <span className="workspace-tag">LIVE ANALYSIS</span>
              </div>

              {[
                { name: 'Excellent', count: enrichmentMetrics.excellent },
                { name: 'Strong', count: enrichmentMetrics.strong },
                { name: 'Developing', count: enrichmentMetrics.developing },
                { name: 'Needs Data', count: enrichmentMetrics.needsData },
              ].map(item => (
                <div key={item.name} style={{ margin: '20px 0' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                      color: '#d7e6f5',
                      fontSize: 13,
                    }}
                  >
                    <span>{item.name}</span>
                    <strong style={{ color: '#39c8ff' }}>{item.count}</strong>
                  </div>
                  <div className="quality-track">
                    <div
                      className="quality-fill"
                      style={{
                        width: `${
                          leads.length
                            ? (item.count / leads.length) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">RECORD ANALYSIS</p>
                  <h3>Prospect Enrichment Queue</h3>
                </div>
                <span className="workspace-tag">
                  {leads.length} RECORDS ANALYZED
                </span>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>BUSINESS</th>
                      <th>EMAIL CHECK</th>
                      <th>PHONE CHECK</th>
                      <th>WEBSITE</th>
                      <th>SCORE &amp; GRADE</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scoredLeads.map(lead => {
                      const score = getLeadScore(lead)

                      return (
                        <tr key={lead.id}>
                          <td>
                            <strong>{lead.business}</strong>
                            <small>{lead.category || 'No category'}</small>
                          </td>
                          <td>
                            {!lead.email
                              ? 'Missing'
                              : validateEmail(lead.email)
                                ? 'Valid format'
                                : 'Check format'}
                          </td>
                          <td>
                            {!lead.phone
                              ? 'Missing'
                              : validatePhone(lead.phone)
                                ? 'Valid format'
                                : 'Check format'}
                          </td>
                          <td>
                            {normalizeWebsite(lead.website) ||
                              'Missing / Invalid'}
                          </td>
                          <td>
                            <strong>{score}/100</strong>{' '}
                            <span className="duplicate-tag">
                              {getLeadGrade(
                                score,
                                settings.excellentThreshold,
                                settings.strongThreshold,
                              )}
                            </span>
                          </td>
                          <td className="actions">
                            <button onClick={() => setDossierLeadId(lead.id)}>
                              Generate Dossier
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {!leads.length && (
                  <div className="empty-state">
                    <h3>No prospects to analyze yet.</h3>
                    <p>Import records through Lead Intelligence.</p>
                  </div>
                )}
              </div>

              <p className="quality-description">
                Scores measure record completeness, not verified buying
                intent. Email and phone checks validate format only.
                Website normalization does not verify that a website is active.
              </p>
            </section>
          </>
        )}

        {/* SETTINGS */}

        {activeSection === 'Settings' && (
          <>
            <section className="welcome compact-welcome">
              <p>SYSTEM CONFIGURATION / DATA GOVERNANCE</p>
              <h2>Platform Settings</h2>
              <p>
                Configure workspace identity, CSV export schemas, AI scoring thresholds, and cloud backups.
              </p>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span>LEADS STORED</span>
                <strong>{leads.length.toLocaleString()}</strong>
              </article>
              <article className="stat-card">
                <span>DOMAINS TRACKED</span>
                <strong>{domains.length.toLocaleString()}</strong>
              </article>
              <article className="stat-card">
                <span>REPUTATION LOGS</span>
                <strong>{reputations.length.toLocaleString()}</strong>
              </article>
              <article className="stat-card">
                <span>CAMPAIGNS</span>
                <strong>{campaigns.length.toLocaleString()}</strong>
              </article>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">WORKSPACE &amp; DATA PREFERENCES</p>
                  <h3>General &amp; Export Configuration</h3>
                </div>
                <span className="workspace-tag">AUTO-SAVED</span>
              </div>

              <div className="form-row">
                <label>
                  Operator Name
                  <input
                    value={settings.operatorName}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        operatorName: event.target.value,
                      })
                    }
                    placeholder="Your name"
                  />
                </label>

                <label>
                  Organization / Workspace Title
                  <input
                    value={settings.organizationName}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        organizationName: event.target.value,
                      })
                    }
                    placeholder="Company or team name"
                  />
                </label>
              </div>

              <div className="form-row" style={{ marginTop: 16 }}>
                <label>
                  Default CSV Export Format
                  <select
                    value={settings.exportFormat}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        exportFormat: event.target.value as ExportFormatMode,
                      })
                    }
                  >
                    <option value="boss-8-column">
                      8-Column Standard (COMPANY NAME, ADDRESS, CITY, STATE, ZIPCODE, PHONE NUMBER, WEBSITE, INDUSTRY)
                    </option>
                    <option value="full-crm">
                      Full PULSE CRM Export (Includes Contact, Email, Status, Notes &amp; Timestamp)
                    </option>
                  </select>
                </label>

                <label>
                  Default Status for Imported Leads
                  <select
                    value={settings.defaultImportStatus}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        defaultImportStatus: event.target.value as LeadStatus,
                      })
                    }
                  >
                    {validStatuses.map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-row" style={{ marginTop: 16 }}>
                <label>
                  AI Strategist &ldquo;Excellent&rdquo; Score Threshold (0–100)
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={settings.excellentThreshold}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        excellentThreshold: Math.min(
                          100,
                          Math.max(50, Number(event.target.value) || 85),
                        ),
                      })
                    }
                  />
                </label>

                <label>
                  AI Strategist &ldquo;Strong&rdquo; Score Threshold (0–100)
                  <input
                    type="number"
                    min={20}
                    max={95}
                    value={settings.strongThreshold}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        strongThreshold: Math.min(
                          settings.excellentThreshold - 5,
                          Math.max(20, Number(event.target.value) || 65),
                        ),
                      })
                    }
                  />
                </label>
              </div>

              <div className="form-row" style={{ marginTop: 16 }}>
                <label>
                  Bulk Import Summary Popup
                  <select
                    value={settings.showImportAlerts ? 'enabled' : 'disabled'}
                    onChange={event =>
                      setSettings({
                        ...settings,
                        showImportAlerts: event.target.value === 'enabled',
                      })
                    }
                  >
                    <option value="enabled">
                      Show alert summary after import
                    </option>
                    <option value="disabled">Silent (show banner only)</option>
                  </select>
                </label>

                <label>
                  Reset Preferences
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setSettings(defaultSettings)}
                  >
                    Restore Default Settings
                  </button>
                </label>
              </div>
            </section>

            <section className="lead-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">DISASTER RECOVERY &amp; CLOUD SYNC</p>
                  <h3>Workspace Backup, Cloud Sync &amp; Restore</h3>
                </div>
                <span className="workspace-tag">
                  {isCloudEnabled ? 'SUPABASE CONNECTED' : 'LOCAL STORAGE ENGINE'}
                </span>
              </div>

              <p className="quality-description">
                Push local records into Supabase, pull latest cloud changes, or download/restore a full JSON snapshot.
              </p>

              <div className="toolbar" style={{ marginTop: 16 }}>
                {isCloudEnabled && (
                  <>
                    <button
                      className="primary-btn"
                      onClick={pushLocalToCloud}
                      disabled={cloudSyncing}
                    >
                      {cloudSyncing ? 'Syncing...' : 'Push Local to Cloud'}
                    </button>
                    <button
                      className="secondary-btn"
                      onClick={refreshFromCloud}
                      disabled={cloudSyncing}
                    >
                      Pull Latest from Cloud
                    </button>
                  </>
                )}

                <button
                  className="secondary-btn"
                  onClick={exportWorkspaceBackup}
                >
                  Download Full JSON Backup
                </button>

                <label className="secondary-btn import-label">
                  Restore JSON Backup
                  <input
                    type="file"
                    accept=".json"
                    onChange={importWorkspaceBackup}
                    hidden
                  />
                </label>

                <button
                  className="secondary-btn"
                  onClick={() => exportCSV('boss-8-column')}
                >
                  Export 8-Column CSV
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => exportCSV('full-crm')}
                >
                  Export Full CRM CSV
                </button>

                <button
                  className="delete-btn"
                  onClick={resetAllWorkspaceData}
                >
                  Clear All Workspace Data
                </button>
              </div>
            </section>
          </>
        )}

        <footer>
          PULSE BUSINESS INTELLIGENCE
          <span> • </span>
          THE INTELLIGENCE BEHIND THE INFORMATION
        </footer>
      </main>

      {/* AI PROSPECT DOSSIER MODAL */}

      {activeDossier && (
        <div
          className="modal-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setDossierLeadId(null)
            }
          }}
        >
          <div className="lead-form">
            <div className="form-heading">
              <div>
                <p className="eyebrow">AI PROSPECT BRIEF</p>
                <h2>{activeDossier.lead.business}</h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setDossierLeadId(null)}
              >
                ×
              </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: 16 }}>
              <article className="stat-card">
                <span>READINESS SCORE</span>
                <strong>{activeDossier.data.score}/100</strong>
              </article>
              <article className="stat-card">
                <span>LINKED DOMAINS</span>
                <strong>{activeDossier.data.domainCount}</strong>
              </article>
              <article className="stat-card">
                <span>REPUTATION LOGS</span>
                <strong>{activeDossier.data.reputationCount}</strong>
              </article>
              <article className="stat-card">
                <span>STATUS</span>
                <strong>{activeDossier.lead.status}</strong>
              </article>
            </div>

            <label>
              Account Profile
              <input
                disabled
                value={`${activeDossier.data.industryText} • ${activeDossier.data.locationText}`}
              />
            </label>

            <label>
              Recommended Outreach Channel
              <input
                disabled
                value={activeDossier.data.channelRecommendation}
              />
            </label>

            <label>
              Strategic Opportunities &amp; Gaps
              <textarea
                readOnly
                rows={3}
                value={activeDossier.data.gaps.map(g => `• ${g}`).join('\n')}
              />
            </label>

            <label>
              Tailored Outreach Pitch
              <textarea
                readOnly
                rows={4}
                value={activeDossier.data.pitch}
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  navigator.clipboard?.writeText(activeDossier.data.pitch)
                  alert('Outreach pitch copied to clipboard.')
                }}
              >
                Copy Pitch
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  const target = activeDossier.lead
                  setDossierLeadId(null)
                  editLead(target)
                }}
              >
                Edit Lead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT LEAD MODAL */}

      {showForm && (
        <div
          className="modal-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setShowForm(false)
            }
          }}
        >
          <form className="lead-form" onSubmit={saveLead}>
            <div className="form-heading">
              <div>
                <p className="eyebrow">LEAD MANAGEMENT</p>
                <h2>{editingId ? 'Edit Business Lead' : 'Add New Lead'}</h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <label>
              Company / Business Name *
              <input
                required
                value={form.business}
                onChange={event =>
                  setForm({ ...form, business: event.target.value })
                }
                placeholder="Company name"
              />
            </label>

            <div className="form-row">
              <label>
                Contact Person
                <input
                  value={form.contact}
                  onChange={event =>
                    setForm({ ...form, contact: event.target.value })
                  }
                  placeholder="Contact name"
                />
              </label>
              <label>
                Phone Number
                <input
                  value={form.phone}
                  onChange={event =>
                    setForm({ ...form, phone: event.target.value })
                  }
                  placeholder="Phone number"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={event =>
                    setForm({ ...form, email: event.target.value })
                  }
                  placeholder="Email address"
                />
              </label>
              <label>
                Website
                <input
                  value={form.website}
                  onChange={event =>
                    setForm({ ...form, website: event.target.value })
                  }
                  placeholder="Website URL"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Street Address
                <input
                  value={form.address}
                  onChange={event =>
                    setForm({ ...form, address: event.target.value })
                  }
                  placeholder="Street address"
                />
              </label>
              <label>
                City
                <input
                  value={form.city}
                  onChange={event =>
                    setForm({ ...form, city: event.target.value })
                  }
                  placeholder="City"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                State
                <input
                  value={form.state}
                  onChange={event =>
                    setForm({ ...form, state: event.target.value })
                  }
                  placeholder="State"
                />
              </label>
              <label>
                ZIP Code
                <input
                  value={form.zip}
                  onChange={event =>
                    setForm({ ...form, zip: event.target.value })
                  }
                  placeholder="ZIP code"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Industry / Category
                <input
                  value={form.category}
                  onChange={event =>
                    setForm({ ...form, category: event.target.value })
                  }
                  placeholder="Industry or category"
                />
              </label>
              <label>
                Lead Status
                <select
                  value={form.status}
                  onChange={event =>
                    setForm({
                      ...form,
                      status: event.target.value as LeadStatus,
                    })
                  }
                >
                  {validStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Notes
              <textarea
                value={form.notes}
                onChange={event =>
                  setForm({ ...form, notes: event.target.value })
                }
                placeholder="Additional business information..."
                rows={3}
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {editingId ? 'Save Changes' : 'Create Lead'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT DOMAIN MODAL */}

      {showDomainForm && (
        <div
          className="modal-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setShowDomainForm(false)
            }
          }}
        >
          <form className="lead-form" onSubmit={saveDomain}>
            <div className="form-heading">
              <div>
                <p className="eyebrow">DOMAIN &amp; SEO PORTFOLIO</p>
                <h2>{editingDomainId ? 'Edit Domain Record' : 'Add Domain'}</h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowDomainForm(false)}
              >
                ×
              </button>
            </div>

            <label>
              Domain Name *
              <input
                required
                value={domainForm.domain}
                onChange={event =>
                  setDomainForm({ ...domainForm, domain: event.target.value })
                }
                placeholder="example.com"
              />
            </label>

            <div className="form-row">
              <label>
                Portfolio Role
                <select
                  value={domainForm.role}
                  onChange={event =>
                    setDomainForm({
                      ...domainForm,
                      role: event.target.value as DomainRole,
                    })
                  }
                >
                  {domainRoles.map(role => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                DNS / Hosting Provider
                <input
                  value={domainForm.provider}
                  onChange={event =>
                    setDomainForm({
                      ...domainForm,
                      provider: event.target.value,
                    })
                  }
                  placeholder="Cloudflare, GoDaddy, GitHub Pages..."
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Search Console Indexing
                <select
                  value={domainForm.indexingStatus}
                  onChange={event =>
                    setDomainForm({
                      ...domainForm,
                      indexingStatus: event.target.value as IndexingStatus,
                    })
                  }
                >
                  {indexingStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Published Articles
                <input
                  type="number"
                  min={0}
                  value={domainForm.articlesPublished}
                  onChange={event =>
                    setDomainForm({
                      ...domainForm,
                      articlesPublished: Number(event.target.value),
                    })
                  }
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                SSL / HTTPS Status
                <select
                  value={domainForm.sslActive ? 'active' : 'inactive'}
                  onChange={event =>
                    setDomainForm({
                      ...domainForm,
                      sslActive: event.target.value === 'active',
                    })
                  }
                >
                  <option value="active">Active (HTTPS)</option>
                  <option value="inactive">Inactive / Needs SSL</option>
                </select>
              </label>

              <label>
                Linked Business Lead
                <select
                  value={domainForm.linkedLeadId}
                  onChange={event =>
                    setDomainForm({
                      ...domainForm,
                      linkedLeadId: event.target.value,
                    })
                  }
                >
                  <option value="">None</option>
                  {leads.map(lead => (
                    <option key={lead.id} value={lead.id}>
                      {lead.business}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Target Keywords
              <input
                value={domainForm.targetKeywords}
                onChange={event =>
                  setDomainForm({
                    ...domainForm,
                    targetKeywords: event.target.value,
                  })
                }
                placeholder="e.g. business directory, reputation management..."
              />
            </label>

            <label>
              Notes
              <textarea
                value={domainForm.notes}
                onChange={event =>
                  setDomainForm({ ...domainForm, notes: event.target.value })
                }
                placeholder="DNS records, sitemap status, or SEO notes..."
                rows={3}
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowDomainForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {editingDomainId ? 'Save Changes' : 'Add Domain'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT REPUTATION MODAL */}

      {showReputationForm && (
        <div
          className="modal-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setShowReputationForm(false)
            }
          }}
        >
          <form className="lead-form" onSubmit={saveReputation}>
            <div className="form-heading">
              <div>
                <p className="eyebrow">REPUTATION &amp; CLAIMS</p>
                <h2>
                  {editingReputationId
                    ? 'Edit Reputation Record'
                    : 'Log Review or Claim'}
                </h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowReputationForm(false)}
              >
                ×
              </button>
            </div>

            <div className="form-row">
              <label>
                Link to Existing Lead (Optional)
                <select
                  value={reputationForm.linkedLeadId}
                  onChange={event => {
                    const selectedId = event.target.value
                    const matched = leads.find(l => l.id === selectedId)
                    setReputationForm({
                      ...reputationForm,
                      linkedLeadId: selectedId,
                      businessName: matched
                        ? matched.business
                        : reputationForm.businessName,
                    })
                  }}
                >
                  <option value="">Select a lead or type below...</option>
                  {leads.map(lead => (
                    <option key={lead.id} value={lead.id}>
                      {lead.business}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Business Name *
                <input
                  required
                  value={reputationForm.businessName}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      businessName: event.target.value,
                    })
                  }
                  placeholder="Business name"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Platform
                <select
                  value={reputationForm.platform}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      platform: event.target.value as ReputationPlatform,
                    })
                  }
                >
                  {reputationPlatforms.map(platform => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Reviewer / Claimant
                <input
                  value={reputationForm.reviewer}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      reviewer: event.target.value,
                    })
                  }
                  placeholder="Reviewer or claimant name"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Rating (1–5 Stars)
                <select
                  value={reputationForm.rating}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      rating: Number(event.target.value),
                    })
                  }
                >
                  {[5, 4, 3, 2, 1].map(star => (
                    <option key={star} value={star}>
                      {star} Star{star === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Sentiment
                <select
                  value={reputationForm.sentiment}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      sentiment: event.target.value as ReputationSentiment,
                    })
                  }
                >
                  {reputationSentiments.map(sentiment => (
                    <option key={sentiment} value={sentiment}>
                      {sentiment}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-row">
              <label>
                Response Status
                <select
                  value={reputationForm.status}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      status: event.target.value as ReputationStatus,
                    })
                  }
                >
                  {reputationStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Source / Review URL
                <input
                  value={reputationForm.sourceUrl}
                  onChange={event =>
                    setReputationForm({
                      ...reputationForm,
                      sourceUrl: event.target.value,
                    })
                  }
                  placeholder="https://..."
                />
              </label>
            </div>

            <label>
              Review or Claim Summary
              <textarea
                value={reputationForm.claimSummary}
                onChange={event =>
                  setReputationForm({
                    ...reputationForm,
                    claimSummary: event.target.value,
                  })
                }
                placeholder="Summarize the review, claim, or customer feedback..."
                rows={2}
              />
            </label>

            <label>
              Response Draft
              <textarea
                value={reputationForm.responseDraft}
                onChange={event =>
                  setReputationForm({
                    ...reputationForm,
                    responseDraft: event.target.value,
                  })
                }
                placeholder="Write or auto-generate a professional reply..."
                rows={3}
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  setReputationForm({
                    ...reputationForm,
                    responseDraft: buildReputationDraft({
                      businessName: reputationForm.businessName,
                      reviewer: reputationForm.reviewer,
                      sentiment: reputationForm.sentiment,
                      platform: reputationForm.platform,
                    }),
                  })
                }
              >
                Auto-Draft Reply
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowReputationForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {editingReputationId ? 'Save Changes' : 'Save Record'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT CAMPAIGN MODAL */}

      {showCampaignForm && (
        <div
          className="modal-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setShowCampaignForm(false)
            }
          }}
        >
          <form className="lead-form" onSubmit={saveCampaign}>
            <div className="form-heading">
              <div>
                <p className="eyebrow">CAMPAIGN BUILDER</p>
                <h2>
                  {editingCampaignId ? 'Edit Campaign' : 'Create Campaign'}
                </h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowCampaignForm(false)}
              >
                ×
              </button>
            </div>

            <label>
              Campaign Name *
              <input
                required
                value={campaignForm.name}
                onChange={event =>
                  setCampaignForm({ ...campaignForm, name: event.target.value })
                }
                placeholder="e.g. Q4 Las Vegas Flooring Outreach"
              />
            </label>

            <div className="form-row">
              <label>
                Channel
                <select
                  value={campaignForm.channel}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      channel: event.target.value as CampaignChannel,
                    })
                  }
                >
                  {campaignChannels.map(channel => (
                    <option key={channel} value={channel}>
                      {channel}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Campaign Status
                <select
                  value={campaignForm.status}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      status: event.target.value as CampaignStatus,
                    })
                  }
                >
                  {campaignStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-row">
              <label>
                Target Lead Status
                <select
                  value={campaignForm.targetLeadStatus}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      targetLeadStatus: event.target.value,
                    })
                  }
                >
                  <option value="All">All Statuses</option>
                  {validStatuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Target Industry (Optional)
                <input
                  value={campaignForm.targetIndustry}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      targetIndustry: event.target.value,
                    })
                  }
                  placeholder="Leave blank for all industries"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Target State / Location (Optional)
                <input
                  value={campaignForm.targetState}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      targetState: event.target.value,
                    })
                  }
                  placeholder="e.g. NV, TX, CA"
                />
              </label>

              <label>
                Matching Audience Size
                <input
                  disabled
                  value={`${formMatchedAudience.length} matching lead(s)`}
                />
              </label>
            </div>

            <label>
              Subject Line / Hook
              <input
                value={campaignForm.subjectLine}
                onChange={event =>
                  setCampaignForm({
                    ...campaignForm,
                    subjectLine: event.target.value,
                  })
                }
                placeholder="Subject line..."
              />
            </label>

            <label>
              Outreach Template (Tags: {'{{company}}'}, {'{{contact}}'}, {'{{city}}'}, {'{{state}}'}, {'{{industry}}'}, {'{{website}}'})
              <textarea
                value={campaignForm.messageTemplate}
                onChange={event =>
                  setCampaignForm({
                    ...campaignForm,
                    messageTemplate: event.target.value,
                  })
                }
                rows={4}
              />
            </label>

            <div className="form-row">
              <label>
                Sent Count
                <input
                  type="number"
                  min={0}
                  value={campaignForm.sentCount}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      sentCount: Number(event.target.value),
                    })
                  }
                />
              </label>

              <label>
                Responses Received
                <input
                  type="number"
                  min={0}
                  value={campaignForm.responsesCount}
                  onChange={event =>
                    setCampaignForm({
                      ...campaignForm,
                      responsesCount: Number(event.target.value),
                    })
                  }
                />
              </label>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowCampaignForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {editingCampaignId ? 'Save Campaign' : 'Create Campaign'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App