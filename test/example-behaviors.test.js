import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, expect, it, vi } from 'vitest';

const roots = [];
const cleanups = [];
const loadBehavior = (file = 'behavior.js') =>
	import(pathToFileURL(resolve(`examples/forms/${file}`)).href);

function example() {
	const root = document.createElement('section');
	root.innerHTML = `
		<form>
			<input name="name" value="Ada">
			<button type="submit">Send</button>
			<p role="status" data-result data-success="Nothing was sent."></p>
		</form>`;
	document.body.append(root);
	roots.push(root);
	return root;
}

afterEach(() => {
	for (const cleanup of cleanups.splice(0)) cleanup();
	for (const root of roots.splice(0)) root.remove();
});

it('keeps form feedback local and releases its submit and reset handlers', async () => {
	const first = example();
	const second = example();
	second.querySelector('[data-result]').hidden = true;
	const { mount } = await loadBehavior();
	const dispose = mount(first);
	cleanups.push(dispose, mount(second));
	const submit = (root) =>
		root
			.querySelector('form')
			.dispatchEvent(
				new Event('submit', { bubbles: true, cancelable: true }),
			);
	expect(submit(first)).toBe(false);
	expect(first.querySelector('[data-result]').textContent).toBe(
		'Nothing was sent.',
	);
	expect(second.querySelector('[data-result]').textContent).toBe('');
	expect(first.querySelector('input').value).toBe('Ada');
	submit(second);
	expect(second.querySelector('[data-result]').hidden).toBe(false);
	first.querySelector('form').reset();
	expect(first.querySelector('[data-result]').textContent).toBe('');
	expect(second.querySelector('[data-result]').textContent).toBe(
		'Nothing was sent.',
	);
	dispose();
	expect(submit(first)).toBe(true);
	first.querySelector('[data-result]').textContent = 'Retain this feedback.';
	first.querySelector('form').reset();
	expect(first.querySelector('[data-result]').textContent).toBe(
		'Retain this feedback.',
	);
	cleanups.push(mount(first));
	expect(submit(first)).toBe(false);
});

it('reports an already-failed setup and repairs it without losing entered values', async () => {
	const root = example();
	const form = root.querySelector('form');
	const contact = document.createElement('fieldset');
	contact.innerHTML = '<legend>Contact</legend>';
	contact.append(form.querySelector('input'));
	const notes = document.createElement('fieldset');
	notes.innerHTML =
		'<legend>Notes</legend><textarea name="notes"></textarea>';
	form.prepend(contact, notes);
	const host = document.createElement('form-fieldset-progress');
	host.id = 'failure';
	host.setAttribute('next-ref', 'missing');
	form.remove();
	host.append(form);
	root.prepend(host);
	await Promise.resolve();
	expect(host.state).toBe('error');
	const refresh = vi.spyOn(host, 'refresh');
	cleanups.push(() => refresh.mockRestore());
	const status = document.createElement('p');
	status.id = 'setup-error';
	status.dataset.unavailableMessage =
		'Enhancement unavailable. The native form is usable.';
	status.dataset.repairedMessage =
		'Configuration repaired. Section navigation is ready.';
	const repair = document.createElement('button');
	repair.id = 'repair';
	repair.type = 'button';
	root.append(status, repair);
	const { mount } = await loadBehavior('recovery.js');
	const dispose = mount(root);
	cleanups.push(dispose);
	expect(status.textContent).toBe(status.dataset.unavailableMessage);
	repair.click();
	expect(host.hasAttribute('next-ref')).toBe(false);
	expect(host.state).toBe('ready');
	expect(refresh).toHaveBeenCalled();
	const calls = refresh.mock.calls.length;
	expect(status.textContent).toBe(status.dataset.repairedMessage);
	expect(form.querySelector('input').value).toBe('Ada');
	dispose();
	repair.click();
	expect(refresh).toHaveBeenCalledTimes(calls);
});

it('retains the configuration and entered values when Repair precedes registration', async () => {
	const root = document.createElement('section');
	root.innerHTML = `
		<pending-fieldset-progress id="failure" next-ref="missing">
			<form>
				<input name="name" value="Ada">
				<p data-result data-success="Nothing was sent."></p>
			</form>
		</pending-fieldset-progress>
		<p id="setup-error"
			data-unavailable-message="The native form remains usable."
			data-repaired-message="Ready."></p>
		<button type="button" id="repair">Repair</button>`;
	document.body.append(root);
	roots.push(root);
	const input = root.querySelector('input');
	input.value = 'Grace';
	const { mount } = await loadBehavior('recovery.js');
	cleanups.push(mount(root));
	root.querySelector('#repair').click();
	expect(root.querySelector('#failure').getAttribute('next-ref')).toBe(
		'missing',
	);
	expect(root.querySelector('#setup-error').textContent).toBe(
		'The native form remains usable.',
	);
	expect(input.value).toBe('Grace');
});

it('releases form feedback and prevents late animation setup after disposal', async () => {
	const root = example();
	const form = root.querySelector('form');
	const host = document.createElement('div');
	host.id = 'animated';
	host.append(form);
	const option = document.createElement('label');
	option.innerHTML = '<input id="enable-transitions" type="checkbox">';
	root.append(option, host);
	const { mountAnimated } = await loadBehavior();
	const dispose = mountAnimated(root);
	cleanups.push(dispose);
	const submit = () =>
		form.dispatchEvent(
			new Event('submit', { bubbles: true, cancelable: true }),
		);
	expect(submit()).toBe(false);
	expect(form.querySelector('[data-result]').textContent).toBe(
		'Nothing was sent.',
	);
	dispose();
	expect(submit()).toBe(true);
	await vi.dynamicImportSettled();
	expect(option.hidden).toBe(false);
});
