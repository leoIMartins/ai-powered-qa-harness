import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'

export type CheckoutServer = { url: string; database: string }

export async function withCheckoutServer(
  port: number,
  use: (server: CheckoutServer) => Promise<void>,
) {
  const host = '127.0.0.1'
  const url = `http://${host}:${port}`
  const cwd = await mkdtemp(join(tmpdir(), 'qa-checkout-'))
  try {
    await cp(new URL('../../public/', import.meta.url), join(cwd, 'public'), { recursive: true })
    const entry = fileURLToPath(new URL('../../src/server.ts', import.meta.url))
    const child = spawn(process.execPath, [entry], {
      cwd,
      env: { ...process.env, HOST: host, PORT: String(port) },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let errors = ''
    child.stderr.on('data', (chunk) => (errors += chunk))
    const closed = new Promise<void>((resolve) => child.once('close', () => resolve()))
    const lines = createInterface({ input: child.stdout })
    try {
      // A healthy response alone could belong to a different process on this port.
      const signal = AbortSignal.timeout(5000)
      const [line] = await Promise.race([
        once(lines, 'line', { signal }),
        once(child, 'error', { signal }).then(([error]) => {
          throw error
        }),
        closed.then(() => {
          throw new Error(`Checkout failed to start at ${url}: ${errors}`)
        }),
      ])
      if (line !== `Checkout lab running at ${url}`) throw new Error(`Unexpected startup: ${line}`)
      const health = await fetch(url + '/health', { signal, redirect: 'error' })
      if (health.status !== 200 || (await health.json()).status !== 'ok') {
        throw new Error(`Checkout health check failed at ${url}`)
      }
      await use({ url, database: join(cwd, 'data', 'store.sqlite') })
    } finally {
      lines.close()
      if (child.exitCode === null && child.signalCode === null) child.kill()
      await closed
    }
  } finally {
    await rm(cwd, { recursive: true, force: true, maxRetries: 3 })
  }
}
