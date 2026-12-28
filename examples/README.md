# Authoring the examples

Edit `index.json` and the files in `forms/`, then run `npm run examples:build`.
The compiler generates the main, esm.sh, and shared-label pages, the script-free
native document at `demo/no-script.html`, the example stylesheet, the behavior
entry point, and `catalog.json`. Commit the generated files too.

Each example’s JSON file selects its live fragment, explanation, language,
direction, and displayed source ranges. Displayed HTML comes from the live
fragment, without unrelated demo feedback. Event and recovery samples omit their
demo-only feedback helper; the animation sample imports its standalone module.
Keep source ranges current when changing a source file.

The index includes the published `form-fieldset-progress.css` through its explicit
public-file declaration. Edit that runtime stylesheet at the package root;
don’t maintain another authored copy here. Component-example styles belong in
`forms/styles.css`; shared layout, code panels, and tabs remain owned by the
[shared demo shell](../demo/README.md).

## Behavior and separate documents

Behavior modules return cleanup functions from the function named by
`live.behavior.export`, usually `mount(root)`. Keep queries
and listeners inside that example. The shared-label page is the deliberate
exception: its configuration and refresh controls address both forms in that
document.

The animation example selects `mountAnimated(root)` from
[forms/behavior.js](forms/behavior.js). It attaches form feedback before loading
the optional animation module. Cleanup releases both behaviors and prevents
late animation setup after disposal.
The index’s `assets` entry copies the authored `forms/transitions.js` to
`examples/assets/transitions.js` without changing its bytes. Keep that compiled
module in the package files and exports: it is an indirect dependency of the
feedback module as well as a public demo link. Do not edit the generated copy.

Fourteen of the 20 examples are eligible for inline adapters. The others remain
explicitly excluded:

- The esm.sh example demonstrates external registration.
- The three shared-label examples require their shared document configuration.
- The animation example uses document-level View Transitions.
- The native fallback is a separate, script-free document.

The native document keeps its existing public URL through `live.output`; its
registration file is empty. Keep native validation and `method="dialog"`
submission working with JavaScript disabled.

## Checking and publishing

- `npm run examples:check` verifies generated output without changing it.
- `npm run pages:build` builds only the declared public site under `_site/`.
- `npm run lint`, `npm run test:run`, `npm run test:types`, and
  `npm run test:browser` check the component and its demos.

Pages includes the declared runtime files and referenced behavior modules, not
authoring metadata, development dependencies, or the checkout. The npm package
publishes the compiled catalog and behavior modules separately from Pages.
Neither build command publishes a package or changes its version.

The version hook updates `forms/register-esm.html`, rebuilds and stages all
generated outputs, and stages the authored registration before npm creates its
version commit and tag. Keep the existing postversion push and publishing
workflow intact.
