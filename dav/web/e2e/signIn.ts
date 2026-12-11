import { expect, type Page } from '@playwright/test'

// Signs in as the secretary e2e/setup.ts made.
export async function signIn(page: Page) {
  await page.goto('/')
  await page.getByLabel('Email').fill(process.env.DAV_EMAIL!)
  await page.getByLabel('Password').fill(process.env.DAV_PASSWORD!)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Schools' })).toBeVisible()
}
