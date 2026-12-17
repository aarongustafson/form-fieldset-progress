import { mount as mountForms } from './behavior.js';

export function mount(root) {
	const host = root.querySelector('#animated');
	const toggle = root.querySelector('#enable-transitions');
	if (!host || !toggle)
		throw new Error(
			'Provide the section animation example and its toggle.',
		);
	const document = root.ownerDocument ?? root;
	const view = document.defaultView;
	const motion = view.matchMedia('(prefers-reduced-motion: no-preference)');
	const disposeForms = mountForms(root);
	const controller = new AbortController();
	const { signal } = controller;
	const option = toggle.closest('label');
	const initiallyHidden = option.hidden;
	let active = null;
	let updating = false;

	function updateAvailability() {
		option.hidden =
			host.state !== 'ready' ||
			typeof document.startViewTransition !== 'function';
	}

	function cancelTransition() {
		if (!active) return;
		// Skipping animation does not cancel its pending update callback.
		active.canceled = true;
		active.transition.skipTransition();
		active = null;
		delete document.documentElement.dataset.sectionTransition;
	}

	updateAvailability();
	host.addEventListener(
		'form-fieldset-progress:beforechange',
		(event) => {
			if (updating || event.defaultPrevented) return;
			if (active) {
				cancelTransition();
				return;
			}
			if (
				!toggle.checked ||
				!motion.matches ||
				typeof document.startViewTransition !== 'function'
			)
				return;
			event.preventDefault();
			const { stepIndex, previousIndex } = event.detail;
			const forward = stepIndex > previousIndex;
			const rtl = view.getComputedStyle(host).direction === 'rtl';
			document.documentElement.dataset.sectionTransition =
				forward !== rtl ? 'forward' : 'backward';
			const pending = { canceled: false, transition: null };
			pending.transition = document.startViewTransition(() => {
				if (
					pending.canceled ||
					!host.isConnected ||
					host.state !== 'ready'
				)
					return;
				updating = true;
				try {
					host.goTo(stepIndex);
				} finally {
					updating = false;
				}
			});
			active = pending;
			const finish = () => {
				if (active !== pending) return;
				active = null;
				delete document.documentElement.dataset.sectionTransition;
			};
			pending.transition.ready.catch((error) => {
				if (error.name !== 'AbortError')
					console.error('Section animation unavailable:', error);
			});
			pending.transition.finished.then(finish, (error) => {
				finish();
				console.error('Section transition failed:', error);
			});
		},
		{ signal },
	);
	toggle.addEventListener('change', cancelTransition, { signal });
	for (const type of ['ready', 'error'])
		host.addEventListener(
			`form-fieldset-progress:${type}`,
			() => {
				cancelTransition();
				updateAvailability();
			},
			{ signal },
		);
	const form = host.querySelector('form');
	form.addEventListener('reset', cancelTransition, { signal });
	form.addEventListener('invalid', cancelTransition, {
		capture: true,
		signal,
	});
	return () => {
		cancelTransition();
		controller.abort();
		disposeForms();
		option.hidden = initiallyHidden;
	};
}
