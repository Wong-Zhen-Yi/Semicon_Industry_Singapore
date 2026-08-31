import { _electron as electron } from 'playwright-core'
import { fileURLToPath } from 'node:url'

const app = await electron.launch({ args: ['.'], cwd: fileURLToPath(new URL('..', import.meta.url)) })
try {
  const page = await app.firstWindow()
  await page.waitForLoadState('domcontentloaded')
  const title = await page.title()
  if (title !== 'Singapore Semiconductor Terminal') throw new Error(`Unexpected title: ${title}`)
  await page.getByRole('button', { name: 'Companies', exact: true }).click()
  await page.getByPlaceholder('Search companies, capabilities…').fill('GlobalFoundries')
  await page.getByText('GlobalFoundries', { exact: true }).first().click()
  await page.getByText('Deep profile', { exact: true }).waitFor()
  console.log('Electron smoke test passed: shell, navigation, search and company detail rendered.')
} finally {
  await app.close()
}
