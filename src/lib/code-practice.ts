import { z } from "zod";

export type CodeLanguage = "JavaScript" | "TypeScript" | "Python";
export type CodeExercise = {
  id: string;
  language: CodeLanguage;
  title: string;
  level: "Foundation" | "Intermediate";
  code: string;
  explanation: string;
  keyPoints: string[];
};

export const CODE_EXERCISES: CodeExercise[] = [
  {
    id: "js-map",
    language: "JavaScript",
    title: "Transform a list",
    level: "Foundation",
    code: "function doubleAll(numbers) {\n  return numbers.map(n => n * 2);\n}",
    explanation:
      "The function returns a new array containing twice each input number. The map callback runs once per element. The original array is unchanged.",
    keyPoints: ["map returns a new array", "each number is multiplied by two"],
  },
  {
    id: "js-closure",
    language: "JavaScript",
    title: "Remember a counter",
    level: "Intermediate",
    code: "function counter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = counter();\nnext();\nnext();",
    explanation:
      "counter returns a closure that retains access to count. Each call to next increments the same count, returning 1 and then 2.",
    keyPoints: [
      "the returned function closes over count",
      "successive calls share and increment the state",
    ],
  },
  {
    id: "js-filter",
    language: "JavaScript",
    title: "Select active users",
    level: "Foundation",
    code: "function activeUsers(users) {\n  return users.filter(user => user.active);\n}",
    explanation:
      "filter creates a new array containing users whose active property is truthy. It does not remove entries from the original array.",
    keyPoints: ["checks the active property", "returns a filtered array"],
  },
  {
    id: "js-async",
    language: "JavaScript",
    title: "Fetch a record",
    level: "Intermediate",
    code: "async function loadUser(id) {\n  const response = await fetch('/users/' + id);\n  if (!response.ok) throw new Error('Request failed');\n  return response.json();\n}",
    explanation:
      "The async function requests a user, waits for the response, and throws if the HTTP response is unsuccessful. On success it returns the parsed JSON through a promise.",
    keyPoints: ["await waits for the fetch promise", "checks response.ok and returns parsed JSON"],
  },
  {
    id: "ts-guard",
    language: "TypeScript",
    title: "Narrow a union",
    level: "Foundation",
    code: "function lengthOf(value: string | number): number {\n  if (typeof value === 'string') {\n    return value.length;\n  }\n  return String(value).length;\n}",
    explanation:
      "The typeof check narrows value to string in the first branch. Otherwise the number is converted to a string and its character count is returned.",
    keyPoints: [
      "typeof narrows the union",
      "numbers are converted to strings before measuring length",
    ],
  },
  {
    id: "ts-partial",
    language: "TypeScript",
    title: "Update an object",
    level: "Intermediate",
    code: "type User = { name: string; active: boolean };\nfunction updateUser(user: User, patch: Partial<User>): User {\n  return { ...user, ...patch };\n}",
    explanation:
      "Partial makes each User property optional in the patch type. Object spread creates a new object, copying user properties and overriding them with supplied patch properties.",
    keyPoints: ["Partial makes properties optional", "later spread values override earlier ones"],
  },
  {
    id: "py-comprehension",
    language: "Python",
    title: "Square even numbers",
    level: "Foundation",
    code: "def square_evens(numbers):\n    return [n * n for n in numbers if n % 2 == 0]",
    explanation:
      "The list comprehension keeps numbers divisible by two and squares each one. The function returns a new list of those squares.",
    keyPoints: ["the condition selects even numbers", "each selected number is squared"],
  },
  {
    id: "py-count",
    language: "Python",
    title: "Count repeated values",
    level: "Foundation",
    code: "def frequencies(items):\n    counts = {}\n    for item in items:\n        counts[item] = counts.get(item, 0) + 1\n    return counts",
    explanation:
      "The loop builds a dictionary mapping each hashable item to its frequency. get supplies zero for a missing key before the count is incremented.",
    keyPoints: ["uses a dictionary for counts", "get defaults missing counts to zero"],
  },
  {
    id: "py-generator",
    language: "Python",
    title: "Produce values lazily",
    level: "Intermediate",
    code: "def chunks(items, size):\n    for i in range(0, len(items), size):\n        yield items[i:i + size]",
    explanation:
      "For a positive size, the generator yields successive slices of the sequence. Values are produced as the caller iterates instead of building a list of all chunks at once.",
    keyPoints: ["yield makes this a generator", "slices advance by size"],
  },
];

export const CODE_PROGRESS_KEY = "brainfigure.code-practice.v1";
export const codeProgressSchema = z.record(
  z.string(),
  z.object({
    attempts: z.number().int().nonnegative(),
    rating: z.enum(["learning", "got"]),
    at: z.number().int().nonnegative(),
  }),
);
export type CodeProgress = z.infer<typeof codeProgressSchema>;

export function readCodeProgress(): CodeProgress {
  try {
    return codeProgressSchema.parse(JSON.parse(localStorage.getItem(CODE_PROGRESS_KEY) ?? "{}"));
  } catch {
    return {};
  }
}

export function rateCodeExercise(
  progress: CodeProgress,
  id: string,
  rating: "learning" | "got",
  at: number,
): CodeProgress {
  return { ...progress, [id]: { attempts: (progress[id]?.attempts ?? 0) + 1, rating, at } };
}
