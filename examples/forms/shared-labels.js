export function mount(root) {
	const document = root.ownerDocument ?? root;
	const hosts = Array.from(
		document.querySelectorAll('form-fieldset-progress'),
	);
	const result = root.querySelector('#label-refresh-result');
	const controls = root.querySelector('#label-refresh-controls');
	const button = root.querySelector('#shorter-labels');
	const script = document.querySelector(
		'[data-form-fieldset-progress-config]',
	);
	if (
		!hosts.length ||
		!script ||
		!result?.dataset.failure ||
		!result.dataset.success ||
		!controls ||
		!button?.dataset.reviewLabel ||
		!button.dataset.reviewEmptyLabel
	)
		throw new Error(
			'Provide the shared-label forms, controls, and authored messages.',
		);
	const controller = new AbortController();
	const { signal } = controller;
	const initiallyHidden = controls.hidden;
	const updateAvailability = () => {
		controls.hidden = !hosts.every((host) => host.state === 'ready');
		if (hosts.some((host) => host.state === 'error'))
			result.textContent = result.dataset.failure;
	};
	updateAvailability();
	document.addEventListener(
		'form-fieldset-progress:ready',
		updateAvailability,
		{ signal },
	);
	document.addEventListener(
		'form-fieldset-progress:error',
		(event) => {
			result.textContent = result.dataset.failure;
			console.error('Form label update failed:', event.detail.error);
		},
		{ signal },
	);
	button.addEventListener(
		'click',
		() => {
			try {
				const labels = JSON.parse(script.textContent);
				labels['review-label'] = button.dataset.reviewLabel;
				labels['review-empty-label'] = button.dataset.reviewEmptyLabel;
				script.textContent = JSON.stringify(labels);
				const updated = hosts
					.map((host) => host.refreshLabels())
					.every(Boolean);
				result.textContent = updated
					? result.dataset.success
					: result.dataset.failure;
			} catch (error) {
				result.textContent = result.dataset.failure;
				console.error(
					'Shared label configuration could not update:',
					error,
				);
			}
		},
		{ signal },
	);
	return () => {
		controller.abort();
		controls.hidden = initiallyHidden;
	};
}
