// Builds src/data/hero-map.json, the data behind the hero's "This site,
// mapped by meaning" map.
//
//   npx tsx --env-file=.env.local scripts/build-hero-map.ts
//
// Every passage on the site (experience, skills, projects, education, papers
// and blog posts) is embedded with Gemini, laid out in 2D with t-SNE and
// grouped with k-means. The hero's prepared questions are embedded too, and
// their cosine scores against every passage are stored, so visitors' browsers
// never call Gemini. Rerun it after a change to src/data/content.ts or a post.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { experience, education, projects, publications, skillCategories, blogPosts, thisSite } from '@/data/content';
import type { HeroMapData } from '@/types';

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'src/data/hero-map.json');
const MODEL = 'gemini-embedding-2';
const DIMS = 768;
const GROUPS = ['Experience', 'Skills', 'Projects', 'Education', 'Publications', 'Blog'];

// The order matters: the hero shows the first ones as chips and rotates
// through QUESTIONS[0], [1], [2] and [4].
const QUESTIONS = [
  'Why does this site run on a Mac mini?', 'How does he use AI in production?', 'What has he built with RAG and LLMs?',
  'What did he do at Sigma Computing?', 'How is his Mac mini server set up?', 'What broke when he left Vercel?',
  'How does he expose his home server to the internet?', 'How does he run his own servers?', 'What research has he published?',
  'What did he study at USC?', 'Which languages and frameworks does he use?', 'Tell me about his backend work',
  'Why did he leave Vercel?', 'What did he work on at World Salon?', 'Has he built a text to SQL tool?',
  'How does he cache LLM answers?', 'Does he know Kubernetes or Docker?', 'What databases has he used?',
  'Has he worked with payments or bookings?', 'What is his strongest project?', 'How did he deploy this website?',
  'Does he write about engineering?', 'What does he know about explainable AI?', 'Has he built APIs at scale?',
  'What cloud platforms has he used?', 'Has he done frontend work?', 'What is his experience with Python?',
  'How does he evaluate LLM quality?', 'What did he research at USC?', 'Has he built anything with agents?',
  'Does he run CI/CD pipelines?', 'What side projects has he shipped?',
];

// Topic names for the clusters. k-means numbers its clusters arbitrarily, so
// each name says which passages it belongs over, and the best matches win.
const TOPICS: { label: string; match: (c: Chunk) => boolean }[] = [
  { label: 'RAG and LLM research at USC', match: (c) => /USC|Southern California|Mumbai|ESG/.test(c.src) },
  { label: 'Explainable AI and papers', match: (c) => c.g === 4 || /cataract|explainable|grad-?cam/i.test(c.src + c.t) },
  { label: 'Self-hosting on a Mac mini', match: (c) => c.g === 5 && !/cataract/i.test(c.src) },
  { label: 'Marketplaces and booking APIs', match: (c) => /Restore Wellness|RoomReserve/.test(c.src) },
  { label: 'Side projects', match: (c) => /PR Lens|Music|ReachOut/.test(c.src) },
  { label: 'Sigma Computing and World Salon', match: (c) => c.g === 0 && /Sigma|World Salon/.test(c.src) },
  { label: 'Skills', match: (c) => c.src === 'Skills' },
  { label: 'Full-stack apps', match: (c) => c.g === 2 || /Stock Insight|World Salon Website/.test(c.src) },
];

// ====== Passages ======
type Chunk = { g: number; src: string; t: string };
const chunks: Chunk[] = [];
const add = (g: number, src: string, t: string) => {
  const clean = t.replace(/\s+/g, ' ').trim();
  if (clean.length >= 25) chunks.push({ g, src, t: clean });
};
const sentences = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-Z])/).map((x) => x.trim()).filter(Boolean);

for (const e of experience) {
  const co = e.company.split(',')[0];
  add(0, co, `${e.title} at ${co}, ${e.period}.`);
  e.description.forEach((d) => add(0, co, d));
  if (e.stack?.length) add(1, co, `Used at ${co}: ${e.stack.join(', ')}.`);
}
for (const c of skillCategories) add(1, 'Skills', `${c.title}: ${c.skills.map((s) => s.name).join(', ')}.`);
for (const p of [...projects, { title: thisSite.title, description: thisSite.subtitle, tech: thisSite.tech }]) {
  const name = p.title.split(':')[0];
  sentences(p.description).forEach((s) => add(2, name, s));
  if (p.tech?.length) add(1, name, `${name} built with ${p.tech.join(', ')}.`);
}
for (const ed of education) {
  const school = ed.school.split(',')[0];
  add(3, school, `${ed.degree.split('|')[0].trim()}, ${school}, ${ed.period}.`);
  sentences(ed.description).forEach((s) => add(3, school, s));
}
for (const pub of publications) add(4, pub.publisher, `${pub.title}. ${pub.publishedIn}.`);
for (const b of blogPosts) if (b.link) add(5, 'Medium', `${b.title}. ${b.description}`);
for (const f of fs.readdirSync(path.join(ROOT, 'content/blog'))) {
  const { data, content } = matter(fs.readFileSync(path.join(ROOT, 'content/blog', f), 'utf8'));
  const name = String(data.title);
  add(5, name, `${data.title}. ${data.description}`);
  const body = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_|]/g, ' ');
  // Paragraphs merged into ~400 character passages, at most 7 a post, so the
  // blog doesn't outweigh the rest of the portfolio on the map.
  const paras = body.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => p.length > 80);
  const merged = paras.reduce<string[]>((acc, p) => {
    const last = acc[acc.length - 1];
    if (last && last.length < 400) acc[acc.length - 1] = `${last} ${p}`;
    else acc.push(p);
    return acc;
  }, []);
  merged.slice(0, 7).forEach((p) => add(5, name, p.length > 520 ? `${p.slice(0, p.lastIndexOf(' ', 520))}…` : p));
}

// ====== Gemini ======
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error('GEMINI_API_KEY is not set. Run with --env-file=.env.local');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Vectors are cached by text, so rebuilding after a small content change, or
// to tune the layout, only embeds what is new. The free tier's rate limit is
// easy to hit otherwise. scripts/.cache is gitignored.
const CACHE = path.join(ROOT, 'scripts/.cache/hero-map-embeddings.json');
const cache: Record<string, number[]> = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};

/** Passages are embedded as documents and questions as queries, as the model expects for retrieval. */
async function embed(texts: string[], taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY'): Promise<number[][]> {
  const key = (text: string) => `${MODEL}|${DIMS}|${taskType}|${text}`;
  const missing = [...new Set(texts.filter((t) => !cache[key(t)]))];
  const fresh = await embedUncached(missing, taskType);
  missing.forEach((t, i) => (cache[key(t)] = fresh[i]));
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, JSON.stringify(cache));
  if (missing.length) console.log(`embedded ${missing.length} new ${taskType === 'RETRIEVAL_QUERY' ? 'questions' : 'passages'}`);
  return texts.map((t) => cache[key(t)]);
}

async function embedUncached(texts: string[], taskType: string): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += 50) {
    const requests = texts.slice(i, i + 50).map((text) => ({
      model: `models/${MODEL}`, content: { parts: [{ text }] }, taskType, outputDimensionality: DIMS,
    }));
    for (let attempt = 0; ; attempt++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:batchEmbedContents`, {
        method: 'POST',
        headers: { 'x-goog-api-key': KEY as string, 'Content-Type': 'application/json' },
        body: JSON.stringify({ requests }),
      });
      if ((r.status === 429 || r.status >= 500) && attempt < 6) {
        await sleep(15000 * (attempt + 1));
        continue;
      }
      const j: unknown = await r.json();
      const embeddings = (j as { embeddings?: { values: number[] }[] }).embeddings;
      if (!r.ok || !embeddings) throw new Error(`Gemini ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
      out.push(...embeddings.map((e) => unit(e.values)));
      break;
    }
  }
  return out;
}

// ====== Math ======
const unit = (v: number[]) => {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
};
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
/** A fixed-seed generator, so the same embeddings always give the same map. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** Exact 2D t-SNE on cosine distances. 100-odd points, so O(n²) is fine. */
function tsne(X: number[][], seed: number, perplexity = 15, iters = 1000, lr = 10): number[][] {
  const n = X.length;
  const D = X.map((a) => X.map((b) => 2 * Math.max(0, 1 - dot(a, b))));
  const P = D.map((row, i) => {
    let beta = 1, lo = -Infinity, hi = Infinity, p: number[] = [];
    for (let t = 0; t < 100; t++) {
      const raw = row.map((d, j) => (j === i ? 0 : Math.exp(-d * beta)));
      const sum = raw.reduce((a, b) => a + b, 0) || 1e-300;
      p = raw.map((x) => x / sum);
      const H = -p.reduce((s, q, j) => (j !== i && q > 1e-300 ? s + q * Math.log(q) : s), 0);
      if (Math.abs(H - Math.log(perplexity)) < 1e-5) break;
      if (H > Math.log(perplexity)) {
        lo = beta;
        beta = hi === Infinity ? beta * 2 : (beta + hi) / 2;
      } else {
        hi = beta;
        beta = lo === -Infinity ? beta / 2 : (beta + lo) / 2;
      }
    }
    return p;
  });
  const Pj = P.map((r, i) => r.map((p, j) => Math.max((p + P[j][i]) / (2 * n), 1e-12)));
  const rnd = seeded(seed);
  const Y = X.map(() => [(rnd() - 0.5) * 1e-2, (rnd() - 0.5) * 1e-2]);
  const V = Y.map(() => [0, 0]);
  const gains = Y.map(() => [1, 1]);
  for (let t = 0; t < iters; t++) {
    const exag = t < 200 ? 4 : 1, mom = t < 200 ? 0.5 : 0.8;
    const num = Y.map((a) => Y.map((b) => 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)));
    let Z = 0;
    num.forEach((r, i) => r.forEach((v, j) => { if (i !== j) Z += v; }));
    for (let i = 0; i < n; i++) {
      const g = [0, 0];
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const m = (exag * Pj[i][j] - num[i][j] / Z) * num[i][j];
        g[0] += 4 * m * (Y[i][0] - Y[j][0]);
        g[1] += 4 * m * (Y[i][1] - Y[j][1]);
      }
      for (let k = 0; k < 2; k++) {
        gains[i][k] = Math.sign(g[k]) === Math.sign(V[i][k]) ? Math.max(0.01, gains[i][k] * 0.8) : gains[i][k] + 0.2;
        V[i][k] = mom * V[i][k] - lr * gains[i][k] * g[k];
        Y[i][k] += V[i][k];
      }
    }
  }
  return Y;
}

/** Spherical k-means with k-means++ seeding. */
function kmeans(E: number[][], K: number): number[] {
  const rnd = seeded(5);
  let cent = [E[Math.floor(rnd() * E.length)]];
  while (cent.length < K) {
    const d = E.map((e) => Math.min(...cent.map((c) => 1 - dot(e, c))) ** 2);
    let r = rnd() * d.reduce((a, b) => a + b, 0), i = 0;
    for (; i < d.length - 1 && (r -= d[i]) > 0; i++);
    cent.push(E[i]);
  }
  let asg: number[] = [];
  for (let it = 0; it < 50; it++) {
    asg = E.map((e) => cent.reduce((best, c, j) => (dot(e, c) > dot(e, cent[best]) ? j : best), 0));
    cent = cent.map((c, j) => {
      const members = E.filter((_, i) => asg[i] === j);
      return members.length ? unit(members[0].map((_, k) => members.reduce((a, e) => a + e[k], 0))) : c;
    });
  }
  return asg;
}

/**
 * Fits the layout into the unit square. t-SNE packs most passages into a dense
 * middle with a few far groups, which leaves most of the card empty. Each axis
 * is therefore blended with its rank order: the order of points along an axis
 * never changes, so groups stay together, but they spread to fill the space.
 * Distances between t-SNE clusters carry no meaning, so nothing is lost.
 */
function normalize(Y: number[][]): [number, number][] {
  const axis = (k: number) => {
    const v = Y.map((y) => y[k]);
    // The linear part is scaled by the 5th to 95th percentile and clamped, so
    // one far point can't stretch the rest.
    const sorted = [...v].sort((a, b) => a - b);
    const lo = sorted[Math.floor(v.length * 0.05)];
    const span = sorted[Math.ceil(v.length * 0.95) - 1] - lo || 1;
    const order = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]);
    const rank = new Array<number>(v.length);
    order.forEach(([, i], r) => (rank[i] = r / (v.length - 1)));
    return v.map((x, i) => 0.4 * Math.min(1, Math.max(0, (x - lo) / span)) + 0.6 * rank[i]);
  };
  const xs = axis(0);
  const ys = axis(1);
  return xs.map((x, i) => [+x.toFixed(4), +ys[i].toFixed(4)]);
}

// ====== Build ======
(async () => {
  const E = await embed(chunks.map((c) => `${GROUPS[c.g]}, ${c.src}: ${c.t}`), 'RETRIEVAL_DOCUMENT');
  const Q = await embed(QUESTIONS, 'RETRIEVAL_QUERY');
  // Only passages are laid out: the hero puts a question among its matches.
  // t-SNE lands differently per starting seed, so a few are tried and the one
  // that fills the map most evenly (most cells of an 8 by 6 grid in use) wins.
  const coverage = (pts: [number, number][]) =>
    new Set(pts.map(([x, y]) => `${Math.min(7, Math.floor(x * 8))},${Math.min(5, Math.floor(y * 6))}`)).size;
  const xy = [3, 9, 17, 29, 41, 53]
    .map((seed) => normalize(tsne(E, seed)))
    .reduce((best, pts) => (coverage(pts) > coverage(best) ? pts : best));
  const asg = kmeans(E, TOPICS.length);

  // Each topic name goes to the cluster where most of its passages ended up.
  const pairs = TOPICS.flatMap((topic, ti) =>
    TOPICS.map((_, ci) => ({ ti, ci, n: chunks.filter((c, i) => asg[i] === ci && topic.match(c)).length }))
  ).sort((a, b) => b.n - a.n);
  const labelOf = new Map<number, string>();
  const usedTopics = new Set<number>();
  for (const { ti, ci } of pairs) {
    if (labelOf.has(ci) || usedTopics.has(ti)) continue;
    labelOf.set(ci, TOPICS[ti].label);
    usedTopics.add(ti);
  }
  const clusters = TOPICS.map((_, ci) => {
    const ids = chunks.map((_, i) => i).filter((i) => asg[i] === ci);
    // The label sits at the member closest to all the others.
    const centre = ids.reduce((best, i) => {
      const d = (j: number) => ids.reduce((s, k) => s + Math.hypot(xy[j][0] - xy[k][0], xy[j][1] - xy[k][1]), 0);
      return d(i) < d(best) ? i : best;
    }, ids[0]);
    return { label: labelOf.get(ci) ?? chunks[centre].src, at: xy[centre], size: ids.length };
  }).filter((c) => c.size > 0);

  const data: HeroMapData = {
    model: MODEL,
    groups: GROUPS,
    clusters,
    chunks: chunks.map((c, i) => ({ g: c.g, s: c.src, t: c.t, xy: xy[i] })),
    questions: QUESTIONS.map((q, j) => ({ q, sims: E.map((e) => +dot(e, Q[j]).toFixed(3)) })),
  };
  fs.writeFileSync(OUT, `${JSON.stringify(data)}\n`);
  console.log(`${chunks.length} passages, ${QUESTIONS.length} questions, ${fs.statSync(OUT).size} bytes`);
  clusters.forEach((c) => console.log(`  ${c.label.padEnd(34)} ${c.size}`));
})();
