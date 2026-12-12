import { expect, test } from '@playwright/test'
import { signIn } from './signIn'

// The school's page, the one that writes: change a school, see the
// change in the list, and see a refusal the server gives.
test('the secretary changes a school, and is told what the server refuses', async ({ page }) => {
  const name = `Changed High ${Date.now()}`
  const nickname = `C${Date.now()}`
  await signIn(page)
  await page.getByRole('link', { name: 'Add a school' }).click()
  await page.getByLabel('Nickname').fill(nickname)
  await page.getByLabel('Name', { exact: true }).fill(name)
  await page.getByLabel('Address Line 1').fill('1 High Street')
  await page.getByLabel('Suburb').fill('Kew')
  await page.getByLabel('Postcode').fill('3101')
  await page.getByLabel('Telephone Number').fill('03 9853 0000')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name })).toBeVisible()

  await page.getByLabel('Postcode').fill('310')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.locator('.refusal')).toHaveText('Postcode is four digits, as 3000 or 0800.')

  await page.getByLabel('Postcode').fill('0800')
  await page.getByLabel('Region').fill('East')
  await page.getByLabel('A Grade teams').fill('2')
  await page.getByLabel('Fee Paid', { exact: true }).fill('240.50')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.locator('.said')).toHaveText('Saved.')
  await expect(page.locator('.refusal')).toHaveCount(0)

  await page.getByRole('link', { name: 'Schools' }).click()
  const row = page.getByRole('row').filter({ hasText: name })
  await expect(row).toContainText('East')
  await expect(row).toContainText('$240.50')
})
