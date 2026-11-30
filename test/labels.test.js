import { afterEach, it, expect, vi } from 'vitest';
import { FormFieldsetProgressElement } from '../index.js';

const tick = () => new Promise((resolve) => queueMicrotask(resolve));

function shared(value) {
	const script = document.createElement('script');
	script.type = 'application/json';
	script.setAttribute('data-form-fieldset-progress-config', '');
	script.textContent = JSON.stringify(value);
	document.body.append(script);
	return script;
}

async function fixture(attributes = '') {
	const host = document.createElement('form-fieldset-progress');
	host.innerHTML = `<form><fieldset><legend>Contact</legend><input name="name" value="Ada"></fieldset>
		<fieldset><legend>Address</legend><input name="city" value="London"></fieldset>
		<button type="submit">Send</button></form>`;
	if (attributes) host.setAttribute('next-label', attributes);
	document.body.append(host);
	await tick();
	return host;
}

afterEach(() => {
	document.body.replaceChildren();
	vi.restoreAllMocks();
});

it('resolves shared labels per key with instance overrides and native accessible names', async () => {
	shared({
		'next-label': 'Continue to {legend}',
		'previous-label': 'Return',
	});
	const first = await fixture();
	const second = await fixture('Proceed');
	expect(
		first.querySelector('[data-fieldset-progress-next]').textContent,
	).toBe('Continue to Address');
	expect(
		first
			.querySelector('[data-fieldset-progress-next]')
			.hasAttribute('aria-label'),
	).toBe(false);
	expect(
		second.querySelector('[data-fieldset-progress-next]').textContent,
	).toBe('Proceed');
	expect(first.querySelector('progress').labels[0].textContent).toBe(
		'Step 1 of 2: Contact',
	);
	first.nextAriaLabel = '';
	expect(first.getAttribute('next-aria-label')).toBe('');
	expect(first.nextLabel).toBe(null);
	first.nextLabel = 'Only this form';
	expect(first.getAttribute('next-label')).toBe('Only this form');
	first.nextLabel = undefined;
	expect(first.nextLabel).toBe(null);
	expect(
		first.querySelector('[data-fieldset-progress-next]').textContent,
	).toBe('Continue to Address');
});

it('refreshes labels without rebuilding review, changing steps, focus, values, or navigation events', async () => {
	const script = shared({ 'progress-label': '{legend}: {current}/{total}' });
	const host = await fixture();
	host.setAttribute('review-panel', '');
	host.goTo(2);
	const review = host.querySelector('[data-fieldset-progress-review]');
	const entry = review.firstChild;
	const button = host.querySelector('[data-fieldset-progress-previous]');
	button.focus();
	const notified = vi.fn();
	for (const name of ['ready', 'change', 'beforechange'])
		host.addEventListener(`form-fieldset-progress:${name}`, notified);
	script.textContent = JSON.stringify({
		'previous-label': 'Retour {legend}',
		'progress-label': '{current} sur {total} : {legend}',
	});
	expect(host.refreshLabels()).toBe(true);
	expect(host.stepIndex).toBe(2);
	expect(host.querySelector('[data-fieldset-progress-review]')).toBe(review);
	expect(review.firstChild).toBe(entry);
	expect(document.activeElement).toBe(button);
	expect(host.querySelector('[name=name]').value).toBe('Ada');
	expect(host.querySelector('progress').labels[0].textContent).toBe(
		'3 sur 3 : Review',
	);
	expect(notified).not.toHaveBeenCalled();
});

it.each(
	[
		null,
		[],
		{ unknown: 'text' },
		{ 'next-label': '' },
		{ 'next-label': 42 },
		{ 'next-label': '{unknown}' },
		{ 'next-label': '{label}' },
		{ 'review-label': 'Out of scope' },
	].map((value) => [value]),
)('rejects invalid shared data atomically and recovers: %j', async (value) => {
	const script = shared({ 'next-label': 'Working' });
	const host = await fixture();
	const button = host.querySelector('[data-fieldset-progress-next]');
	const error = vi.fn();
	host.addEventListener('form-fieldset-progress:error', error);
	script.textContent = JSON.stringify(value);
	expect(host.refreshLabels()).toBe(false);
	expect(host.state).toBe('ready');
	expect(button.textContent).toBe('Working');
	expect(error).toHaveBeenCalledOnce();
	script.textContent = '{"next-label":"Recovered"}';
	expect(host.refreshLabels()).toBe(true);
	expect(button.textContent).toBe('Recovered');
});

it('retains the native form on invalid initial configuration and never interprets token data as HTML', async () => {
	const script = shared({ 'next-label': false });
	const host = await fixture();
	expect(host.state).toBe('error');
	expect(host.querySelector('fieldset[hidden]')).toBe(null);
	script.textContent = '{"next-label":"<b>{legend}</b>"}';
	expect(host.refresh()).toBe(true);
	expect(
		host.querySelector('[data-fieldset-progress-next]').textContent,
	).toBe('<b>Address</b>');
	expect(host.querySelector('[data-fieldset-progress-next] b')).toBe(null);
	host.remove();
	expect(host.refreshLabels()).toBe(false);
});

it('does not retry rejected labels when validation is toggled', async () => {
	const script = shared({ 'previous-label': 'Working' });
	const host = await fixture();
	host.goTo(1);
	const button = host.querySelector('[data-fieldset-progress-previous]');
	button.focus();
	const error = vi.fn();
	const ready = vi.fn();
	host.addEventListener('form-fieldset-progress:error', error);
	host.addEventListener('form-fieldset-progress:ready', ready);
	script.textContent = '{';
	expect(host.refreshLabels()).toBe(false);
	for (const enabled of [true, false]) {
		host.toggleAttribute('no-validation', enabled);
		expect(host.state).toBe('ready');
		expect(host.stepIndex).toBe(1);
		expect(host.querySelector('[data-fieldset-progress-previous]')).toBe(
			button,
		);
		expect(button.textContent).toBe('Working');
		expect(document.activeElement).toBe(button);
	}
	expect(error).toHaveBeenCalledOnce();
	expect(ready).not.toHaveBeenCalled();
	script.textContent = '{"previous-label":"Recovered"}';
	expect(host.refreshLabels()).toBe(true);
	expect(button.textContent).toBe('Recovered');
});

it('validates script shape, duplicate markers and JSON before caching configuration', async () => {
	const script = shared({ 'next-label': 'Working' });
	const host = await fixture();
	for (const [name, value] of [
		['type', 'text/plain'],
		['src', '/data.json'],
		['data-form-fieldset-progress-config', 'scope'],
	]) {
		script.setAttribute(name, value);
		expect(host.refreshLabels()).toBe(false);
		script.removeAttribute(name);
		script.type = 'application/json';
		script.setAttribute('data-form-fieldset-progress-config', '');
	}
	const duplicate = shared({});
	expect(host.refreshLabels()).toBe(false);
	duplicate.remove();
	script.textContent = '{';
	expect(host.refreshLabels()).toBe(false);
	script.textContent = '{}';
	expect(host.refreshLabels()).toBe(true);
});

it('replays label properties assigned before definition', async () => {
	const host = document.createElement('late-fieldset-labels');
	host.innerHTML =
		'<form><fieldset><legend>First</legend></fieldset><fieldset><legend>Second</legend></fieldset><button type="submit">Send</button></form>';
	host.nextLabel = 'Before definition';
	document.body.append(host);
	customElements.define(
		'late-fieldset-labels',
		class extends FormFieldsetProgressElement {},
	);
	await tick();
	expect(Object.hasOwn(host, 'nextLabel')).toBe(false);
	expect(host.getAttribute('next-label')).toBe('Before definition');
	expect(
		host.querySelector('[data-fieldset-progress-next]').textContent,
	).toBe('Before definition');
});
