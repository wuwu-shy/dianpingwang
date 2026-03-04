import { performance } from 'node:perf_hooks'

const URL = 'http://localhost:3001/api/categories'
const CONCURRENCY = 40
const ROUNDS = 5

async function hit() {
  const start = performance.now()
  try {
    const res = await fetch(URL)
    const end = performance.now()
    return { ok: res.ok, ms: end - start, status: res.status }
  } catch {
    const end = performance.now()
    return { ok: false, ms: end - start, status: 0 }
  }
}

const all = []
for (let i = 0; i < ROUNDS; i++) {
  const batch = await Promise.all(Array.from({ length: CONCURRENCY }, () => hit()))
  all.push(...batch)
}

const latencies = all.map(v => v.ms).sort((a, b) => a - b)
const success = all.filter(v => v.ok).length
const avg = latencies.reduce((sum, n) => sum + n, 0) / latencies.length
const p95 = latencies[Math.floor(latencies.length * 0.95) - 1] || 0

console.log(
  JSON.stringify(
    {
      total: all.length,
      success,
      failed: all.length - success,
      successRate: Number(((success / all.length) * 100).toFixed(2)),
      avgMs: Number(avg.toFixed(2)),
      p95Ms: Number(p95.toFixed(2))
    },
    null,
    2
  )
)
