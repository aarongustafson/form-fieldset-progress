import { defineFormFieldsetProgress } from '@aarongustafson/form-fieldset-progress/define.js';

const registered: boolean = defineFormFieldsetProgress();
const element = document.createElement('form-fieldset-progress');
const state: 'idle' | 'ready' | 'error' = element.state;
const form: HTMLFormElement | null = element.form;
const index: number = element.stepIndex;
const count: number = element.stepCount;
element.previousLabel = 'Retour';
element.nextLabel = 'Continuer';
element.progressLabel = '{current}/{total} : {legend}';
element.previousAriaLabel = '{label} : {legend}';
element.nextAriaLabel = null;
element.progressAriaLabel = undefined;
element.reviewLabel = 'Vérification';
element.reviewEmptyLabel = 'Non renseigné';
element.reviewCheckedLabel = null;
element.reviewUncheckedLabel = undefined;
const reviewLabel: string | null = element.reviewLabel;
const label: string | null = element.nextLabel;
const relabeled: boolean = element.refreshLabels();
// @ts-expect-error Labels accept authored strings or nullish removal.
element.nextLabel = 42;
// @ts-expect-error Review labels use strings or nullish removal, not booleans.
element.reviewCheckedLabel = true;
const success: boolean =
	element.next() &&
	element.previous() &&
	element.goTo(0) &&
	element.refresh();

element.addEventListener('form-fieldset-progress:ready', (event) => {
	const index: number = event.detail.stepIndex;
	const count: number = event.detail.stepCount;
	const fieldset: HTMLFieldSetElement = event.detail.fieldset;
	console.log(index, count, fieldset);
});
element.addEventListener('form-fieldset-progress:beforechange', (event) => {
	const index: number = event.detail.stepIndex;
	const previous: number = event.detail.previousIndex;
	const fieldset: HTMLFieldSetElement = event.detail.fieldset;
	event.preventDefault();
	console.log(index, previous, fieldset);
});
element.addEventListener('form-fieldset-progress:change', (event) => {
	const previous: number = event.detail.previousIndex;
	const fieldset: HTMLFieldSetElement = event.detail.fieldset;
	console.log(previous, fieldset);
});
element.addEventListener('form-fieldset-progress:error', (event) => {
	const error: Error = event.detail.error;
	console.log(error);
});

// @ts-expect-error Step indices are numeric.
element.goTo('first');
// @ts-expect-error State is read-only.
element.state = 'ready';
console.log(
	registered,
	state,
	form,
	index,
	count,
	success,
	label,
	reviewLabel,
	relabeled,
);
