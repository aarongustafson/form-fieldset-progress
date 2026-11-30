export interface FieldsetProgressStepDetail {
	stepIndex: number;
	stepCount: number;
	fieldset: HTMLFieldSetElement;
}

export interface FieldsetProgressChangeDetail extends FieldsetProgressStepDetail {
	previousIndex: number;
}

export interface FieldsetProgressErrorDetail {
	error: Error;
}

/** A light-DOM fieldset controller with optional generated or referenced final review. */
export declare class FormFieldsetProgressElement extends HTMLElement {
	static get observedAttributes(): string[];
	readonly state: 'idle' | 'ready' | 'error';
	readonly form: HTMLFormElement | null;
	readonly stepIndex: number;
	/** Includes the optional final review fieldset. */
	readonly stepCount: number;
	get previousLabel(): string | null;
	set previousLabel(value: string | null | undefined);
	get nextLabel(): string | null;
	set nextLabel(value: string | null | undefined);
	get progressLabel(): string | null;
	set progressLabel(value: string | null | undefined);
	get previousAriaLabel(): string | null;
	set previousAriaLabel(value: string | null | undefined);
	get nextAriaLabel(): string | null;
	set nextAriaLabel(value: string | null | undefined);
	get progressAriaLabel(): string | null;
	set progressAriaLabel(value: string | null | undefined);
	get reviewLabel(): string | null;
	set reviewLabel(value: string | null | undefined);
	get reviewEmptyLabel(): string | null;
	set reviewEmptyLabel(value: string | null | undefined);
	get reviewCheckedLabel(): string | null;
	set reviewCheckedLabel(value: string | null | undefined);
	get reviewUncheckedLabel(): string | null;
	set reviewUncheckedLabel(value: string | null | undefined);
	/** Update navigation/progress and review wording in place without rereading answers; false when inactive or invalid. Invalid updates emit error and retain working labels. */
	refreshLabels(): boolean;
	/** Restore authored markup, re-read configuration, and start at the first step. */
	refresh(): boolean;
	/** Validate and advance, focusing the first available field or the fieldset; return false when canceled. */
	next(): boolean;
	/** Go back without validation, focusing the first available field or the fieldset; return false when canceled. */
	previous(): boolean;
	/** Validate sections crossed forward and focus the destination's first available field or fieldset. Return false when canceled. Throws RangeError for an invalid index. */
	goTo(index: number): boolean;
}

declare global {
	interface HTMLElementTagNameMap {
		'form-fieldset-progress': FormFieldsetProgressElement;
	}

	interface HTMLElementEventMap {
		'form-fieldset-progress:ready': CustomEvent<FieldsetProgressStepDetail>;
		'form-fieldset-progress:beforechange': CustomEvent<FieldsetProgressChangeDetail>;
		'form-fieldset-progress:change': CustomEvent<FieldsetProgressChangeDetail>;
		'form-fieldset-progress:error': CustomEvent<FieldsetProgressErrorDetail>;
	}
}
