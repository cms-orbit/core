import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import { createServer } from 'vite';

test('Hydration preserves stored preferences, updates peer consumers, and keeps theme and validation state in sync', async () => {
    const server = await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-frontend/browser-preferences',
        plugins: [react()],
        resolve: { alias: { '@inertiajs/react': fileURLToPath(new URL('./inertia-stub.ts', import.meta.url)) } },
        server: { host: '127.0.0.1', port: 0 },
    });
    await server.listen();
    const browser = await chromium.launch();

    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
            if (message.type() === 'error') {
                errors.push(message.text());
            }
        });
        await page.addInitScript(() => {
            localStorage.setItem('orbit.fixture.one', 'persisted');
            localStorage.setItem('orbit.theme-mode', 'dark');
        });
        await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tests/Frontend/browser-preferences.html`);
        await page.waitForFunction(() => Array.from(document.querySelectorAll('output')).every((value) => value.textContent === 'persisted') && document.querySelectorAll('output').length === 2);
        assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), true);

        await page.getByRole('button', { name: 'Save preference' }).click();
        await page.waitForFunction(() => Array.from(document.querySelectorAll('output')).every((value) => value.textContent === 'updated'));
        assert.equal(await page.evaluate(() => localStorage.getItem('orbit.fixture.one')), 'updated');

        await page.getByRole('button', { name: 'Swap key' }).click();
        await page.waitForFunction(() => Array.from(document.querySelectorAll('output')).every((value) => value.textContent === 'default'));
        await page.getByRole('button', { name: 'Swap key' }).click();
        await page.waitForFunction(() => Array.from(document.querySelectorAll('output')).every((value) => value.textContent === 'updated'));
        await page.getByRole('button', { name: 'Toggle persistence' }).click();
        await page.waitForFunction(() => Array.from(document.querySelectorAll('output')).every((value) => value.textContent === 'default'));
        await page.getByRole('button', { name: 'Toggle persistence' }).click();
        await page.waitForFunction(() => Array.from(document.querySelectorAll('output')).every((value) => value.textContent === 'updated'));

        await page.getByRole('button', { name: 'Theme' }).click();
        await page.getByRole('button', { name: 'Light' }).click();
        await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
        assert.equal(await page.evaluate(() => localStorage.getItem('orbit.theme-mode')), 'light');

        assert.equal(await page.getByText('Field content').count(), 0);
        await page.getByRole('button', { name: 'Trigger validation error' }).click();
        await page.getByText('Field content').waitFor();
        assert.deepEqual(errors, []);
    } finally {
        await browser.close();
        await server.close();
    }
});
