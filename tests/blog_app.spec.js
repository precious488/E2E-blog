const { test, expect, describe, beforeEach } = require('@playwright/test')
const { loginWith, createBlog, likeBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/')
  })

  test('login form is shown', async ({ page }) => {
    await expect(page.getByText('login to application')).toBeVisible()
  })

  describe('login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'precious1', 'mypassword')
      await expect(page.getByText('Precious logged in')).toBeVisible()
    })
    test('fails with incorrect credentials', async ({ page }) => {
      await loginWith(page, 'precious1', 'wrong')
      await expect(page.getByText('login to application')).toBeVisible()
    })
  })

  describe('when logged in ', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'precious1', 'mypassword')
      await expect(page.getByText('Precious logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'my blog', 'precious', 'www.com')
      await expect(page.getByText('my blog')).toBeVisible()
    })

    test('to like a block', async ({ page }) => {
      await createBlog(page, 'test blog', 'me', 'www.com')
      const blog = page.getByText('test blog')
      await blog.getByRole('button', { name: 'view' }).click()
      await expect(blog.getByText('likes: 0')).toBeVisible()
      await blog.getByRole('button', { name: 'like' }).click()
      await expect(blog.getByText('likes: 1')).toBeVisible()
    })

    test('user who created a blog can delete it', async ({ page }) => {
      await createBlog(page, 'Delete Me', 'Precious', 'http://example.com')
      const blog = page.getByText('Delete Me').locator('..')
      await blog.getByRole('button', { name: 'view' }).click()
      await blog.getByRole('button', { name: 'remove' }).click()
      page.on('dialog', async (dialog) => {
        expect(dialog.type()).toBe('confirm')
        await dialog.accept()
      })
      await expect(page.getByText('Delete Me')).not.toBeVisible()
    })

    test('only creator can see delete button', async ({ page, request }) => {
      await request.post('http://localhost:3003/api/users', {
        data: {
          name: 'User One',
          username: 'user1',
          password: 'password1',
        },
      })
      await request.post('http://localhost:3003/api/users', {
        data: {
          name: 'User Two',
          username: 'user2',
          password: 'password2',
        },
      })
      await loginWith(page, 'user1', 'password1')

      await createBlog(page, 'Protected Blog', 'User One', 'http://example.com')
      await page.getByRole('button', { name: 'logout' }).click()

      await loginWith(page, 'user2', 'password2')

      const blog = page.getByText('Protected Blog').locator('..')
      await blog.getByRole('button', { name: 'view' }).click()
      await expect(blog.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    test('blogs are sorted by likes (highest first)', async ({ page }) => {
      await createBlog(page, 'Blog A', 'Author', 'http://a.com')
      await createBlog(page, 'Blog B', 'Author', 'http://b.com')
      await createBlog(page, 'Blog C', 'Author', 'http://c.com')

      await likeBlog('Blog A', 2)
      await likeBlog('Blog B', 5)
      await likeBlog('Blog C', 1)

      const blogs = await page.locator('.blog').all()
      const blogTexts = []
      for (const blog of blogs) {
        blogTexts.push(await blog.textContent())
      }

      expect(blogTexts[0]).toContain('Blog B')
      expect(blogTexts[1]).toContain('Blog A')
      expect(blogTexts[2]).toContain('Blog C')
    })
  })
})
