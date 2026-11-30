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

  await page.route('https://www.onemap.gov.sg/maps/tiles/**', (route) => route.abort())
  await page.getByRole('button', { name: 'Fab Map', exact: true }).click()
  await page.getByText('OneMap tiles unavailable · Singapore outline shown', { exact: true }).waitFor()
  await page.locator('.leaflet-fab-outline-pane path').first().waitFor()
  await page.getByPlaceholder('Search site, operator, category, or activity…').fill('Enlitho')
  await page.locator('.leaflet-overlay-pane path').click()
  const popup = page.locator('.leaflet-popup')
  await popup.getByRole('button', { name: /Enlitho Kaki Bukit cleanroom facility/ }).click()
  await page.getByRole('complementary').getByText('Enlitho Kaki Bukit cleanroom facility', { exact: true }).waitFor()
  console.log('Electron smoke test passed: navigation, company detail, and Fab Map with tiles blocked.')
} finally {
  await app.close()
}
