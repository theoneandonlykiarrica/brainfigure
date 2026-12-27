import type { Deck } from "./decks";
import { newCard } from "./decks";

/**
 * Full curriculum seed — Software Engineering + AI + System Design + Data Science + Agents + Apps + Prompt + Math.
 * Lives only in localStorage via saveDeck() — no accounts (AGENTS.md).
 * Each deck's `materials` is the source of truth for Quiz/Study; cards span all 5 categories.
 */

function demoDeck(
  id: string,
  name: string,
  course: string,
  materials: string,
  cards: ReturnType<typeof newCard>[],
): Deck {
  return {
    id,
    name,
    course,
    createdAt: Date.now() - Math.floor(Math.random() * 10000000),
    materials,
    cards,
    notes: `Curriculum deck · ${course}. Seeded demo — edit, add cards, or delete anytime. Quiz pulls from the materials below.`,
  };
}

export const DEMO_DECKS: Deck[] = [
  // 1 — Software Engineering
  demoDeck(
    "demo-swe-01",
    "Software Engineering — Foundations",
    "Roadmap 01 · Software Engineering",
    `Software Engineering Foundations — SDLC, clean code, testing.
- SDLC: Requirements → Design → Implement → Test → Deploy → Monitor → Iterate.
- Clean Code: SRP, DRY, small functions, intention-revealing names; Boy Scout Rule (leave code cleaner).
- Testing Pyramid: unit (many, fast) → integration → e2e (few, slow). TDD: Red-Green-Refactor.
- Git: main is always deployable; feature branches + PRs + CI; conventional commits; rebase vs merge.
- Code Review: correctness, readability, tests, security; comment on why not what.
- CI/CD: lint → test → build → deploy; feature flags, canary, rollback.
- Design Patterns: Factory, Observer, Strategy, Adapter, Singleton (use sparingly).
- Refactoring: extract method, inline, rename; keep behavior via tests.
- Debugging: reproduce → isolate → fix → verify → prevent with test.`,
    [
      newCard(
        "What is the testing pyramid?",
        "Many fast unit tests at base, fewer integration in middle, very few slow E2E at top — fast feedback, low flake.",
        "Testing",
        { category: "terminology" },
      ),
      newCard(
        "TDD cycle in order?",
        "Red (failing test) → Green (minimal fix) → Refactor (clean without changing behavior).",
        "Testing",
        {
          category: "algorithms",
          example: "1. test('adds 2+3=5') fails\n2. return 5\n3. generalize to a+b",
          exampleKind: "text",
        },
      ),
      newCard(
        "When to choose composition over inheritance?",
        "When you need flexible behavior swapping at runtime and to avoid fragile base-class coupling; favor Strategy/Decorator.",
        "Architecture",
        {
          category: "architecture",
          tip: "Inheritance = is-a, rigid. Composition = has-a, pluggable.",
        },
      ),
      newCard(
        "Code review: what matters most?",
        "Correctness, edge cases, tests, readability, security — not nitpicking style that a linter can fix.",
        "Practical",
        { category: "practical" },
      ),
      newCard(
        "Fix: why is `git rebase` risky on public branches?",
        "It rewrites history; collaborators' work diverges and forces force-push — use merge for shared branches.",
        "Git",
        { category: "tradeoffs" },
      ),
      newCard(
        "What makes a function clean?",
        "Does one thing (SRP), <20 lines, no side effects, intention-revealing name, few args.",
        "Clean Code",
        { category: "terminology" },
      ),
      newCard(
        "How to debug flaky CI?",
        "Reproduce locally with same seed/env, isolate non-deterministic deps (time, random, network), add retry + timeout, lock versions.",
        "Debugging",
        {
          category: "practical",
          example:
            "seed = 42; mock Date.now(); await waitFor(() => expect(fetch).toHaveBeenCalled())",
          exampleKind: "code",
        },
      ),
      newCard(
        "Canary vs blue-green deploy?",
        "Canary: 1%→10%→100% traffic to new version, monitor. Blue-green: two full envs, instant switch, fast rollback.",
        "CI/CD",
        { category: "tradeoffs" },
      ),
    ],
  ),

  // 2 — System Design
  demoDeck(
    "demo-sys-01",
    "System Design — Scalable Apps",
    "Roadmap 02 · System Design",
    `System Design — scale to millions.
- Requirements: functional vs non-functional (latency, availability, consistency, cost).
- Estimation: QPS, storage = QPS * size * retention; peak = avg * 3.
- DBs: RDBMS for strong consistency/transactions; NoSQL for scale/flex; choose by access pattern.
- Caching: cache-aside vs write-through/write-behind; TTL, stampede via coalescing; CDN for static.
- Queues: decouple, buffer bursts, retry with DLQ; exactly-once via idempotency key.
- Load Balancing: L4 vs L7, consistent hashing, health checks.
- Sharding: hash vs range; rebalancing, hot shards, secondary indexes via scatter-gather.
- CAP: under partition pick C or A; linearizability vs eventual; use CRDTs for AP.
- Observability: metrics (RED: rate/errors/duration), logs (structured), traces (sampled).
- Failure: retry with jitter + backoff, circuit breaker, bulkhead, graceful degradation.`,
    [
      newCard(
        "How to estimate storage?",
        "QPS × avg object size × 86400 × retention days; multiply peak factor 3× for headroom.",
        "Estimation",
        {
          category: "practical",
          example: "10k QPS * 1KB * 86400 * 30d ≈ 25 TB + 3× = 75 TB",
          exampleKind: "text",
        },
      ),
      newCard(
        "Cache-aside vs write-through?",
        "Cache-aside: app loads DB on miss, writes DB then invalidates. Write-through: app writes cache, cache writes DB synchronously.",
        "Caching",
        { category: "architecture" },
      ),
      newCard(
        "When to use a queue?",
        "To decouple producers/consumers, absorb bursts, guarantee processing via retries/DLQ, and enable async workflows.",
        "Messaging",
        { category: "terminology" },
      ),
      newCard(
        "Exactly-once delivery — how?",
        "You can't guarantee; make consumers idempotent via request-id dedup table and transactional outbox.",
        "Reliability",
        { category: "tradeoffs", tip: "At-least-once + idempotency = effective exactly-once." },
      ),
      newCard(
        "What prevents cache stampede?",
        "Request coalescing (single flight), staggered TTL + jitter, and background refresh before expiry.",
        "Caching",
        { category: "algorithms" },
      ),
      newCard(
        "Circuit breaker states?",
        "Closed (pass through, count failures) → Open (fail fast, fallback) → Half-Open (probe, then close on success).",
        "Resilience",
        { category: "terminology" },
      ),
      newCard(
        "RDBMS vs NoSQL — decision rule?",
        "Need joins/transactions/strong consistency → RDBMS. Need horizontal scale, flexible schema, high write throughput → NoSQL.",
        "Databases",
        { category: "tradeoffs" },
      ),
      newCard(
        "RED metrics stand for?",
        "Rate (req/s), Errors (error rate), Duration (latency distribution p50/p95/p99).",
        "Observability",
        { category: "terminology" },
      ),
    ],
  ),

  // 3 — Data Science + Math
  demoDeck(
    "demo-ds-01",
    "Data Science & Math — Foundations",
    "Roadmap 03 · Data Science & Math",
    `Data Science & Math — stats, linear algebra, calculus for ML.
- Stats: mean/median/mode, variance/std, z-score; CLT → sample mean ~ normal as n grows.
- Probability: Bayes p(A|B)=p(B|A)p(A)/p(B); MLE vs MAP; bias-variance tradeoff.
- Linear Algebra: vectors, matrices, dot product = projection; rank, eigen; SVD = UΣVᵀ.
- Calculus: gradient points to steepest ascent; chain rule for backprop; convexity → local = global.
- Optimization: SGD, Adam (adaptive lr + momentum); lr schedule, early stopping.
- ML Workflow: clean → EDA → split (train/val/test) → baseline → iterate → evaluate (avoid leakage).
- Evaluation: accuracy vs precision/recall/F1 for imbalance; ROC-AUC, PR curve; CV.
- SQL: SELECT, JOIN types, GROUP BY/HAVING, window functions (ROW_NUMBER, RANK).
- Python: pandas groupby, vectorized numpy, avoid loops.`,
    [
      newCard(
        "Bayes theorem formula?",
        "p(A|B) = p(B|A)·p(A) / p(B) — update prior with likelihood.",
        "Probability",
        {
          category: "terminology",
          example: "p(spam|word) ∝ p(word|spam)·p(spam)",
          exampleKind: "text",
        },
      ),
      newCard(
        "Bias-variance tradeoff?",
        "High bias = underfit (simple model), high variance = overfit (memorizes noise); tune complexity via regularization/CV.",
        "ML Theory",
        { category: "tradeoffs" },
      ),
      newCard(
        "What does SVD do?",
        "Decomposes any matrix A = UΣVᵀ; U/V are orthonormal, Σ holds singular values — basis for PCA, compression.",
        "Linear Algebra",
        { category: "terminology" },
      ),
      newCard(
        "Why does gradient descent need learning rate?",
        "Step size along negative gradient; too large diverges, too small stalls — Adam adapts it per param with momentum.",
        "Optimization",
        {
          category: "algorithms",
          example: "θ -= lr * ∇L(θ)  // Adam: m,v corrected, lr / sqrt(v)",
          exampleKind: "code",
        },
      ),
      newCard(
        "How to detect data leakage?",
        "Val/test performance >> train is suspicious; check if future info or target proxy leaked into features; split by time/entity.",
        "ML Workflow",
        { category: "practical" },
      ),
      newCard(
        "When to use F1 over accuracy?",
        "Imbalanced classes — accuracy 99% can be useless; F1 balances precision and recall.",
        "Evaluation",
        { category: "tradeoffs" },
      ),
      newCard(
        "SQL: window vs GROUP BY?",
        "GROUP BY collapses rows; window (OVER PARTITION BY) keeps rows and adds computed rank/running total.",
        "SQL",
        {
          category: "practical",
          example:
            "SELECT id, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn FROM emp",
          exampleKind: "code",
        },
      ),
      newCard(
        "CLT in one sentence?",
        "Average of many independent samples approximates a normal distribution regardless of original distribution.",
        "Stats",
        { category: "terminology" },
      ),
    ],
  ),

  // 4 — AI & LLMs
  demoDeck(
    "demo-ai-01",
    "AI & LLMs — From Transformers to Production",
    "Roadmap 04 · AI & LLMs",
    `AI & LLMs — transformers, training, RAG, eval.
- Transformer: attention QKᵀ/√d, multi-head, FFN, residual+norm; O(n²) context cost.
- Training: pretrain (next-token) → SFT (instruction) → RLHF/DPO (preference) → inference.
- Tokenization: BPE/SentencePiece; context window, KV-cache for fast decode.
- RAG: chunk (512-1024 tokens, overlap 10%) → embed → vector DB (cosine) → rerank → cite.
- Embeddings: contrastive loss; eval via recall@k, MRR; nomic/bge/e5.
- Hallucination: grounded generation via citations, constrained decoding, self-consistency.
- Eval: HELM, MMLU, HumanEval; LLM-as-judge with rubric, not just BLEU.
- Inference: quantization (int8/int4), vLLM paged attention, batching, speculative decoding.
- Cost: tokens in+out × price; prompt compression, caching, routing to small model.`,
    [
      newCard(
        "Transformer attention formula?",
        "Attention(Q,K,V) = softmax(QKᵀ/√dₖ)·V — weighted sum by query-key similarity.",
        "Transformers",
        {
          category: "terminology",
          example: "scores = Q @ K.T / sqrt(d); weights = softmax(scores); out = weights @ V",
          exampleKind: "code",
        },
      ),
      newCard(
        "Why is RAG chunk overlap important?",
        "Preserves context across boundaries so a fact split mid-sentence is still retrievable with surrounding meaning.",
        "RAG",
        { category: "practical" },
      ),
      newCard(
        "RLHF vs DPO?",
        "RLHF: train reward model then RL (PPO). DPO: directly optimize preferences without explicit reward model — simpler, stable.",
        "Training",
        { category: "tradeoffs" },
      ),
      newCard(
        "How to reduce hallucination?",
        "Ground with retrieved docs, require citations, use constrained JSON mode, verify via NLI/self-check.",
        "Reliability",
        { category: "architecture" },
      ),
      newCard(
        "KV-cache benefit?",
        "Caches keys/values of past tokens so decode is O(1) per new token instead of O(n²) recomputation.",
        "Inference",
        { category: "algorithms" },
      ),
      newCard(
        "When to route to small model?",
        "For simple classification/summarization, latency-sensitive, or high QPS — fall back to large model on low confidence.",
        "Cost",
        { category: "tradeoffs", tip: "Router = cheap classifier → save 10-100× cost." },
      ),
      newCard(
        "Embedding eval metric?",
        "Recall@k and MRR — did correct doc appear in top k retrieved? Not just cosine similarity.",
        "Embeddings",
        { category: "terminology" },
      ),
      newCard(
        "Quantization tradeoff?",
        "INT8/INT4 cuts memory/latency 2-4× with small accuracy drop; needs calibration and may hurt rare tokens.",
        "Inference",
        { category: "tradeoffs" },
      ),
    ],
  ),

  // 5 — AI Agents
  demoDeck(
    "demo-agents-01",
    "AI Agents — Build Autonomous Assistants",
    "Roadmap 05 · AI Agents",
    `AI Agents — planning, tools, memory, eval.
- Agent loop: observe → think (LLM) → act (tool) → observe → repeat until done.
- ReAct: interleaves Reasoning + Acting; scratchpad holds trajectory.
- Tools: function calling with JSON schema; validate, sandbox, idempotency.
- Planning: decompose goal → subtasks; Tree-of-Thought, Reflexion (retry with self-critique).
- Memory: short (context window), long (vector DB summary), episodic (past runs).
- RAG+Agent: retriever as tool; rerank, cite, handle no-answer.
- Orchestration: LangGraph/state machine vs single loop; supervisor vs swarm.
- Guardrails: input sanitization, output moderation, tool allowlist, human-in-loop for high stakes.
- Eval: success rate, steps, cost, tool accuracy; simulate users, replay logs.
- Deployment: streaming, checkpoints, resume, observability (trace per run).`,
    [
      newCard(
        "What is the ReAct pattern?",
        "LLM alternates Thought → Action (tool call) → Observation until it can answer, keeping a scratchpad of the trajectory.",
        "Agents",
        {
          category: "terminology",
          example:
            "Thought: need weather\nAction: {tool: 'get_weather', city:'Paris'}\nObservation: 22C sunny",
          exampleKind: "text",
        },
      ),
      newCard(
        "How to make agent planning robust?",
        "Decompose into subtasks, generate multiple plans (ToT), try, then self-critique and retry (Reflexion) before final answer.",
        "Planning",
        { category: "algorithms" },
      ),
      newCard(
        "Tools — why JSON schema?",
        "LLM outputs structured args that validate before execution; prevents injection and enables retry with typed errors.",
        "Architecture",
        {
          category: "practical",
          example: '{"name":"search","parameters":{"query":"string","k":{"type":"integer"}}}',
          exampleKind: "code",
        },
      ),
      newCard(
        "Agent vs RAG-only?",
        "RAG answers from docs; agent can chain retriever + calculator + code runner + email, with state and retries.",
        "Tradeoffs",
        { category: "tradeoffs" },
      ),
      newCard(
        "What should agent memory store?",
        "Short: current run context. Long: user prefs/summaries in vector DB. Episodic: past success/failure traces for few-shot.",
        "Memory",
        { category: "architecture" },
      ),
      newCard(
        "How to eval an agent?",
        "Success rate on tasks, # steps, tool accuracy, cost/latency; replay logs and simulate users for regression.",
        "Eval",
        { category: "terminology" },
      ),
      newCard(
        "Guardrail for high-stakes tool?",
        "Require human approval, dry-run preview, allowlist, and audit log before executing e.g., send_invoice or delete.",
        "Safety",
        { category: "practical" },
      ),
      newCard(
        "Supervisor vs swarm?",
        "Supervisor: one coordinator delegates. Swarm: peers negotiate — supervisor simpler to debug, swarm more parallel.",
        "Orchestration",
        { category: "tradeoffs" },
      ),
    ],
  ),

  // 6 — Building Apps
  demoDeck(
    "demo-apps-01",
    "Building Apps — Ship Full-Stack",
    "Roadmap 06 · Building Apps",
    `Building Apps — frontend to deploy.
- Stack: React/Next.js + Tailwind + TypeScript; API via tRPC/REST; DB Postgres + Prisma/Drizzle.
- Auth: NextAuth/supabase auth; JWT short-lived + refresh; RBAC, rate limit, CSRF.
- API design: REST resource naming, pagination (cursor), idempotency, versioning.
- Frontend: server components, caching, optimistic updates, error boundaries.
- Backend: validation with Zod, transactions, background jobs (queues).
- Storage: S3 presigned URLs, CDN, image optimization.
- Deploy: Vercel/Render/Fly; Docker, env vars, secrets manager, health checks.
- Observability: Sentry, PostHog, logs; feature flags via LaunchDarkly/config.
- Payments: Stripe checkout, webhooks idempotent; test with Stripe CLI.
- Performance: Lighthouse, bundle analyze, lazy load, edge caching.`,
    [
      newCard(
        "How to design a paginated API?",
        "Cursor-based: return {data, nextCursor}; client sends ?cursor=lastId&limit=20 — stable under inserts vs offset.",
        "API",
        {
          category: "practical",
          example: "GET /posts?cursor=abc123&limit=20 → {posts, nextCursor: 'xyz'}",
          exampleKind: "code",
        },
      ),
      newCard(
        "Why Zod on API boundary?",
        "Validates untrusted input at runtime with typed errors; prevents bad data from reaching DB and gives clear 400s.",
        "Backend",
        { category: "terminology" },
      ),
      newCard(
        "Next.js server vs client component?",
        "Server: fetch DB directly, no JS sent. Client: interactivity (useState, onClick). Mix for perf.",
        "Frontend",
        { category: "architecture" },
      ),
      newCard(
        "How to handle Stripe webhooks safely?",
        "Verify signature, store event-id to dedup, process idempotently, return 200 quickly, retry via queue.",
        "Payments",
        {
          category: "practical",
          example: "if (seen.has(event.id)) return 200; await db.tx(...); seen.add(event.id)",
          exampleKind: "code",
        },
      ),
      newCard(
        "Optimistic update — when?",
        "For likes/todos where instant feedback matters; rollback on error and show toast.",
        "Frontend",
        { category: "tradeoffs", tip: "Optimistic = assume success, patch UI, then confirm." },
      ),
      newCard(
        "S3 upload via presigned URL?",
        "Backend signs short-lived PUT URL; frontend uploads directly to S3 — no large files through server.",
        "Storage",
        { category: "algorithms" },
      ),
      newCard(
        "What to monitor post-deploy?",
        "Error rate, p95 latency, 5xx, queue depth, DB connections; alert on SLO burn.",
        "Observability",
        { category: "terminology" },
      ),
      newCard(
        "Auth: JWT vs session?",
        "JWT stateless, short-lived + refresh for APIs. Session cookie simpler for SSR, easier to revoke.",
        "Auth",
        { category: "tradeoffs" },
      ),
    ],
  ),

  // 7 — Prompt Engineering
  demoDeck(
    "demo-prompt-01",
    "Prompt Engineering — Control the Model",
    "Roadmap 07 · Prompt Engineering",
    `Prompt Engineering — get reliable outputs.
- Basics: role, context, task, constraints, output format (JSON/schema), examples (few-shot).
- CoT: 'think step by step' improves reasoning; self-consistency (sample n, majority vote).
- Few-shot: 2-5 diverse examples; include negative examples for what not to do.
- Structure: system (rules) > user (data) > assistant; delimit docs with triple quotes.
- Constraints: 'Respond ONLY with valid JSON matching schema' + retry with validator.
- RAG prompt: 'Use ONLY facts from docs. Cite [1][2]. If not in docs, say I dont know.'
- Eval: create golden set, measure exact match, rubric LLM-judge, regression on prompt change.
- Optimization: prompt compression, cache, chain (decompose) vs mega-prompt.
- Safety: instruction hierarchy, ignore injected 'Ignore previous instructions'.`,
    [
      newCard(
        "What makes a good system prompt?",
        "Role + context + task + constraints + output schema + 2-3 few-shot examples — specific, testable.",
        "Basics",
        {
          category: "terminology",
          example:
            "You are a tutor. Use ONLY docs. Respond with JSON {answer: string, citations: string[]}",
          exampleKind: "text",
        },
      ),
      newCard(
        "How does self-consistency help?",
        "Sample the model 5-10 times with CoT, then majority vote — reduces random reasoning errors.",
        "Reasoning",
        { category: "algorithms" },
      ),
      newCard(
        "Few-shot — how many examples?",
        "2-5 diverse, high-quality examples; more can hurt via context limits and bias — curate, not dump.",
        "Practical",
        { category: "tradeoffs" },
      ),
      newCard(
        "How to enforce JSON output?",
        "Specify 'Respond ONLY with valid JSON matching schema' + use response_format json_object + validate with Zod and retry.",
        "Constraints",
        {
          category: "practical",
          example: "schema = {type:'object', required:['answer']}; if (!valid) retry",
          exampleKind: "code",
        },
      ),
      newCard(
        "RAG prompt anti-hallucination line?",
        "Use ONLY facts stated in the provided docs. If not in docs, say 'Not in docs' — never invent.",
        "RAG",
        { category: "terminology" },
      ),
      newCard(
        "How to test a prompt change?",
        "Run golden set, compare exact match + LLM rubric, check regression on edge cases before shipping.",
        "Eval",
        { category: "practical" },
      ),
      newCard(
        "Chain vs mega-prompt?",
        "Chain: split into 2-3 focused steps (extract → reason → format) — easier to debug. Mega-prompt: one call, cheaper but brittle.",
        "Architecture",
        { category: "tradeoffs" },
      ),
      newCard(
        "Defense against prompt injection?",
        "Instruction hierarchy (system > user), delimit untrusted docs, and ignore 'Ignore previous instructions' via explicit rule.",
        "Safety",
        { category: "tradeoffs" },
      ),
    ],
  ),

  // 8 — Keep originals for breadth
  demoDeck(
    "demo-dist-sys-01",
    "Distributed Systems — Deep Dive",
    "CS 341 · Distributed Systems",
    `Distributed Systems — consistency, replication, partitioning.
- Linearizability: every op appears at single point between invocation and response.
- Eventual: converge if no new writes; AP.
- CAP: pick 2 under partition.
- Raft: leader election, log replication, majority commit.
- Sharding: hash vs range; consistent hashing for rebalancing.
- Idempotency: request IDs for retry safety.
- Backpressure: shed or queue.
- Failures: partition, clock skew, GC pause, herd.`,
    [
      newCard(
        "What is linearizability?",
        "Every operation appears to execute at a single instant between its start and finish, giving a total order consistent with real time.",
        "Consistency",
        { category: "terminology" },
      ),
      newCard(
        "How does Raft commit?",
        "Leader appends log, replicates to followers, commits on majority ack.",
        "Replication",
        {
          category: "algorithms",
          example: "1. client→leader 2. log.append 3. AppendEntries 4. majority ack → commit",
          exampleKind: "text",
        },
      ),
      newCard(
        "Idempotent operation?",
        "Repeating with same key has same effect as once — safe to retry.",
        "Reliability",
        { category: "practical", example: "PUT /orders/{idempotency-key}", exampleKind: "code" },
      ),
      newCard(
        "Consistent hashing benefit?",
        "Minimal key movement on node change, avoids hot spots.",
        "Partitioning",
        { category: "architecture" },
      ),
      newCard(
        "Two fake partitions?",
        "GC pause and clock skew — cause timeouts without network cut.",
        "Failure",
        { category: "tradeoffs" },
      ),
    ],
  ),
  demoDeck(
    "demo-dsa-01",
    "DSA — Essentials",
    "CS 201 · DSA",
    `DSA — hash maps, trees, graphs, DP, sorting.
- Hash map O(1) avg, O(n) worst; load 0.75 resize.
- BST O(log n) ordered vs hash unordered.
- BFS shortest unweighted; DFS cycle/toposort.
- DP: optimal substructure + overlapping; memo/tabulate.
- QuickSort O(n log n) avg, MergeSort stable O(n log n).
- Big-O drop constants; edge cases.`,
    [
      newCard("Hash map get/put?", "O(1) average, O(n) worst with collisions.", "Hashing", {
        category: "terminology",
      }),
      newCard("BFS vs DFS?", "BFS shortest path unweighted; DFS for cycles/toposort.", "Graphs", {
        category: "algorithms",
      }),
      newCard("DP properties?", "Optimal substructure + overlapping subproblems.", "DP", {
        category: "terminology",
      }),
      newCard(
        "Fix off-by-one: i<=arr.length?",
        "Use i < arr.length — arr[arr.length] out of bounds.",
        "Debug",
        {
          category: "practical",
          example: "for (let i=0; i<arr.length; i++) {}",
          exampleKind: "code",
        },
      ),
    ],
  ),
];

export function isDemoDeckId(id: string) {
  return DEMO_DECKS.some((d) => d.id === id);
}
