export function mount(root) {
	const forms = Array.from(root.querySelectorAll('form'), (form) => {
		const result = form.querySelector('[data-result]');
		if (!result?.dataset.success)
			throw new Error(
				'Provide an authored success message for each demo form.',
			);
		return { form, result };
	});
	const controller = new AbortController();
	const { signal } = controller;
	for (const { form, result } of forms) {
		form.addEventListener(
			'submit',
			(event) => {
				if (event.defaultPrevented) return;
				event.preventDefault();
				result.textContent = result.dataset.success;
				result.hidden = false;
			},
			{ signal },
		);
		form.addEventListener(
			'reset',
			() => {
				result.textContent = '';
			},
			{ signal },
		);
	}
	return () => controller.abort();
}

export function mountAnimated(root) {
	const disposeForms = mount(root);
	let disposeAnimations;
	let disposed = false;
	import('../assets/transitions.js')
		.then(({ mount: mountAnimations }) => {
			if (!disposed) disposeAnimations = mountAnimations(root);
		})
		.catch((error) => {
			console.error('Section animation unavailable:', error);
		});
	return () => {
		disposed = true;
		disposeAnimations?.();
		disposeForms();
	};
}
