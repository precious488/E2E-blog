const { test, expect } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.getByRole('button', { name: 'login' }).click()
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).last().click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: 'new blog' }).click()
  await page.getByLabel('title').fill(title)
  await page.getByLabel('author').fill(author)
  await page.getByLabel('url').fill(url)
  await page.getByRole('button', { name: 'save' }).click()
  await expect(page.getByText(title, { exact: true })).toBeVisible()
}

const likeBlog = async (page, title, times) => {
  const blog = page.locator('.blog').filter({ hasText: title })
  await blog.getByRole('button', { name: 'view' }).click()

  for (let i = 0; i < times; i++) {
    await blog.getByRole('button', { name: 'like' }).click()
  }
}

export { createBlog, loginWith, likeBlog }
