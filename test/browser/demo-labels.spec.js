import { test, expect } from '@playwright/test';
import { serveDemo } from './demo-fixture.js';

test('translated code blocks expose names in their own language', async ({
	page,
}) => {
	await serveDemo(page);
	await page.goto('http://code-demo.test/demo/index.html');
	for (const [section, name] of [
		['translated-controls', 'Code des commandes en français'],
		['arabic-navigation', 'شيفرة التنقل من اليمين إلى اليسار'],
	]) {
		const code = page.locator(`#${section} pre`);
		await code.focus();
		await expect(code).toBeFocused();
		await expect(code).toHaveAccessibleName(name);
	}
});

test('switching demo tabs preserves the active form and its entered values', async ({
	page,
}) => {
	await serveDemo(page, { tabs: true });
	await page.goto('http://code-demo.test/demo/index.html');
	const pair = page.locator('#getting-started .code-demo-pair');
	await expect(
		pair.locator(':scope > tabbed-interface[data-demo-tabs]'),
	).toHaveCount(1);
	await pair.getByRole('tab', { name: 'Live example', exact: true }).click();
	const host = page.locator('#basic');
	await host.locator('[name=name]').fill('Ada');
	await host.locator('[name=email]').fill('ada@example.com');
	await host.locator('[data-fieldset-progress-next]').click();
	await expect(host.locator('[name=city]')).toBeFocused();
	const button = await host
		.locator('[data-fieldset-progress-previous]')
		.elementHandle();
	const toggle = page.locator('#demo-tabs-controls button');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	expect(await host.evaluate((element) => element.stepIndex)).toBe(1);
	expect(
		await host
			.locator('[data-fieldset-progress-previous]')
			.evaluate((element, original) => element === original, button),
	).toBe(true);
	await expect(host.locator('[name=name]')).toHaveValue('Ada');
	await expect(host.locator('[name=email]')).toHaveValue('ada@example.com');
	await expect(host.locator('[name=city]')).toBeVisible();
});

test('shared demo refreshes wording for both forms without restarting review or changing overrides', async ({
	page,
}) => {
	await serveDemo(page);
	await page.goto('http://code-demo.test/demo/shared-labels.html');
	const first = page.locator('#shared-application');
	const second = page.locator('#shared-delivery');
	await expect(first.locator('[data-fieldset-progress-next]')).toHaveText(
		'Continue to Preferences',
	);
	await expect(second.locator('[data-fieldset-progress-next]')).toHaveText(
		'Next delivery step',
	);
	await first.locator('[name=name]').fill('Ada');
	await first.locator('[data-fieldset-progress-next]').click();
	await first.locator('[data-fieldset-progress-next]').click();
	const entry = await first
		.locator('[data-fieldset-progress-review] > div')
		.first()
		.elementHandle();
	await page
		.getByRole('button', { name: 'Use shorter wording', exact: true })
		.click();
	await expect(
		first.locator('[data-fieldset-progress-review-title]'),
	).toHaveText('Your answers');
	await expect(
		first.locator('[data-fieldset-progress-review] dd').nth(1),
	).toHaveText('No answer');
	expect(await first.evaluate((element) => element.stepIndex)).toBe(2);
	expect(
		await first
			.locator('[data-fieldset-progress-review] > div')
			.first()
			.evaluate((element, original) => element === original, entry),
	).toBe(true);
	await expect(second.locator('[data-fieldset-progress-next]')).toHaveText(
		'Next delivery step',
	);
	await expect(page.locator('#label-refresh-result')).toHaveText(
		'Labels updated. Your current sections and answers are unchanged.',
	);
	await expect(first.locator('[name=name]')).toHaveValue('Ada');
});

test('shared demo retains native forms without JavaScript', async ({
	browser,
}) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await serveDemo(page);
		await page.goto('http://code-demo.test/demo/shared-labels.html');
		await expect(page.locator('form-fieldset-progress')).toHaveCount(2);
		for (const form of await page.locator('form').all()) {
			for (const fieldset of await form
				.locator(':scope > fieldset')
				.all())
				await expect(fieldset).toBeVisible();
			await expect(form.locator('[type=submit]')).toBeVisible();
		}
		await expect(page.locator('#label-refresh-controls')).toBeHidden();
		await expect(page.locator('#demo-tabs-controls')).toBeHidden();
	} finally {
		await context.close();
	}
});
