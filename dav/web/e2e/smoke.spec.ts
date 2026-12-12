import { expect, test } from '@playwright/test'
import { signIn } from './signIn'

// The one smoke test (Kogo's doc/way.md): sign in, add a school, and
// find it in the list.
test('the secretary adds a school and finds it in the list', async ({ page }) => {
  const name = `Smoke High ${Date.now()}`
  const nickname = `S${Date.now()}`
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
  await page.getByRole('link', { name: 'Schools' }).click()
  await expect(page.getByRole('row').filter({ hasText: name })).toContainText('$0.00')
})
