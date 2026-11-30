const result = document.querySelector('#label-refresh-result');
const hosts = Array.from(document.querySelectorAll('form-fieldset-progress'));

document.addEventListener('form-fieldset-progress:error', (event) => {
	result.textContent = result.dataset.failure;
	console.error('Form label update failed:', event.detail.error);
});

for (const form of document.querySelectorAll('form')) {
	form.addEventListener('submit', (event) => {
		if (event.defaultPrevented) return;
		event.preventDefault();
		const status = form.querySelector('[data-result]');
		status.textContent = status.dataset.success;
	});
}

try {
	await import('../define.js');
	if (hosts.every((host) => host.state === 'ready'))
		document.querySelector('#label-refresh-controls').hidden = false;
	else result.textContent = result.dataset.failure;
} catch (error) {
	result.textContent = result.dataset.failure;
	console.error('Form enhancement could not load:', error);
}

document.querySelector('#shorter-labels').addEventListener('click', () => {
	const script = document.querySelector(
		'[data-form-fieldset-progress-config]',
	);
	try {
		const labels = JSON.parse(script.textContent);
		labels['review-label'] = 'Your answers';
		labels['review-empty-label'] = 'No answer';
		script.textContent = JSON.stringify(labels);
		const updated = hosts
			.map((element) => element.refreshLabels())
			.every(Boolean);
		result.textContent = updated
			? result.dataset.success
			: result.dataset.failure;
	} catch (error) {
		result.textContent = result.dataset.failure;
		console.error('Shared label configuration could not update:', error);
	}
});
