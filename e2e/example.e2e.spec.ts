import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import puppeteer from 'puppeteer';
import type { Browser, Page } from 'puppeteer';
import { createServer, ViteDevServer } from 'vite';
import path from 'path';

const PORT = 5174;

describe('Example App E2E', () => {
  let browser: Browser;
  let page: Page;
  let server: ViteDevServer;

  beforeAll(async () => {
    server = await createServer({
      root: path.resolve(__dirname, '../example'),
      server: {
        port: PORT,
        host: '127.0.0.1',
        strictPort: true,
      },
    });
    await server.listen();

    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0' });
  }, 60000);

  afterAll(async () => {
    await browser?.close();
    await server?.close();
  }, 60000);

  it('renders the example page', async () => {
    const title = await page.$eval('h1', (el) => el.textContent);
    expect(title).toContain('WebAuthn Helper');
  });

  it('shows unsupported banner in headless environment', async () => {
    const banner = await page.$('[data-testid="unsupported-banner"]');
    expect(banner).not.toBeNull();
  });

  it('has interactive controls', async () => {
    const inputs = await page.$$('[data-testid="username-input"], [data-testid="register-button"], [data-testid="authenticate-button"]');
    expect(inputs.length).toBe(3);
  });
});
