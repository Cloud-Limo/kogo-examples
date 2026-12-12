import { expect, test, type Page } from '@playwright/test'
import { signIn } from './signIn'

// Two schools pay on days of a year no other run uses: the report
// sums them by day, by week from Monday, and by month. A day that is
// none is told under its box as the secretary leaves it.
test('the secretary sees fee receipts by day, week and month', async ({ page }) => {
  const year = 2100 + (Date.now() % 7000)
  const monday = [1, 2, 3, 4, 5, 6, 7].find(d => new Date(Date.UTC(year, 0, d)).getUTCDay() === 1)!
  const day = (d: number) => `${year}-01-0${d}`
  const words = 'Date fee paid is a day, written as 2026-12-31.'
  await signIn(page)
  await page.getByRole('link', { name: 'Add a school' }).click()
  await page.getByLabel('Date Fee Paid').fill(`${year}-02-30`)
  await page.getByLabel('Fee Paid', { exact: true }).focus()
  await expect(page.getByText(words)).toBeVisible()
  await add(page, `M${year}`, '100', day(monday))
  await expect(page.getByText(words)).toHaveCount(0)
  await page.getByRole('link', { name: 'Add a school' }).click()
  await add(page, `T${year}`, '50.50', day(monday + 1))

  await page.getByRole('link', { name: 'Fee receipts' }).click()
  const total = (period: string) => page.getByRole('row', { name: period }).getByRole('cell').nth(1)
  await expect(total(`Mon ${monday} Jan ${year}`)).toHaveText('$100.00')
  await expect(total(`Tue ${monday + 1} Jan ${year}`)).toHaveText('$50.50')
  await page.getByRole('button', { name: 'By week' }).click()
  await expect(total(`Week of Mon ${monday} Jan ${year}`)).toHaveText('$150.50')
  await page.getByRole('button', { name: 'By month' }).click()
  await expect(total(`January ${year}`)).toHaveText('$150.50')
})

// Fills the new school's page, paid fee on the day, and saves it.
async function add(page: Page, nickname: string, fee: string, on: string) {
  await page.getByLabel('Nickname').fill(nickname)
  await page.getByLabel('Name', { exact: true }).fill(`Receipts High ${nickname}`)
  await page.getByLabel('Address Line 1').fill('1 High Street')
  await page.getByLabel('Suburb').fill('Kew')
  await page.getByLabel('Postcode').fill('3101')
  await page.getByLabel('Telephone Number').fill('03 9853 0000')
  await page.getByLabel('Fee Paid', { exact: true }).fill(fee)
  await page.getByLabel('Date Fee Paid').fill(on)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: `Receipts High ${nickname}` })).toBeVisible()
}
