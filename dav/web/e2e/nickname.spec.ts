import { expect, test } from '@playwright/test'
import { signIn } from './signIn'

// A nickname in use is told under its box as the secretary leaves it,
// before Save, in the words of the reader the save reads it with; the
// box says nothing until then.
test('the secretary is told on leaving the box that a nickname is taken', async ({ page }) => {
  const nickname = `N${Date.now()}`
  const taken = `There is a school nicknamed ${nickname} already.`
  await signIn(page)
  await page.getByRole('link', { name: 'Add a school' }).click()
  await page.getByLabel('Nickname').fill(nickname)
  await page.getByLabel('Name', { exact: true }).fill(`Nickname High ${nickname}`)
  await page.getByLabel('Address Line 1').fill('1 High Street')
  await page.getByLabel('Suburb').fill('Kew')
  await page.getByLabel('Postcode').fill('3101')
  await page.getByLabel('Telephone Number').fill('03 9853 0000')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: `Nickname High ${nickname}` })).toBeVisible()

  await page.getByRole('link', { name: 'Add a school' }).click()
  await page.getByLabel('Nickname').fill(nickname)
  await expect(page.getByText(taken)).toHaveCount(0)
  await page.getByLabel('Name', { exact: true }).focus()
  await expect(page.getByText(taken)).toBeVisible()
  await page.getByLabel('Nickname').fill(`${nickname}b`)
  await expect(page.getByText(taken)).toHaveCount(0)
})
