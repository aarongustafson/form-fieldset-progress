import { test, expect } from '@playwright/test';

test('shared labels preserve native naming, keyboard navigation and review on refresh or failure', async ({
	page,
}) => {
	await page.route('**/labels.html', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: `<!doctype html><html lang="fr"><title>Shared navigation labels</title>
			<script type="application/json" data-form-fieldset-progress-config>{"next-label":"Continuer vers {legend}","previous-label":"Retour"}</script>
			<form-fieldset-progress review-panel>
				<form><fieldset><legend>Contact</legend><label>Nom <input name="name" value="Ada" required></label></fieldset>
				<fieldset><legend>Adresse</legend><label>Ville <input name="city" value="Paris"></label></fieldset>
				<button type="submit">Envoyer</button></form>
			</form-fieldset-progress>
			<form-fieldset-progress next-label="Autre">
				<form><fieldset><legend>Premier</legend></fieldset><fieldset><legend>Dernier</legend></fieldset><button type="submit">Envoyer</button></form>
			</form-fieldset-progress>
			<script type="module" src="/define.js"></script></html>`,
		}),
	);
	await page.goto('/labels.html');
	const host = page.locator('form-fieldset-progress').first();
	const next = host.locator('[data-fieldset-progress-next]');
	await expect(next).toHaveAccessibleName('Continuer vers Adresse');
	await expect(next).not.toHaveAttribute('aria-label');
	await expect(
		page
			.locator('form-fieldset-progress')
			.nth(1)
			.locator('[data-fieldset-progress-next]'),
	).toHaveText('Autre');
	await next.focus();
	await next.press('Enter');
	await expect(host.locator('[name=city]')).toBeFocused();
	await next.focus();
	await next.press('Enter');
	const previous = host.locator('[data-fieldset-progress-previous]');
	await previous.focus();
	const result = await host.evaluate((element) => {
		const review = element.querySelector('[data-fieldset-progress-review]');
		const entry = review.firstChild;
		const button = element.querySelector(
			'[data-fieldset-progress-previous]',
		);
		const script = document.querySelector(
			'[data-form-fieldset-progress-config]',
		);
		const navigation = [];
		const errors = [];
		for (const name of ['ready', 'change', 'beforechange'])
			element.addEventListener(`form-fieldset-progress:${name}`, () =>
				navigation.push(name),
			);
		element.addEventListener('form-fieldset-progress:error', (event) =>
			errors.push(event.detail.error.message),
		);
		script.textContent =
			'{"previous-label":"Revenir vers {legend}","progress-label":"{current} sur {total} : {legend}"}';
		const updated = element.refreshLabels();
		script.textContent = '{"next-label":null}';
		const invalid = element.refreshLabels();
		const retained = button.textContent;
		script.textContent = '{"previous-label":"Retour vers {legend}"}';
		const recovered = element.refreshLabels();
		return {
			updated,
			invalid,
			recovered,
			retained,
			sameReview:
				review ===
				element.querySelector('[data-fieldset-progress-review]'),
			sameEntry: entry === review.firstChild,
			sameFocus: document.activeElement === button,
			step: element.stepIndex,
			state: element.state,
			navigation,
			errors: errors.length,
		};
	});
	expect(result).toEqual({
		updated: true,
		invalid: false,
		recovered: true,
		retained: 'Revenir vers Adresse',
		sameReview: true,
		sameEntry: true,
		sameFocus: true,
		step: 2,
		state: 'ready',
		navigation: [],
		errors: 1,
	});
	await expect(previous).toBeFocused();
	await expect(previous).toHaveAccessibleName('Retour vers Adresse');
	await expect(host.locator('[name=name]')).toHaveValue('Ada');
	await expect(host.locator('[name=city]')).toHaveValue('Paris');
	await previous.press('Enter');
	await expect(host.locator('[name=city]')).toBeFocused();
});
