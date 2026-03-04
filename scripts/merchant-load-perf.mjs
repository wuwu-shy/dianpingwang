import { performance } from 'node:perf_hooks'

const URL = 'http://localhost:3001/api/merchants?limit=6'
const CONCURRENCY = 50
const ROUNDS = 5

async function hit() {
  const start = performance.now()
  try {
    const res = await fetch(URL)
    const end = performance.now()
    return { ok: res.ok, status: res.status, ms: end - start }
  } catch {
    const end = performance.now()
    return { ok: false, status: 0, ms: end - start }
  }
}

const all = []
for (let i = 0; i < ROUNDS; i++) {
  const batch = await Promise.all(Array.from({ length: CONCURRENCY }, () => hit()))
  all.push(...batch)
}

const latencies = all.map(v => v.ms).sort((a, b) => a - b)
const success = all.filter(v => v.ok).length
const failed = all.length - success
const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length
const p95 = latencies[Math.floor(latencies.length * 0.95) - 1] || 0
const max = latencies[latencies.length - 1] || 0

console.log(
  JSON.stringify(
    {
      total: all.length,
      success,
      failed,
      successRate: Number(((success / all.length) * 100).toFixed(2)),
      avgMs: Number(avg.toFixed(2)),
      p95Ms: Number(p95.toFixed(2)),
      maxMs: Number(max.toFixed(2)),
      targetWithin2s: p95 < 2000
    },
    null,
    2
  )
)
