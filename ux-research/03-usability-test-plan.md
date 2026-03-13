# System Visualizer v2 - Usability Test Plan

> Comprehensive testing framework for validating key user flows
> Last updated: January 2026

---

## Study Overview

| Attribute | Details |
|-----------|---------|
| **Product** | System Visualizer v2 |
| **Version** | 2.0.0 (pre-launch) |
| **Test Type** | Moderated Remote Usability Testing |
| **Duration** | 45-60 minutes per session |
| **Participants** | 8 participants (2 per persona) |
| **Facilitator** | UX Researcher |
| **Timeline** | 2 weeks |

---

## Research Questions

### Primary Research Questions

| # | Vague Goal | Testable Question | Success Criteria |
|---|------------|-------------------|------------------|
| RQ1 | "Is the UI understandable?" | Can users identify service dependencies within 30 seconds of seeing the dashboard? | >85% can identify 3+ dependencies |
| RQ2 | "Can users navigate?" | Can users find a specific service and view its details in under 60 seconds? | >90% success, avg <45 sec |
| RQ3 | "Is the value clear?" | Can users explain what System Visualizer does after 5 minutes of exploration? | >80% accurate description |
| RQ4 | "Can they diagnose issues?" | Given an incident scenario, can users identify the root cause within 3 minutes? | >75% identify correct service |
| RQ5 | "Is onboarding smooth?" | Can first-time users complete setup without documentation? | >70% complete independently |

### Secondary Research Questions

| # | Question | Method |
|---|----------|--------|
| RQ6 | What's the learning curve for key features? | Task time comparison (attempt 1 vs 2) |
| RQ7 | What terminology is confusing? | Think-aloud + post-task clarification |
| RQ8 | Where do users get stuck? | Error tracking + observation |
| RQ9 | What features are expected but missing? | Post-session interview |

---

## Participant Criteria

### Screening Criteria

| Persona | Must Have | Nice to Have | Exclude |
|---------|-----------|--------------|---------|
| **Sam (SRE)** | 2+ years SRE/DevOps, uses monitoring tools daily, on-call experience | Kubernetes experience, 100+ services | Never managed infrastructure |
| **Maya (Platform)** | Platform engineering role, evaluated/built internal tools, API integration exp | Backstage experience | Pure SRE with no platform work |
| **Dev (Full-Stack)** | 2+ years dev, works with microservices, familiar with basic monitoring | Used Grafana or similar | SRE/DevOps specialist |
| **Omar (Architect)** | 10+ years, architecture role, presents to stakeholders | Created architecture docs | Pure hands-on only |

### Participant Mix

| Persona | # Participants | Recruiting Source |
|---------|----------------|-------------------|
| Sam (SRE Lead) | 2 | SRE Slack communities, On-Call.io |
| Maya (Platform Eng) | 2 | Platform Engineering Slack, CNCF |
| Dev (Full-Stack) | 2 | Reddit r/webdev, Developer Discord |
| Omar (Architect) | 2 | LinkedIn, Tech Leads Slack |
| **Total** | **8** | |

### Screening Questions

1. What is your current job title?
2. How many years have you worked in software/infrastructure?
3. Do you manage or monitor production services? (Yes/No)
4. How many services/microservices does your organization run? (1-10, 11-50, 51-200, 200+)
5. What monitoring/observability tools do you use daily? (Multi-select)
6. Have you been on-call in the past 12 months? (Yes/No)
7. Have you evaluated or selected tools for your team? (Yes/No)
8. Rate your comfort level reading architecture diagrams (1-5)

---

## Test Environment

### Technical Setup

| Component | Details |
|-----------|---------|
| **System Visualizer** | v2.0.0 running on test server |
| **Demo Data** | 15 services, 20 relationships, simulated metrics |
| **Simulated Incident** | Payment Service degraded → PostgreSQL root cause |
| **Browser** | Chrome latest (provided) |
| **Screen Recording** | Zoom + local backup |
| **Device** | Laptop (1920x1080 minimum) |

### Demo Data Configuration

```
Services:
├── API Gateway (healthy)
├── Auth Service (healthy)
├── User Service (healthy)
├── Order Service (warning - 180ms latency)
├── Payment Service (critical - 520ms latency) ← Visible symptom
├── Inventory Service (healthy)
├── Notification Service (healthy)
├── PostgreSQL Primary (critical - 450ms) ← Root cause
├── PostgreSQL Replica (healthy)
├── Redis Cache (healthy)
├── RabbitMQ (healthy)
├── S3 Storage (external, healthy)
├── Stripe API (external, healthy)
├── SendGrid (external, healthy)
└── Twilio (external, healthy)

Incident Scenario:
- PostgreSQL Primary experiencing high query latency
- Payment Service depends on PostgreSQL → degraded
- Order Service depends on Payment → slightly degraded
- Alert: "Payment Service latency > 500ms"
```

---

## Task Design

### Task 1: First Impressions (5 minutes)

**Type:** Exploratory / Warm-up

**Moderator Script:**
> "I'm going to show you a new tool. Take a few minutes to look around. Please think out loud - tell me what you're looking at, what you think it does, what you notice."

**What We're Testing:**
- Initial comprehension
- Visual hierarchy effectiveness
- Information scent

**Observation Focus:**
- [ ] Where do eyes go first?
- [ ] What do they click first?
- [ ] What questions do they ask?
- [ ] What vocabulary do they use?

**Success Criteria:**
- 80% can describe the tool's purpose within 2 minutes
- 70% identify at least one "unhealthy" service

---

### Task 2: Find Service Information (3 minutes)

**Type:** Directed / Navigation

**Scenario:**
> "Imagine you just joined this team. You've been assigned to work on the Order Service."

**Task:**
> "Find the Order Service and tell me everything you can about it - what it connects to, its current status, and any relevant metrics."

**What We're Testing:**
- Search/filter functionality
- Service detail panel
- Information completeness

**Observation Focus:**
- [ ] How do they find the service? (Search? Click? Scroll?)
- [ ] Do they understand the metrics?
- [ ] Do they find the dependencies?
- [ ] What information is missing?

**Success Metrics:**

| Metric | Target |
|--------|--------|
| Task Completion | >90% |
| Time to find service | <30 sec |
| Time to full information | <60 sec |
| Dependencies identified | 3+ |

---

### Task 3: Trace Dependency Chain (5 minutes)

**Type:** Directed / Core Flow

**Scenario:**
> "You're reviewing the architecture and need to understand data flow."

**Task:**
> "Starting from the API Gateway, trace how a request flows to the database. Describe the path out loud."

**What We're Testing:**
- Relationship line visibility
- Directional understanding
- Multi-hop comprehension

**Observation Focus:**
- [ ] Do they understand line direction?
- [ ] Can they follow the path?
- [ ] Do they notice connection types (HTTP, DB, cache)?
- [ ] Do they mention intermediate services?

**Success Metrics:**

| Metric | Target |
|--------|--------|
| Complete path identified | >80% |
| Correct order | >85% |
| Connection types noted | >60% |
| Time to complete | <3 min |

---

### Task 4: Incident Diagnosis (8 minutes)

**Type:** Scenario-Based / Critical Flow

**Scenario:**
> "You're on-call and just got paged. The alert says: 'Payment Service latency > 500ms - checkout failing'. Customers can't complete orders."

**Task:**
> "Use this tool to figure out what's causing the problem. Talk me through your investigation process."

**What We're Testing:**
- Diagnostic workflow
- Root cause identification
- Information sufficiency
- Stress usability

**Observation Focus:**
- [ ] Do they find the Payment Service quickly?
- [ ] Do they notice it's connected to PostgreSQL?
- [ ] Do they identify PostgreSQL as root cause?
- [ ] What's their investigation path?
- [ ] What information do they wish they had?

**Success Metrics:**

| Metric | Target | Critical |
|--------|--------|----------|
| Root cause identified | >75% | Yes |
| Time to diagnosis | <3 min | Yes |
| Checked dependencies | >90% | No |
| Confidence level | >3.5/5 | No |

**Severity Rating (if failed):**
- If <50% identify root cause → Critical (4)
- If 50-75% but takes >5 min → Major (3)
- If confusion but eventually succeed → Minor (2)

---

### Task 5: Drag and Organize (4 minutes)

**Type:** Interaction / Manipulation

**Scenario:**
> "The layout is a bit messy for your preference."

**Task:**
> "Rearrange the services so they're organized in a way that makes sense to you. Put related services near each other."

**What We're Testing:**
- Drag-and-drop discoverability
- Interaction feedback
- Spatial organization preferences

**Observation Focus:**
- [ ] Do they discover drag-and-drop? How?
- [ ] What grouping logic do they use?
- [ ] Is the snap-to-grid helpful or confusing?
- [ ] Do they expect to save the layout?

**Success Metrics:**

| Metric | Target |
|--------|--------|
| Discover drag-and-drop | >80% |
| Time to first drag | <30 sec |
| Organized logically | Subjective observation |
| Satisfaction with interaction | >3.5/5 |

---

### Task 6: Alert Investigation (5 minutes)

**Type:** Scenario-Based / Secondary Flow

**Scenario:**
> "You see there's an alert indicator on the screen."

**Task:**
> "Find out what alerts are active and understand what each one means."

**What We're Testing:**
- Alert panel visibility
- Alert information clarity
- Acknowledge workflow

**Observation Focus:**
- [ ] How long to notice alert indicator?
- [ ] Is severity clear (warning vs critical)?
- [ ] Do they understand the alert message?
- [ ] Do they find the acknowledge button?

**Success Metrics:**

| Metric | Target |
|--------|--------|
| Find alerts | >95% |
| Understand severity | >90% |
| Time to find | <20 sec |
| Can acknowledge | >85% |

---

### Task 7: Export for Sharing (4 minutes)

**Type:** Directed / Edge Case

**Scenario:**
> "Your manager asks for a diagram of the system architecture for a presentation."

**Task:**
> "Find a way to share or export this view so you can put it in a slide deck."

**What We're Testing:**
- Export functionality discoverability
- Format expectations
- Sharing mental model

**Observation Focus:**
- [ ] Where do they look for export?
- [ ] What format do they expect?
- [ ] Is the export clear enough for presentations?
- [ ] What additional options do they want?

**Success Metrics:**

| Metric | Target |
|--------|--------|
| Find export function | >70% |
| Complete export | >85% |
| Time to complete | <90 sec |
| Satisfied with output | >3/5 |

---

## Post-Task Interview Questions

### Comprehension Check (2 minutes)

1. "In your own words, what does this tool do?"
2. "Who do you think this tool is for?"
3. "What's the most valuable feature you saw?"

### Comparative Assessment (3 minutes)

4. "How does this compare to tools you currently use?"
5. "What would this replace in your workflow?"
6. "What's better? What's worse?"

### Missing Features (3 minutes)

7. "What did you expect to see that wasn't there?"
8. "What would make this essential for your work?"
9. "What would stop you from using this?"

### Willingness to Adopt (2 minutes)

10. "On a scale of 1-10, how likely would you be to try this at work?"
11. "Would you recommend this to colleagues? Why/why not?"
12. "What would need to change for you to give it a higher score?"

---

## Metrics & Measurement

### Quantitative Metrics

| Metric | Calculation | Target | Red Flag |
|--------|-------------|--------|----------|
| **Task Completion Rate** | Completed / Attempted | >80% | <60% |
| **Time on Task** | Avg seconds per task | <2× expected | >3× expected |
| **Error Rate** | Errors / Task attempts | <15% | >25% |
| **Learnability** | Time reduction (T1 → T2) | >30% faster | No improvement |
| **Lostness Score** | (N/S) - (S/R) | <0.4 | >0.6 |

### Qualitative Metrics

| Metric | Method | Scale |
|--------|--------|-------|
| **Task Ease (SEQ)** | Post-task 7-point scale | "Very difficult" to "Very easy" |
| **System Usability (SUS)** | Post-session 10 questions | 0-100 score |
| **Net Promoter Score** | "Would you recommend?" | 0-10 |
| **Trust** | "How confident are you in the data?" | 1-5 |

### Severity Ratings

| Severity | Definition | Resolution |
|----------|------------|------------|
| **4 - Critical** | Prevents task completion, multiple users | Fix before launch |
| **3 - Major** | Significant difficulty, causes frustration | Fix before launch |
| **2 - Minor** | Noticeable hesitation, recoverable | Fix post-launch |
| **1 - Cosmetic** | Preference issue, doesn't impede | Backlog |

---

## Moderator Guide

### Session Structure

| Phase | Duration | Activity |
|-------|----------|----------|
| Intro | 5 min | Welcome, consent, setup |
| Warm-up | 3 min | Background questions |
| Tasks | 35-40 min | 7 tasks with think-aloud |
| Interview | 10 min | Post-task questions |
| Wrap-up | 5 min | Thanks, incentive info |

### Opening Script

> "Thanks for joining today. I'm [Name], and I'm researching how people use monitoring tools. We're testing a new product, not testing you - there are no wrong answers.
>
> I'd like you to think out loud as you go. Tell me what you're looking at, what you're thinking, even if it seems obvious. If you get stuck, that's valuable feedback.
>
> This session is recorded for our team to review. Your name won't be attached to any feedback. The session will take about 50 minutes.
>
> Any questions before we start?"

### Non-Leading Prompts

| When Participant... | Say... |
|--------------------|--------|
| Is silent for >10 sec | "What are you thinking about right now?" |
| Asks "Is this right?" | "What do you think? Does it seem right to you?" |
| Gets stuck | "What would you try next?" or "What would you expect to happen?" |
| Succeeds | "How did that feel?" |
| Fails | "That's useful to know. Let's move on to the next task." |
| Makes assumption | "What makes you think that?" |

### Closing Script

> "That's all the tasks I had. Thank you so much for your time - your feedback is incredibly valuable.
>
> A few final questions: [Post-task interview]
>
> Do you have any questions for me about the product or research?
>
> You'll receive [incentive] within [timeframe]. Thanks again!"

---

## Analysis Framework

### Issue Documentation Template

```
ISSUE ID: UST-001
TASK: [Task number and name]
SEVERITY: [1-4]
FREQUENCY: [X/8 participants]

OBSERVATION:
[What happened - be specific]

QUOTE:
"[Exact participant words]"

RECOMMENDATION:
[Specific design change]

SUPPORTING DATA:
- Time on task: [X sec]
- Completion: [Yes/No]
- Errors: [Description]
```

### Affinity Mapping Categories

| Category | Examples |
|----------|----------|
| Navigation | Can't find features, wrong mental model |
| Comprehension | Confusing labels, unclear data |
| Interaction | Drag issues, click targets too small |
| Information | Missing data, too much data |
| Trust | Data accuracy concerns, reliability |
| Performance | Slow, laggy, unresponsive |
| Integration | Workflow gaps, missing connections |
| Aesthetics | Visual preferences, readability |

---

## Deliverables

### Report Structure

1. **Executive Summary** (1 page)
   - Key findings (top 5)
   - Critical issues
   - Recommendations priority

2. **Metrics Dashboard** (1 page)
   - Task success rates
   - SUS score
   - NPS score
   - Satisfaction by task

3. **Issue Catalog** (detailed)
   - All issues with severity
   - Frequency data
   - Recommendations

4. **Highlight Reel** (video)
   - 5-10 minute compilation
   - Key moments of confusion/delight
   - Quote overlays

5. **Recommendations Roadmap**
   - Critical (pre-launch)
   - High (v2.1)
   - Medium (backlog)
   - Low (future)

---

## Validation Notes

✅ **Research questions are testable:** All RQs have measurable success criteria
✅ **Tasks are realistic scenarios:** Based on persona journey maps
✅ **5+ participants per design:** 8 total (2 per persona)
✅ **Success metrics defined:** Quantitative targets for each task
✅ **Findings will include severity ratings:** 4-point scale with definitions

---

## Schedule

| Week | Activity |
|------|----------|
| Week 1 | Recruit participants, finalize test environment |
| Week 2 Day 1-3 | Conduct 4 sessions |
| Week 2 Day 4-5 | Conduct 4 sessions |
| Week 3 | Analysis, affinity mapping, report |
| Week 4 | Present findings, prioritize fixes |

---

*Document generated following Usability Testing Frameworks v2.1*
