import { defineConfig } from '@playwright/test'

export function suiteConfig(suite: 'normal' | 'experiments') {
  const experiments = suite === 'experiments'
  return defineConfig({
    testDir: experiments ? './tests/experiments' : './tests',
    testIgnore: experiments ? [] : ['**/experiments/**'],
    outputDir: `test-results/${suite}`,
    reporter: [['list'], ['html', { outputFolder: `playwright-report/${suite}`, open: 'never' }]],
    workers: 1,
    retries: 0,
    forbidOnly: true,
    use: {
      browserName: 'chromium',
      screenshot: 'only-on-failure',
      trace: 'retain-on-failure',
    },
  })
}

export default suiteConfig('normal')
