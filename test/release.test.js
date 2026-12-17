import { execFileSync } from 'node:child_process';
import {
	copyFileSync,
	cpSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

let fixture;

function createFixture(pkg, registration) {
	fixture = mkdtempSync(join(resolve('.'), '.release-fixture-'));
	const root = join(fixture, 'component');
	mkdirSync(join(root, 'scripts'), { recursive: true });
	mkdirSync(join(root, 'demo'));
	copyFileSync(
		resolve('scripts/update-demo-versions.js'),
		join(root, 'scripts/update-demo-versions.js'),
	);
	copyFileSync(
		resolve('scripts/build-examples.js'),
		join(root, 'scripts/build-examples.js'),
	);
	cpSync(resolve('examples'), join(root, 'examples'), { recursive: true });
	for (const file of [
		'index.js',
		'define.js',
		'form-fieldset-progress.js',
		'form-fieldset-progress.css',
		'custom-elements.json',
	])
		copyFileSync(resolve(file), join(root, file));
	writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
	writeFileSync(join(root, 'examples/forms/register-esm.html'), registration);
	execFileSync(process.execPath, ['scripts/build-examples.js'], {
		cwd: root,
		stdio: 'pipe',
	});
	return root;
}

afterEach(() => {
	if (fixture) rmSync(fixture, { recursive: true, force: true });
	fixture = undefined;
});

describe('template release automation', () => {
	it('preserves the version and postversion hooks with their supporting files', () => {
		const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
		expect(pkg.scripts.version).toBe(
			'node scripts/update-demo-versions.js && npm run examples:build -- --stage && git add examples/forms/register-esm.html',
		);
		expect(pkg.scripts.postversion).toBe('git push --follow-tags');
		const demo = readFileSync('demo/esm.html', 'utf8');
		expect(demo).toContain(
			`https://esm.sh/${pkg.name}@${pkg.version}/form-fieldset-progress.js`,
		);
		expect(demo).not.toContain('COMPONENT-NAME');
	});

	it('updates authored CDN URLs without changing unrelated content, generated output, or the package version', () => {
		const pkg = {
			name: '@aarongustafson/form-fieldset-progress',
			version: '0.2.0',
			type: 'module',
		};
		const demo = [
			'<script',
			'  type="module"',
			'  src="https://esm.sh/@aarongustafson/form-fieldset-progress@0.0.1/form-fieldset-progress.js?bundle&target=es2022"></script>',
			'<link',
			'  rel="stylesheet"',
			'  href="https://esm.sh/@aarongustafson/form-fieldset-progress@0.1.0/form-fieldset-progress.css"',
			'>',
			'<!--',
			'https://esm.sh/@aarongustafson/other-component@0.0.1/define.js',
			'Keep this authored content. -->',
		].join('\n');
		const root = createFixture(pkg, demo);
		const generated = readFileSync(join(root, 'demo/esm.html'), 'utf8');
		execFileSync(
			process.execPath,
			[join(root, 'scripts/update-demo-versions.js')],
			{ cwd: root },
		);
		expect(
			readFileSync(
				join(root, 'examples/forms/register-esm.html'),
				'utf8',
			),
		).toBe(
			demo
				.replace('progress@0.0.1/', 'progress@0.2.0/')
				.replace('progress@0.1.0/', 'progress@0.2.0/'),
		);
		expect(readFileSync(join(root, 'demo/esm.html'), 'utf8')).toBe(
			generated,
		);
		expect(readFileSync(join(root, 'package.json'), 'utf8')).toBe(
			JSON.stringify(pkg),
		);
	});

	it('stages the updated demo and pushes the version commit and tag to an isolated local remote', () => {
		const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
		const root = createFixture(
			{
				name: pkg.name,
				version: '0.0.1',
				type: 'module',
				scripts: {
					version: pkg.scripts.version,
					postversion: pkg.scripts.postversion,
					'examples:build': pkg.scripts['examples:build'],
				},
			},
			readFileSync('examples/forms/register-esm.html', 'utf8').replaceAll(
				`${pkg.name}@${pkg.version}/`,
				`${pkg.name}@0.0.1/`,
			),
		);
		const git = (...args) =>
			execFileSync('git', args, {
				cwd: root,
				encoding: 'utf8',
				stdio: 'pipe',
			}).trim();
		git('init', '--initial-branch=main');
		git('config', 'user.name', 'Release test');
		git('config', 'user.email', 'release-test@example.invalid');
		git('config', 'commit.gpgsign', 'false');
		git('config', 'tag.gpgsign', 'false');
		const trailer =
			'Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>';
		git('add', '.');
		git('commit', '-m', 'Initial fixture', '-m', trailer);
		const remote = join(fixture, 'origin.git');
		git('init', '--bare', remote);
		git('remote', 'add', 'origin', remote);
		git('push', '--set-upstream', 'origin', 'main');
		execFileSync(
			'npm',
			[
				'version',
				'minor',
				'--sign-git-tag=false',
				'--message',
				`Release %s\n\n${trailer}`,
			],
			{ cwd: root, stdio: 'pipe' },
		);
		expect(
			JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
				.version,
		).toBe('0.1.0');
		expect(git('show', 'HEAD:demo/esm.html')).toContain(
			`${pkg.name}@0.1.0/form-fieldset-progress.js`,
		);
		expect(git('show', 'HEAD:examples/forms/register-esm.html')).toContain(
			`${pkg.name}@0.1.0/form-fieldset-progress.js`,
		);
		expect(
			JSON.parse(git('show', 'HEAD:examples/catalog.json')).component
				.version,
		).toBe('0.1.0');
		for (const file of [
			'demo/index.html',
			'demo/shared-labels.html',
			'demo/no-script.html',
			'demo/styles.css',
			'demo/example-behaviors.js',
			'examples/assets/transitions.js',
		])
			expect(git('show', `HEAD:${file}`)).not.toBe('');
		expect(git('status', '--porcelain')).toBe('');
		expect(
			git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0],
		).toBe(git('rev-parse', 'HEAD'));
		expect(
			git('ls-remote', 'origin', 'refs/tags/v0.1.0^{}').split(/\s/)[0],
		).toBe(git('rev-parse', 'HEAD'));
	});
});
