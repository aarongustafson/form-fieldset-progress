import { test, expect } from './fixtures.js';

test('component-only demo checks never request the optional code CDN', async ({
	page,
}) => {
	const requests = [];
	await page.route(
		'https://cdn.jsdelivr.net/npm/microlighter@2.2.0/dist/**',
		(route) => {
			requests.push(route.request().url());
			return route.abort();
		},
	);
	await page.goto('/demo/');
	await expect(page.locator('#basic')).toHaveJSProperty('state', 'ready');
	expect(requests).toEqual([]);
});

test('optional animation loading does not delay form enhancement or setup feedback', async ({
	page,
}) => {
	let release;
	const blocked = new Promise((resolve) => {
		release = resolve;
	});
	await page.route('**/examples/assets/transitions.js', async (route) => {
		await blocked;
		await route.continue();
	});
	await page.goto('/demo/', { waitUntil: 'commit' });
	try {
		await expect(page.locator('#basic')).toHaveJSProperty('state', 'ready');
		await expect(page.locator('#animated')).toHaveJSProperty(
			'state',
			'ready',
		);
		await expect(
			page.locator('#basic form > fieldset:not([hidden])'),
		).toHaveCount(1);
		await expect(
			page.locator('#basic [data-fieldset-progress-next]'),
		).toBeVisible();
		await expect(page.locator('#setup-error')).toContainText(
			'Enhancement unavailable',
		);
	} finally {
		release();
		await page.waitForLoadState('load');
	}
});

test('slow core loading preserves visible native fields and entered answers', async ({
	page,
}) => {
	let release;
	const blocked = new Promise((resolve) => {
		release = resolve;
	});
	await page.route('**/form-fieldset-progress.js', async (route) => {
		await blocked;
		await route.continue();
	});
	await page.goto('/demo/', { waitUntil: 'commit' });
	const example = page.locator('#basic');
	try {
		await expect(
			example.getByRole('group', {
				name: 'Contact details',
				exact: true,
			}),
		).toBeVisible();
		await expect(
			example.getByRole('group', {
				name: 'Delivery address',
				exact: true,
			}),
		).toBeVisible();
		await expect(
			example.getByRole('textbox', { name: 'Delivery notes (optional)' }),
		).toBeVisible();
		await expect(
			example.getByRole('button', {
				name: 'Send application',
				exact: true,
			}),
		).toBeVisible();
		await expect(
			example.locator('[data-fieldset-progress-navigation]'),
		).toHaveCount(0);
		await example
			.getByRole('textbox', { name: 'Your name', exact: true })
			.fill('Ada');
	} finally {
		release();
		await page.waitForLoadState('load');
	}
	await expect(example).toHaveJSProperty('state', 'ready');
	await expect(
		example.getByRole('textbox', { name: 'Your name', exact: true }),
	).toHaveValue('Ada');
});

test('failed core loading leaves the complete native form available', async ({
	page,
}) => {
	await page.route('**/form-fieldset-progress.js', (route) =>
		route.abort('failed'),
	);
	await page.goto('/demo/');
	const example = page.locator('#basic');
	for (const name of ['Contact details', 'Delivery address'])
		await expect(
			example.getByRole('group', { name, exact: true }),
		).toBeVisible();
	await expect(
		example.getByRole('textbox', { name: 'Delivery notes (optional)' }),
	).toBeVisible();
	await expect(
		example.getByRole('button', { name: 'Send application', exact: true }),
	).toBeVisible();
	await expect(
		example.locator('[data-fieldset-progress-navigation]'),
	).toHaveCount(0);
	await example
		.getByRole('textbox', { name: 'Your name', exact: true })
		.fill('Ada');
	await expect(
		example.getByRole('textbox', { name: 'Your name', exact: true }),
	).toHaveValue('Ada');
	await expect(page.locator('#animation-option')).toBeHidden();
});

for (const mode of ['delayed', 'failed']) {
	test(`${mode} registration keeps Repair safe without changing the configuration`, async ({
		page,
	}) => {
		const errors = [];
		page.on('pageerror', (error) => errors.push(error.message));
		let release;
		const blocked = new Promise((resolve) => {
			release = resolve;
		});
		await page.route('**/form-fieldset-progress.js', async (route) => {
			if (mode === 'failed') return route.abort('failed');
			await blocked;
			await route.fallback();
		});
		await page.goto('/demo/', { waitUntil: 'commit' });
		const host = page.locator('#failure');
		const status = page.locator('#setup-error');
		const repair = page.getByRole('button', {
			name: 'Repair configuration',
			exact: true,
		});
		try {
			await expect(status).toContainText('Enhancement unavailable');
			await repair.focus();
			await repair.press('Enter');
			await expect(host).toHaveAttribute('next-ref', 'missing');
			await expect(status).toContainText('Enhancement unavailable');
			await expect(repair).toBeFocused();
		} finally {
			release();
			await page.waitForLoadState('load');
		}
		if (mode === 'delayed') {
			await expect(host).toHaveJSProperty('state', 'error');
			await repair.click();
			await expect(host).toHaveJSProperty('state', 'ready');
			await expect(status).toContainText('Configuration repaired');
		}
		expect(errors).toEqual(
			mode === 'failed'
				? [
						expect.stringMatching(
							/^(Failed to fetch dynamically imported module:|error loading dynamically imported module:|Importing a module script failed\.$)/,
						),
					]
				: [],
		);
	});
}

for (const mode of ['delayed', 'failed']) {
	test(`${mode} animation loading keeps demo submission local`, async ({
		page,
	}) => {
		const submissions = [];
		const errors = [];
		page.on('pageerror', (error) => errors.push(error.message));
		let release;
		const blocked = new Promise((resolve) => {
			release = resolve;
		});
		await page.route('**/examples/assets/transitions.js', async (route) => {
			if (mode === 'failed') return route.abort('failed');
			await blocked;
			await route.fallback();
		});
		await page.route('**/delivery', (route) => {
			submissions.push(route.request().method());
			return route.fulfill({
				contentType: 'text/html',
				body: '<h1>Unexpected demo submission</h1>',
			});
		});
		const animationRequested = page.waitForRequest(
			'**/examples/assets/transitions.js',
		);
		await page.goto('/demo/', { waitUntil: 'commit' });
		const host = page.locator('#animated');
		try {
			await animationRequested;
			await expect(host).toHaveJSProperty('state', 'ready');
			await host
				.getByLabel('Email', { exact: true })
				.fill('ada@example.test');
			await host.locator('[data-fieldset-progress-next]').click();
			await host.getByLabel('City', { exact: true }).fill('Testville');
			await host.locator('[data-fieldset-progress-next]').click();
			await host
				.getByRole('button', { name: 'Send', exact: true })
				.click();
			expect(submissions).toEqual([]);
			await expect(host.locator('[data-result]')).toHaveText(
				'Demo complete. No data was sent.',
			);
			await expect(page).toHaveURL(/\/demo\/?$/);
			expect(errors).toEqual([]);
		} finally {
			release();
			await page.waitForLoadState('load');
		}
	});
}
