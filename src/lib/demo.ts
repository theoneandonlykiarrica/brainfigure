import type { Deck } from "./decks";
import { newCard } from "./decks";

/**
 * Seeded demo decks so you can try Flashcards → Quiz → Study/Oral
 * without a local LLM. Lives only in localStorage via saveDeck() — no accounts.
 * Images are omitted (AI would only pick from user uploads per AGENTS.md).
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
    notes: `Demo deck · ${course}. Edit or delete anytime — this is just seeded localStorage data.`,
  };
}

export const DEMO_DECKS: Deck[] = [
  demoDeck(
    "demo-dist-sys-01",
    "Distributed Systems — Crash Course",
    "CS 341 · Distributed Systems",
    `Distributed Systems notes — consistency, replication, partitioning.
- Linearizability: every operation appears to happen at a single point in time between invocation and response.
- Eventual consistency: replicas converge if no new writes; AP in CAP.
- CAP theorem: Consistency, Availability, Partition tolerance — pick 2 under partition.
- Raft: leader election, log replication, commit when majority acks. Leader appends, followers replicate.
- Sharding: hash vs range partitioning; rebalancing via consistent hashing.
- Idempotency: retry-safe operations; use request IDs.
- Backpressure: queue + drop or shed load when downstream slow.
- Failure modes: network partition, clock skew, GC pause, thundering herd on failover.`,
    [
      newCard(
        "What is linearizability?",
        "Every operation appears to execute at a single instant between its start and finish, giving a total order consistent with real time.",
        "Consistency",
        {
          category: "terminology",
          tip: "Strongest single-object consistency — think 'as if one copy'.",
        },
      ),
      newCard(
        "CAP theorem — what must you sacrifice during a partition?",
        "You must choose between Consistency and Availability; you cannot have both when the network is partitioned.",
        "CAP",
        {
          category: "tradeoffs",
          tip: "AP = stay up, converge later. CP = refuse or stale-read.",
        },
      ),
      newCard(
        "How does Raft commit an entry?",
        "Leader appends to its log, replicates to followers, and marks committed once a majority acknowledges.",
        "Replication",
        {
          category: "algorithms",
          example:
            "1. client → leader\n2. leader log.append(entry)\n3. AppendEntries RPC → followers\n4. majority ack → commitIndex++\n5. apply to state machine",
          exampleKind: "text",
        },
      ),
      newCard(
        "When would you pick consistent hashing over range partitioning?",
        "When you need minimal key movement on node add/remove and hot-spot avoidance for skewed workloads.",
        "Partitioning",
        {
          category: "architecture",
          tip: "Range = ordered scans, but needs rebalancing. Hash = even spread.",
        },
      ),
      newCard(
        "What makes an operation idempotent?",
        "Repeating it with the same request ID has the same effect as doing it once — safe to retry.",
        "Reliability",
        {
          category: "practical",
          example:
            "PUT /orders/{idempotency-key} — server stores key→result for 24h, duplicate returns cached result.",
          exampleKind: "code",
        },
      ),
      newCard(
        "Name two failure modes that look like a partition but aren't",
        "GC pause/STOP-THE-WORLD and clock skew — both cause timeouts and false leader election without a real network cut.",
        "Failure modes",
        {
          category: "tradeoffs",
        },
      ),
    ],
  ),
  demoDeck(
    "demo-dsa-01",
    "Data Structures & Algorithms Essentials",
    "CS 201 · DSA",
    `DSA cheat sheet — arrays, hash maps, trees, graphs.
- Hash map: average O(1) get/put, worst O(n) with collisions; load factor ~0.75 triggers resize.
- BST vs Hash: BST keeps order O(log n), hash does not.
- BFS finds shortest path in unweighted graph; DFS for cycle detection/toposort.
- Dynamic programming: optimal substructure + overlapping subproblems; memoize or tabulate.
- QuickSort avg O(n log n), worst O(n²) if bad pivot; MergeSort stable O(n log n).
- Big-O: drop constants, keep dominant term; space vs time tradeoffs.
- Edge cases: empty input, single element, duplicates, integer overflow, off-by-one.`,
    [
      newCard(
        "Hash map average time for get/put?",
        "O(1) average; O(n) worst case when many collisions or high load factor before resize.",
        "Hashing",
        {
          category: "terminology",
        },
      ),
      newCard(
        "When to use BFS over DFS?",
        "BFS for shortest path in unweighted graphs; DFS for cycle detection, topological sort, and exploring all paths.",
        "Graphs",
        {
          category: "algorithms",
          example:
            "BFS queue: dist[start]=0, visit level by level.\nDFS stack/recursion: go deep, backtrack.",
          exampleKind: "text",
        },
      ),
      newCard(
        "How does memoization help DP?",
        "It caches subproblem results so overlapping calls are O(1) lookup instead of recomputed — trades memory for time.",
        "Dynamic Programming",
        {
          category: "architecture",
          example: "fib(n):\nif memo[n] return memo[n]\nmemo[n]=fib(n-1)+fib(n-2)\nreturn memo[n]",
          exampleKind: "code",
        },
      ),
      newCard(
        "QuickSort vs MergeSort — when to pick which?",
        "QuickSort in-place, cache-friendly, avg O(n log n) but unstable/worst O(n²). MergeSort stable O(n log n), needs O(n) extra space.",
        "Sorting",
        {
          category: "tradeoffs",
          tip: "Use QuickSort for raw speed; MergeSort when stability or guaranteed O(n log n) matters.",
        },
      ),
      newCard(
        "Fix the off-by-one: for (let i=0; i<=arr.length; i++)",
        "Change to i < arr.length — otherwise arr[arr.length] is out of bounds.",
        "Debugging",
        {
          category: "practical",
          example: "for (let i = 0; i < arr.length; i++) {\n  process(arr[i]);\n}",
          exampleKind: "code",
        },
      ),
      newCard(
        "What two properties define a DP problem?",
        "Optimal substructure and overlapping subproblems.",
        "Dynamic Programming",
        {
          category: "terminology",
        },
      ),
    ],
  ),
];

export function isDemoDeckId(id: string) {
  return DEMO_DECKS.some((d) => d.id === id);
}
