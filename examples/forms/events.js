import { mount as mountForms } from './behavior.js';

export function mount(root) {
	const host = root.querySelector('#events');
	const output = root.querySelector('#section-event');
	if (!host || !output)
		throw new Error('Provide the section-change example and its output.');
	const disposeForms = mountForms(root);
	const controller = new AbortController();
	host.addEventListener(
		'form-fieldset-progress:change',
		({ detail }) => {
			output.textContent = JSON.stringify(
				{
					previousIndex: detail.previousIndex,
					stepIndex: detail.stepIndex,
					stepCount: detail.stepCount,
					fieldset: detail.fieldset.id,
				},
				null,
				2,
			);
		},
		{ signal: controller.signal },
	);
	return () => {
		controller.abort();
		disposeForms();
	};
}
