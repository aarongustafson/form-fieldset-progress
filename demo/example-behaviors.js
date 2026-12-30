const mounts = [];
const root0 = document
	.getElementById('getting-started')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root0) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount0 }) => {
				if (root0.isConnected) mount0(root0);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'getting-started',
					error,
				),
			),
	);
}
const root1 = document
	.getElementById('single-section')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root1) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount1 }) => {
				if (root1.isConnected) mount1(root1);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'single-section',
					error,
				),
			),
	);
}
const root2 = document
	.getElementById('short-button-labels')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root2) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount2 }) => {
				if (root2.isConnected) mount2(root2);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'short-button-labels',
					error,
				),
			),
	);
}
const root3 = document
	.getElementById('destination-button-labels')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root3) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount3 }) => {
				if (root3.isConnected) mount3(root3);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'destination-button-labels',
					error,
				),
			),
	);
}
const root4 = document
	.getElementById('custom-layout')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root4) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount4 }) => {
				if (root4.isConnected) mount4(root4);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'custom-layout',
					error,
				),
			),
	);
}
const root5 = document
	.getElementById('translated-controls')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root5) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount5 }) => {
				if (root5.isConnected) mount5(root5);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'translated-controls',
					error,
				),
			),
	);
}
const root6 = document
	.getElementById('arabic-navigation')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root6) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount6 }) => {
				if (root6.isConnected) mount6(root6);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'arabic-navigation',
					error,
				),
			),
	);
}
const root7 = document
	.getElementById('generated-review-example')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root7) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount7 }) => {
				if (root7.isConnected) mount7(root7);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'generated-review-example',
					error,
				),
			),
	);
}
const root8 = document
	.getElementById('authored-review-example')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root8) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount8 }) => {
				if (root8.isConnected) mount8(root8);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'authored-review-example',
					error,
				),
			),
	);
}
const root9 = document
	.getElementById('section-events')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root9) {
	mounts.push(
		import('../examples/forms/events.js')
			.then(({ mount: mount9 }) => {
				if (root9.isConnected) mount9(root9);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'section-events',
					error,
				),
			),
	);
}
const root10 = document
	.getElementById('section-transitions')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root10) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mountAnimated: mount10 }) => {
				if (root10.isConnected) mount10(root10);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'section-transitions',
					error,
				),
			),
	);
}
const root11 = document
	.getElementById('optional-reset')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root11) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount11 }) => {
				if (root11.isConnected) mount11(root11);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'optional-reset',
					error,
				),
			),
	);
}
const root12 = document
	.getElementById('validation-option')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root12) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount12 }) => {
				if (root12.isConnected) mount12(root12);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'validation-option',
					error,
				),
			),
	);
}
const root13 = document
	.getElementById('control-colors')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root13) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount13 }) => {
				if (root13.isConnected) mount13(root13);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'control-colors',
					error,
				),
			),
	);
}
const root14 = document
	.getElementById('setup-recovery')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root14) {
	mounts.push(
		import('../examples/forms/recovery.js')
			.then(({ mount: mount14 }) => {
				if (root14.isConnected) mount14(root14);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'setup-recovery',
					error,
				),
			),
	);
}
const root15 = document
	.getElementById('esm-registration')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root15) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount15 }) => {
				if (root15.isConnected) mount15(root15);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'esm-registration',
					error,
				),
			),
	);
}
const root16 = document
	.getElementById('shared-defaults')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root16) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount16 }) => {
				if (root16.isConnected) mount16(root16);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'shared-defaults',
					error,
				),
			),
	);
}
const root17 = document
	.getElementById('instance-override')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root17) {
	mounts.push(
		import('../examples/forms/behavior.js')
			.then(({ mount: mount17 }) => {
				if (root17.isConnected) mount17(root17);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'instance-override',
					error,
				),
			),
	);
}
const root18 = document
	.getElementById('refresh-wording')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root18) {
	mounts.push(
		import('../examples/forms/shared-labels.js')
			.then(({ mount: mount18 }) => {
				if (root18.isConnected) mount18(root18);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'refresh-wording',
					error,
				),
			),
	);
}
await Promise.all(mounts);
