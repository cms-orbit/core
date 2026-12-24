import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

test('Mobile drawer is a modal dialog that locks page scroll and closes on Escape and backdrop', async () => {
    const server = await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-frontend/mobile-drawer',
        plugins: [react()],
        resolve: { alias: { '@inertiajs/react': fileURLToPath(new URL('./inertia-stub.ts', import.meta.url)) } },
        server: { host: '127.0.0.1', port: 0 },
    });
    await server.listen();
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tests/Frontend/mobile-drawer.html`);

        const dialog = page.getByRole('dialog');
        await dialog.waitFor();
        assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');

        assert.equal(await dialog.getAttribute('aria-modal'), 'true');

        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.querySelector('output')?.textContent === 'closed');
        assert.equal(await page.evaluate(() => document.body.style.overflow), '');

        await page.getByRole('button', { name: 'Open' }).click();
        await page.getByLabel('Close menu').dispatchEvent('click');
        await page.waitForFunction(() => document.querySelector('output')?.textContent === 'closed');
        assert.deepEqual(errors, []);
    } finally {
        await browser.close();
        await server.close();
    }
});
