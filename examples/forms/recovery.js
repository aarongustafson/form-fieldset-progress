import { mount as mountForms } from './behavior.js';

export function mount(root) {
	const host = root.querySelector('#failure');
	const status = root.querySelector('#setup-error');
	const repair = root.querySelector('#repair');
	if (
		!host ||
		!status?.dataset.unavailableMessage ||
		!status.dataset.repairedMessage ||
		!repair
	)
		throw new Error(
			'Provide the recovery example and its authored messages.',
		);
	const disposeForms = mountForms(root);
	const controller = new AbortController();
	const { signal } = controller;
	host.addEventListener(
		'form-fieldset-progress:error',
		(event) => {
			status.textContent = `${status.dataset.unavailableMessage} ${event.detail.error.message}`;
		},
		{ signal },
	);
	if (host.state === 'error' || typeof host.refresh !== 'function')
		status.textContent = status.dataset.unavailableMessage;
	repair.addEventListener(
		'click',
		() => {
			if (typeof host.refresh !== 'function') {
				status.textContent = status.dataset.unavailableMessage;
				return;
			}
			host.removeAttribute('next-ref');
			if (host.refresh())
				status.textContent = status.dataset.repairedMessage;
		},
		{ signal },
	);
	return () => {
		controller.abort();
		disposeForms();
	};
}
