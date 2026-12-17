import {
	copyFileSync,
	cpSync,
	mkdtempSync,
	readFileSync,
	rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Window } from 'happy-dom';
import { describe, expect, it } from 'vitest';
import { buildPages } from '../scripts/build-pages.js';

function readPage(name) {
	const window = new Window({
		settings: {
			disableCSSFileLoading: true,
			disableJavaScriptFileLoading: true,
			disableJavaScriptEvaluation: true,
			handleDisabledFileLoadingAsSuccess: true,
		},
	});
	return new window.DOMParser().parseFromString(
		readFileSync(`demo/${name}`, 'utf8'),
		'text/html',
	);
}

describe('authored demo destinations', () => {
	it('stages the indirectly imported animation module with its original bytes', async () => {
		const fixture = mkdtempSync(join(tmpdir(), 'fieldset-pages-'));
		try {
			for (const file of [
				'package.json',
				'README.md',
				'LICENSE',
				'index.js',
				'define.js',
				'form-fieldset-progress.js',
				'form-fieldset-progress.css',
				'custom-elements.json',
			])
				copyFileSync(file, join(fixture, file));
			for (const directory of ['demo', 'examples'])
				cpSync(directory, join(fixture, directory), {
					recursive: true,
				});
			const site = await buildPages({ cwd: fixture });
			expect(
				readFileSync(
					join(site, 'examples/assets/transitions.js'),
					'utf8',
				),
			).toBe(readFileSync('examples/forms/transitions.js', 'utf8'));
		} finally {
			rmSync(fixture, { recursive: true, force: true });
		}
	});

	it('shows explicit animation initialization in the displayed integration', () => {
		const code = readPage('index.html').querySelector(
			'#section-transitions pre code',
		);
		expect(code.textContent).toMatch(
			/import\s*\{\s*mount\s*\}\s*from\s*['"][^'"]*transitions\.js['"]/,
		);
		expect(code.textContent).toContain('mount(document);');
	});

	it('highlights the CDN registration in the catalog and generated demo', () => {
		const catalog = JSON.parse(
			readFileSync('examples/catalog.json', 'utf8'),
		);
		const source = catalog.examples
			.find(({ id }) => id === 'esm-registration')
			.sources.find(({ file }) => file === 'register-esm.html');
		expect(source.marked).toMatch(/^<mark>[\s\S]*<\/mark>$/);
		const page = readPage('esm.html');
		const registration = page.querySelector('#esm-registration pre code');
		expect(registration.textContent).toContain(source.code);
		const importLine = source.code
			.split('\n')
			.find((line) => line.includes('import {'));
		expect(
			Array.from(registration.querySelectorAll('mark')).some((mark) =>
				mark.textContent.includes(importLine),
			),
		).toBe(true);
	});

	it('catalogs every authored page and preserves the public native fallback and runtime styles', () => {
		const catalog = JSON.parse(
			readFileSync('examples/catalog.json', 'utf8'),
		);
		expect(catalog.styles).toContain(
			readFileSync('form-fieldset-progress.css', 'utf8').trim(),
		);
		expect(
			catalog.examples.find(({ id }) => id === 'native-fallback'),
		).toMatchObject({
			documentPath: 'no-script.html',
			storybook: false,
		});
		for (const name of ['index.html', 'esm.html', 'shared-labels.html']) {
			for (const pair of readPage(name).querySelectorAll(
				'.code-demo-pair',
			)) {
				const id = pair.closest('.demo-example, .demo-section').id;
				expect(
					catalog.examples.some((example) => example.id === id),
					id,
				).toBe(true);
			}
		}
		for (const id of [
			'shared-defaults',
			'instance-override',
			'refresh-wording',
			'section-transitions',
		])
			expect(
				catalog.examples.find((example) => example.id === id)
					?.storybook,
				id,
			).toBe(false);
	});

	it.each(['index.html', 'esm.html'])(
		'%s gives each code/live example its own named destination',
		(name) => {
			const page = readPage(name);
			const ids = Array.from(
				page.querySelectorAll('[id]'),
				(node) => node.id,
			);
			expect(new Set(ids).size).toBe(ids.length);
			for (const pair of page.querySelectorAll('.code-demo-pair')) {
				const block = pair.closest('.demo-example, .demo-section');
				expect(block.id).toMatch(/^[a-z][a-z0-9-]+$/);
				expect(block.querySelector('h2, h3')).not.toBeNull();
				expect(block.querySelectorAll('.code-demo-pair')).toHaveLength(
					1,
				);
			}
		},
	);

	it('starts with two native steps and a submit control outside them', () => {
		const page = readPage('index.html');
		const form = page.querySelector('#basic form');
		expect(form.querySelectorAll(':scope > fieldset')).toHaveLength(2);
		expect(
			form.querySelectorAll('fieldset[hidden], fieldset[disabled]'),
		).toHaveLength(0);
		expect(
			form.querySelector('[type="submit"]').closest('fieldset'),
		).toBeNull();
	});

	it('keeps the embedded native form linkable and script-free', () => {
		const page = readPage('no-script.html');
		const dialog = page.querySelector('dialog[open]');
		expect(dialog.id).toBe('native-form');
		expect(dialog.querySelector('h1')).not.toBeNull();
		expect(page.querySelectorAll('script')).toHaveLength(0);
		expect(dialog.querySelectorAll('fieldset:not([hidden])')).toHaveLength(
			2,
		);
	});
});
