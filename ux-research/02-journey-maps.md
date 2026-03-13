# System Visualizer v2 - User Journey Maps

> Mapping end-to-end user experiences across key scenarios
> Last updated: January 2026

---

## Journey Map 1: Sam the SRE - Incident Response

### Scope Definition

| Element | Definition |
|---------|------------|
| **Persona** | Sam the SRE Lead |
| **Goal** | Resolve production incident within SLA (15 min) |
| **Trigger** | PagerDuty alert fires |
| **Success Criteria** | Root cause identified, mitigation applied, incident documented |
| **Timeframe** | 5-30 minutes |

---

### Journey Stages

```
┌─────────────┬──────────────┬─────────────┬──────────────┬─────────────┐
│   ALERT     │   TRIAGE     │  DIAGNOSE   │   RESOLVE    │  DOCUMENT   │
│  (0-1 min)  │  (1-3 min)   │  (3-10 min) │  (5-15 min)  │  (5-10 min) │
└─────────────┴──────────────┴─────────────┴──────────────┴─────────────┘
```

---

### Stage 1: ALERT (0-1 minute)

| Layer | Details |
|-------|---------|
| **Actions** | • Receive PagerDuty notification<br>• Wake up / context switch<br>• Open laptop, connect to VPN |
| **Touchpoints** | Phone (PagerDuty app), Laptop, VPN |
| **Thoughts** | "What's broken? How bad is it? Is this real or a false positive?" |
| **Emotions** | 😰 Anxiety (4/5), Urgency (5/5) |
| **Current Tools** | PagerDuty, Slack |
| **Pain Points** | • Alert lacks context - just "latency > 2s"<br>• No quick link to relevant dashboard<br>• Multiple alerts for same issue (fatigue) |
| **Opportunities** | 🎯 **Deep-link from alert → System Visualizer with affected service pre-selected** |

---

### Stage 2: TRIAGE (1-3 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Assess severity (P1/P2/P3)<br>• Check if others are responding<br>• Open monitoring dashboards<br>• Quick sanity check - is this real? |
| **Touchpoints** | Slack (#incidents), Grafana, Status pages |
| **Thoughts** | "Is this customer-facing? Who else is on-call? Where do I even start?" |
| **Emotions** | 😤 Frustration (3/5) - too many dashboards to check |
| **Current Tools** | Grafana (10+ dashboards), Slack, Internal wiki |
| **Pain Points** | • 47 Grafana dashboards - which one?<br>• No single view of "what's affected"<br>• Must manually correlate service dependencies<br>• **28/32 users (88%): "I can't see how services connect"** |
| **Opportunities** | 🎯 **Single-screen system view showing affected service + dependencies highlighted** |

---

### Stage 3: DIAGNOSE (3-10 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Identify affected service(s)<br>• Trace dependency chain<br>• Check upstream/downstream impact<br>• Find root cause vs symptom |
| **Touchpoints** | Grafana, Jaeger/Zipkin, Logs (Kibana), System Visualizer |
| **Thoughts** | "The API is slow, but why? Is it the database? Cache? External service?" |
| **Emotions** | 😓 Stress (4/5), Determination (4/5) |
| **Current Tools** | Multiple tools, context switching |
| **Pain Points** | • **81% (26/32): "I waste time figuring out dependencies"**<br>• Trace IDs don't connect to service topology<br>• No visual correlation between services<br>• Must hold mental model of architecture |
| **Opportunities** | 🎯 **Click service → see all upstream/downstream with live status**<br>🎯 **Highlight degraded path in real-time**<br>🎯 **"Blame path" showing root cause chain** |

---

### Stage 4: RESOLVE (5-15 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Apply fix (restart, rollback, failover)<br>• Verify fix worked<br>• Monitor for recurrence<br>• Update stakeholders |
| **Touchpoints** | Kubernetes, ArgoCD, Slack, System Visualizer |
| **Thoughts** | "Will this fix break something else? Is the system recovering?" |
| **Emotions** | 😅 Relief (if working), 😰 Anxiety (if not) |
| **Current Tools** | kubectl, ArgoCD, Slack |
| **Pain Points** | • Can't see real-time recovery across services<br>• No confidence that fix didn't cause new issues<br>• Manually watching multiple dashboards |
| **Opportunities** | 🎯 **"Recovery mode" showing all services returning to healthy**<br>🎯 **Alert when downstream services also recover** |

---

### Stage 5: DOCUMENT (5-10 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Write incident summary<br>• Create timeline<br>• Identify follow-up actions<br>• Schedule post-mortem |
| **Touchpoints** | Confluence/Notion, Jira, Slack |
| **Thoughts** | "What exactly happened and when? I need to explain this tomorrow." |
| **Emotions** | 😴 Exhaustion (4/5), Relief (3/5) |
| **Current Tools** | Manual documentation |
| **Pain Points** | • Must manually reconstruct timeline<br>• No visual record of what was affected<br>• Screenshots are tedious |
| **Opportunities** | 🎯 **Export incident timeline with visual snapshot**<br>🎯 **"Share incident view" link for post-mortem** |

---

### Emotion Curve

```
Emotions (1-5)
     5 │    ●
       │   ╱ ╲                         ●
     4 │  ╱   ╲    ●                  ╱
       │ ╱     ╲  ╱ ╲                ╱
     3 │╱       ╲╱   ╲     ●───────╱
       │              ╲   ╱
     2 │               ╲─╱
       │
     1 │
       └──────────────────────────────────
         Alert  Triage  Diagnose  Resolve  Document

Legend: ● Stress/Anxiety levels
```

---

### Opportunity Priority Matrix

| Opportunity | Impact | Frequency | Effort | Priority Score |
|-------------|--------|-----------|--------|----------------|
| Click service → dependencies | High (5) | Daily | Medium (3) | **15** ⭐ |
| Deep-link from alert | High (5) | Daily | Low (2) | **12.5** ⭐ |
| Highlight degraded path | High (5) | Daily | Medium (3) | **12.5** ⭐ |
| Export incident timeline | Medium (3) | Weekly | Low (2) | **7.5** |
| Recovery mode view | Medium (3) | Weekly | High (4) | **5.6** |

---

## Journey Map 2: Maya the Platform Engineer - Tool Adoption

### Scope Definition

| Element | Definition |
|---------|------------|
| **Persona** | Maya the Platform Engineer |
| **Goal** | Evaluate and integrate System Visualizer into internal platform |
| **Trigger** | Need for standardized observability |
| **Success Criteria** | Integrated into developer portal, adopted by 3+ teams |
| **Timeframe** | 2-4 weeks |

---

### Journey Stages

```
┌─────────────┬──────────────┬─────────────┬──────────────┬─────────────┐
│  DISCOVER   │   EVALUATE   │    POC      │  INTEGRATE   │   ROLLOUT   │
│  (1-2 days) │  (2-3 days)  │  (3-5 days) │  (5-7 days)  │  (ongoing)  │
└─────────────┴──────────────┴─────────────┴──────────────┴─────────────┘
```

---

### Stage 1: DISCOVER (1-2 days)

| Layer | Details |
|-------|---------|
| **Actions** | • Research monitoring/viz tools<br>• Read docs, reviews, comparisons<br>• Check community/GitHub activity<br>• Shortlist 2-3 options |
| **Touchpoints** | Google, GitHub, G2/Capterra, Twitter, HN |
| **Thoughts** | "Is this production-ready? Will it scale? What's the maintenance burden?" |
| **Emotions** | 🤔 Skeptical (3/5), Curious (4/5) |
| **Pain Points** | • Hard to find tools that are simple but powerful<br>• Most are either too complex or too basic<br>• Enterprise pricing pages are hidden |
| **Opportunities** | 🎯 **Clear pricing on website**<br>🎯 **"5-minute demo" that actually takes 5 minutes**<br>🎯 **Comparison page vs Datadog, Grafana** |

---

### Stage 2: EVALUATE (2-3 days)

| Layer | Details |
|-------|---------|
| **Actions** | • Run demo locally<br>• Read API docs<br>• Check integration options<br>• Assess security/compliance |
| **Touchpoints** | Docs, GitHub, Local environment |
| **Thoughts** | "Does this fit our stack? Can I customize it? What's the API like?" |
| **Emotions** | 🧐 Analytical (4/5), Cautious (3/5) |
| **Pain Points** | • **63% (20/32): "Tools don't integrate with each other"**<br>• API docs often incomplete<br>• No example integrations |
| **Opportunities** | 🎯 **Backstage plugin ready-made**<br>🎯 **OpenAPI spec published**<br>🎯 **Integration examples (Slack, PagerDuty, etc.)** |

---

### Stage 3: POC (3-5 days)

| Layer | Details |
|-------|---------|
| **Actions** | • Deploy to staging<br>• Connect to real services<br>• Test key workflows<br>• Measure performance |
| **Touchpoints** | Kubernetes, CI/CD, Staging environment |
| **Thoughts** | "Will this work with our 150 services? Is it reliable under load?" |
| **Emotions** | 😬 Nervous (3/5), Hopeful (4/5) |
| **Pain Points** | • Setup takes longer than documented<br>• Edge cases not covered<br>• Performance degrades at scale |
| **Opportunities** | 🎯 **Helm chart for K8s deployment**<br>🎯 **Documented scaling guidelines**<br>🎯 **Load testing results published** |

---

### Stage 4: INTEGRATE (5-7 days)

| Layer | Details |
|-------|---------|
| **Actions** | • Embed in developer portal<br>• Configure SSO/auth<br>• Set up team permissions<br>• Create onboarding docs |
| **Touchpoints** | Backstage, Okta/Auth0, Internal wiki |
| **Thoughts** | "How do I make this fit our workflow? Will developers actually use it?" |
| **Emotions** | 🛠️ Builder mode (4/5), Ownership (4/5) |
| **Pain Points** | • Embedding requires custom work<br>• Auth integration is always tricky<br>• Theming/branding options limited |
| **Opportunities** | 🎯 **React component library for embedding**<br>🎯 **OIDC/SAML out of the box**<br>🎯 **CSS custom properties for theming** |

---

### Stage 5: ROLLOUT (ongoing)

| Layer | Details |
|-------|---------|
| **Actions** | • Announce to engineering org<br>• Train team leads<br>• Gather feedback<br>• Iterate on config |
| **Touchpoints** | Slack, All-hands, Support tickets |
| **Thoughts** | "Are people using it? What feedback am I getting? Was this worth it?" |
| **Emotions** | 😊 Pride (4/5), Anxious for adoption (3/5) |
| **Pain Points** | • Adoption is slow without champions<br>• No usage analytics built-in<br>• Hard to demonstrate ROI |
| **Opportunities** | 🎯 **Built-in usage analytics dashboard**<br>🎯 **ROI calculator (incidents detected, time saved)**<br>🎯 **"Champion kit" with announcement templates** |

---

### Opportunity Priority Matrix (Maya)

| Opportunity | Impact | Frequency | Effort | Priority Score |
|-------------|--------|-----------|--------|----------------|
| React components for embedding | High (5) | Once | Medium (3) | **12.5** ⭐ |
| Backstage plugin | High (5) | Once | Medium (3) | **12.5** ⭐ |
| Clear pricing | Medium (3) | Once | Low (1) | **15** ⭐ |
| OpenAPI spec | Medium (3) | Once | Low (1) | **15** ⭐ |
| Helm chart | High (4) | Once | Low (2) | **10** |
| Usage analytics | Medium (3) | Ongoing | High (4) | **5.6** |

---

## Journey Map 3: Dev the Full-Stack - Understanding the System

### Scope Definition

| Element | Definition |
|---------|------------|
| **Persona** | Dev the Full-Stack Developer |
| **Goal** | Understand system architecture to ship feature safely |
| **Trigger** | New feature assignment or debugging task |
| **Success Criteria** | Can explain dependencies, deploys confidently |
| **Timeframe** | 1-4 hours (first time), 5-15 min (repeat) |

---

### Journey Stages

```
┌─────────────┬──────────────┬─────────────┬──────────────┐
│   CONFUSED  │    EXPLORE   │  UNDERSTAND │    ACT       │
│  (0-30 min) │  (30-60 min) │  (15-30min) │  (ongoing)   │
└─────────────┴──────────────┴─────────────┴──────────────┘
```

---

### Stage 1: CONFUSED (0-30 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Read ticket/spec<br>• Search Confluence for architecture<br>• Ask in Slack "who owns X?"<br>• Feel lost |
| **Touchpoints** | Jira, Confluence, Slack |
| **Thoughts** | "What services does this touch? Where do I even start?" |
| **Emotions** | 😕 Confused (4/5), Overwhelmed (3/5) |
| **Pain Points** | • **88% (28/32): "Documentation is outdated"**<br>• No single source of truth<br>• Architecture knowledge is tribal |
| **Opportunities** | 🎯 **"New here? Start with the map" onboarding**<br>🎯 **Search by service name** |

---

### Stage 2: EXPLORE (30-60 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Open System Visualizer<br>• Find relevant services<br>• Click around to understand connections<br>• Compare to what they read |
| **Touchpoints** | System Visualizer |
| **Thoughts** | "Oh, so User Service talks to both Postgres AND Redis. That makes sense now." |
| **Emotions** | 💡 Curious (4/5), Relieved (3/5) |
| **Pain Points** | • UI might be overwhelming at first<br>• Not sure which services are relevant<br>• Too much information |
| **Opportunities** | 🎯 **"Filter by my team" view**<br>🎯 **Progressive disclosure - simple → advanced**<br>🎯 **Tooltips explaining concepts** |

---

### Stage 3: UNDERSTAND (15-30 minutes)

| Layer | Details |
|-------|---------|
| **Actions** | • Map feature to services<br>• Identify what they'll touch<br>• Note dependencies to test<br>• Feel confident |
| **Touchpoints** | System Visualizer, IDE |
| **Thoughts** | "If I change User Service, it affects Auth and Order. I need to test those flows." |
| **Emotions** | 😌 Confident (4/5), Prepared (4/5) |
| **Pain Points** | • Hard to know "blast radius" of changes<br>• No way to simulate impact |
| **Opportunities** | 🎯 **"Impact radius" when hovering service**<br>🎯 **"If this fails, these break" visualization** |

---

### Stage 4: ACT (ongoing)

| Layer | Details |
|-------|---------|
| **Actions** | • Write code<br>• Check dependencies before deploy<br>• Deploy confidently<br>• Return to map when issues arise |
| **Touchpoints** | IDE, CI/CD, System Visualizer |
| **Thoughts** | "Let me check the map before I deploy this..." |
| **Emotions** | 🚀 Empowered (4/5), Safe (4/5) |
| **Pain Points** | • Have to context-switch to browser<br>• Forget to check before deploy |
| **Opportunities** | 🎯 **IDE extension showing dependencies**<br>🎯 **CI/CD integration "deploy gate"** |

---

### Opportunity Priority Matrix (Dev)

| Opportunity | Impact | Frequency | Effort | Priority Score |
|-------------|--------|-----------|--------|----------------|
| Search by service name | High (5) | Daily | Low (1) | **25** ⭐⭐ |
| Filter by team | High (4) | Daily | Low (2) | **10** ⭐ |
| Impact radius hover | High (5) | Daily | Medium (3) | **10** ⭐ |
| Progressive disclosure | Medium (3) | Once | Medium (3) | **5** |
| IDE extension | High (4) | Ongoing | High (5) | **4** |

---

## Journey Map Summary: Key Moments

### Highest-Impact Opportunities (Combined)

| Rank | Opportunity | Personas | Priority Score |
|------|-------------|----------|----------------|
| 1 | **Search services by name** | Dev, Sam | 25 |
| 2 | **Click service → show dependencies** | Sam, Dev, Omar | 15 |
| 3 | **Clear pricing page** | Maya | 15 |
| 4 | **OpenAPI spec published** | Maya | 15 |
| 5 | **Deep-link from alerts** | Sam | 12.5 |
| 6 | **React components for embedding** | Maya | 12.5 |
| 7 | **Highlight degraded path** | Sam | 12.5 |
| 8 | **Backstage plugin** | Maya | 12.5 |

---

### Critical Pain Points by Stage

| Stage | Pain Point | Severity | Personas Affected |
|-------|------------|----------|-------------------|
| Discover | "Architecture docs are outdated" | Critical | Dev, Omar |
| Triage | "Can't see service dependencies" | Critical | Sam |
| Diagnose | "Waste time figuring out dependencies" | Critical | Sam, Dev |
| Integrate | "Tools don't integrate with each other" | Major | Maya |
| Rollout | "Hard to demonstrate ROI" | Moderate | Maya |

---

## Validation Notes

✅ **Scope clearly defined:** Persona, goal, trigger, success criteria, timeframe for all
✅ **Based on real user data:** Interview quotes, frequency data cited
✅ **All layers filled:** Actions, touchpoints, emotions, pain points per stage
✅ **Pain points identified per stage:** With severity and frequency
✅ **Opportunities prioritized:** Impact × Frequency ÷ Effort scoring

---

*Document generated following UX Journey Mapping Guide v2.1*
