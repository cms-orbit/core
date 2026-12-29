import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

test('Bulk actions post exactly the ticked, visible rows and honour confirmation', async () => {
    const server = await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-frontend/bulk-actions',
        plugins: [react()],
        resolve: { alias: { '@inertiajs/react': fileURLToPath(new URL('./inertia-stub.ts', import.meta.url)) } },
        server: { host: '127.0.0.1', port: 0 },
    });
    await server.listen();
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tests/Frontend/bulk-actions.html`);

        const boxes = page.getByRole('checkbox');
        const checked = () => boxes.evaluateAll(nodes => nodes.map(node => node.checked));
        const visits = () => page.evaluate(() => window.visits ?? []);
        const run = async name => {
            await page.getByRole('button', { name: 'Actions' }).click();
            await page.getByRole('button', { name, exact: true }).click();
        };

        await boxes.first().waitFor();
        assert.deepEqual(await checked(), [false, false, false]);

        await boxes.nth(0).click();
        await boxes.nth(2).click();
        await boxes.nth(0).click();
        await boxes.nth(1).click();
        assert.deepEqual(await checked(), [false, true, true]);

        await run('Publish');
        assert.deepEqual(await visits(), [{ url: '/publish', data: { _models: ['3', '2'] } }]);
        assert.deepEqual(await checked(), [false, false, false]);
        assert.equal(await page.getByRole('button', { name: 'Publish' }).count(), 0);

        // Ticked rows that leave the table must not be acted on.
        await boxes.nth(1).click();
        await boxes.nth(2).click();
        await page.getByRole('button', { name: 'Next page' }).click();
        await page.getByText('Record 5').waitFor();
        assert.deepEqual(await checked(), [true, false, false]);

        await run('Purge');
        await page.getByText('Purge the records?').waitFor();
        await page.getByRole('button', { name: 'Cancel' }).click();
        assert.equal((await visits()).length, 1);

        await run('Purge');
        await page.getByRole('button', { name: 'Confirm' }).click();
        await page.waitForFunction(() => window.visits.length === 2);
        assert.deepEqual((await visits())[1], { url: '/purge', data: { _models: ['3'] } });
        assert.deepEqual(errors, []);
    } finally {
        await browser.close();
        await server.close();
    }
});
