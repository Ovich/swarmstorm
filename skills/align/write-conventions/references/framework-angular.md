# Decision points: Angular

## Contents

- A. Reactivity
- B. State and data flow
- C. Templates and components
- D. Forms
- E. Dependency injection
- F. Change detection and rendering
- G. Routing
- H. Testing
- By mode

**The questions Angular forces in the frontend tier**, below this skill's `references/decision-points.md` and under its contract: questions, not rules, answered in the project's conventions file in Angular's words.

- **Each entry**: the question, what the docs settle, **the tell**, *Judge it* (for someone who never wrote Angular), *Docs* (whether the pages **answer**, which the interview confirms, or **leave open**, which it asks).
- **Read against Angular 22** (site footer v22.1.5), angular.dev only. Decided by the framework: standalone components, zoneless change detection, `OnPush` by default.
- **`[forced]`**: needed for a first screen, asked at bootstrap. **`[later]`**: captured at its first occurrence.
- **Words**: a **signal** holds a value and tells the screen when it changed; an **observable** is a stream code subscribes to; a **service** is a class Angular creates once and hands to whoever asks; a **component** is one piece of screen with its template.

## A. Reactivity

**1. Is a signal the default holder of state, and where may an observable still appear? `[forced]`**
Signals first, but `HttpClient` returns observables and `toSignal`/`toObservable` bridge them.
*Tell:* a `BehaviorSubject` and a `signal` for one state; `toSignal` on one observable in several components, not once at the source; `.subscribe()` in a component with a manual unsubscribe.
*Judge it:* A signal is a box the screen watches; an observable a pipe you must close. Streams arrive as pipes; the question is where a pipe becomes a box.
*Docs:* https://angular.dev/essentials/signals · https://angular.dev/ecosystem/rxjs-interop · https://angular.dev/assets/context/best-practices.md. Answers the default; **leaves open** where observables may appear.

**2. `computed()` or `linkedSignal()` for derived state, `effect()` for the outside world: is that the line? `[forced]`**
The docs: `computed()` for derived values, `linkedSignal()` for derived values also set by hand, never effects to propagate state (`ExpressionChangedAfterItHasBeenChecked`, circular updates); effects only sync to imperative APIs (logging, storage, DOM, canvas, third-party UI).
*Tell:* an `effect()` calling `.set()`; a signal written only from an effect.
*Judge it:* `computed` is a spreadsheet formula cell; `effect` a macro, and a macro copying one cell into another is a circular reference.
*Docs:* https://angular.dev/guide/signals/effect · https://angular.dev/guide/signals/linked-signal. **Answered**; confirm.

**3. How does async data reach a component: `resource()` / `httpResource()`, an observable turned into a signal, or a subscription? `[forced]`**
Stack point 11. `resource()` (keyed on signal params, aborts stale loads, `idle/loading/resolved/error`), `httpResource()`, `rxResource`, or `HttpClient` with `toSignal` or the `async` pipe. Writes go through `HttpClient`, never `httpResource`; a typed `fetch` RPC client fits `resource()` only.
*Tell:* two read mechanisms in one feature; a `resource` beside a subscription for a second call; hand-kept loading flags beside `isLoading()`.
*Judge it:* A resource is a self-updating fetch: refetches on input change, tracks loading and error, cancels the stale call. It is for reads; the project names its read and write paths.
*Docs:* https://angular.dev/guide/signals/resource · https://angular.dev/guide/http/http-resource · https://angular.dev/ecosystem/rxjs-interop. Answers writes; **leaves open** the read path.

## B. State and data flow

**4. Where does state live by scope: the component's own signals, a root service, a component-provided service, or a store? `[later]`**
Local signals, services for shared state, a component-provided service dies with its component; no store, no promotion rule. Opens when two screens need one value.
*Tell:* one value fetched and held in two components; a root service as a grab bag of signals; a component reaching a sibling's state through a parent.
*Judge it:* Scope is who sees a value: this box, the page, the app. Narrow dies with the screen; wide survives navigation but is reset by hand and changed from anywhere.
*Docs:* https://angular.dev/assets/context/best-practices.md · https://angular.dev/guide/di · https://angular.dev/guide/di/defining-dependency-providers. Answers "local first, service for shared"; **leaves open** promotion and whether a store exists.

**5. Does a leaf component receive data only through inputs, or may it inject a service? `[forced]`**
No smart/presentational split in the docs; components stay small and UI-bound, the API is `input()`, `output()`, `model()`. The first screen's row either takes an input or injects.
*Tell:* a row injecting its list parent's service; a leaf with no inputs reading a service in its template; an output nobody listens to.
*Judge it:* An inputs-only leaf is a pure function of its parent's values, easy to test, every value threaded down; an injecting leaf is self-sufficient and invisible to its parent. The project says where threading stops.
*Docs:* https://angular.dev/style-guide · https://angular.dev/guide/components/inputs · https://angular.dev/guide/components/outputs. Answers the API; **leaves open** the injection boundary.

## C. Templates and components

**6. Which authoring defaults of Angular 22 does the project take as written? `[forced]`**
Standalone components, `standalone: true` never written (since v20); `inject()` over constructor injection; `input()`/`output()`/`model()` over decorators; `host` over `@HostBinding`/`@HostListener`; `class`/`style` bindings over `NgClass`/`NgStyle`; `@if`/`@for`/`@switch` over `*ngIf`/`*ngFor`; `@for` tracked by an identifier; `protected` for template-only members, `readonly` for Angular-initialised ones; `@Service` over `@Injectable({providedIn:'root'})` for new root singletons, `@Injectable` kept for constructor injection or `useClass`/`useFactory`; inline templates for small components. Most are lint-enforceable: tool configuration by the fifth filter.
*Tell:* an `NgModule` in new code; `standalone: true`; `@Input()` beside `input()`; `*ngIf` and `@if` in one template.
*Judge it:* Current spellings of old things; mixing costs nothing at runtime and every reader two dialects. Decide whether legacy spellings are banned or only not introduced.
*Docs:* https://angular.dev/style-guide · https://angular.dev/guide/ngmodules/overview · https://angular.dev/guide/di/creating-and-using-services · https://angular.dev/guide/templates/control-flow · https://angular.dev/assets/context/best-practices.md. **Answered**; confirm.

**7. What logic belongs in the template, and at what point does it move to the class? `[later]`**
Control flow and `@let` live in templates; expressions forbid declarations, destructuring, `new`. The docs say move complex logic to TypeScript, not when.
*Tell:* a three-branch ternary inside an `@if`; a `computed()` only joining two strings; `@let` hiding a method chain.
*Judge it:* Template logic is visible where used but untestable and unnamed; class logic is testable but one hop from the pixels.
*Docs:* https://angular.dev/style-guide · https://angular.dev/guide/templates/expression-syntax · https://angular.dev/guide/templates/variables. Answers direction; **leaves open** the threshold.

## D. Forms

**8. Signal forms, reactive forms or template-driven forms for new forms? `[later]`**
Newest pages: Signal Forms (`@angular/forms/signals`), stable in v22, for new forms; else reactive over template-driven. Older pages still reserve reactive for stability or compare only reactive and template-driven. They coexist (`compatForm`, `SignalFormControl`).
*Tell:* `FormGroup` in one feature, `form()` in the next, no reason given; `ngModel` on a form with validators in the class.
*Judge it:* The system decides where values and validity live: a signal model, a control tree, or the HTML. One per project is cheap; two tax every reader.
*Docs:* https://angular.dev/guide/forms/signals/comparison · https://angular.dev/guide/forms/signals/overview · https://angular.dev/guide/forms/signals/migration · https://angular.dev/guide/forms. **Answered** by the newest pages; confirm which page the project follows.

## E. Dependency injection

**9. Root singleton by default; when is a service provided on a component or a route instead? `[later]`**
`@Service` (app singleton) for most. Component `providers`: isolated instances or component state, destroyed with it. Route `providers`: feature services loaded with the feature, seen by guards and resolvers. `viewProviders`: hidden from projected content. A large or rare dependency may load lazily with `injectAsync` (https://angular.dev/guide/di/lazy-loading-services).
*Tell:* a root service with a `reset()` called from `ngOnDestroy`; a component-provided service also read through a parent.
*Judge it:* Scope is how many copies exist and how long: per app, per screen, per instance. Fewer share state for free, more isolate for free; each is the other's bug.
*Docs:* https://angular.dev/guide/di/defining-dependency-providers · https://angular.dev/guide/di/hierarchical-dependency-injection · https://angular.dev/guide/di/creating-and-using-services. Answers default and criteria; **leaves open** which service goes where.

## F. Change detection and rendering

**10. Zoneless and `OnPush` are the defaults; what is left to decide about change detection? `[forced]`**
Zoneless since v21, `OnPush` default since v22; write neither. The screen updates on a read signal, an input, a bound listener, or `markForCheck` (the `async` pipe calls it). Open, later: values changed outside signals (third-party callbacks, raw subscriptions), and whether `ChangeDetectionStrategy.Default` is ever allowed.
*Tell:* `provideZoneChangeDetection` in `app.config.ts`; `changeDetection: OnPush` on every component; a field mutated in a callback plus `markForCheck()`.
*Judge it:* Angular 22 redraws only when a signal, input or event says so; any other change is turned into a signal or poked by hand. Pick the house answer.
*Docs:* https://angular.dev/guide/zoneless · https://angular.dev/guide/components/advanced-configuration · https://angular.dev/assets/context/best-practices.md. **Answered** for the defaults; the rest open, later.

**11. Client-side rendering, server-side rendering or prerendering, and per route or for the whole app? `[forced]`**
Asked by the CLI at creation; settable per route. Criteria only: CSR for dashboards, admin, internal tools, client-heavy apps; SSG for marketing and landing pages; SSR for changing personalized content. Under SSR no browser global is assumed; switching later touches every component reading `window`, `document`, `localStorage`.
*Tell:* `window.` read at field initialisation in an SSR app; a `resource()` with an `id` on user-specific data, served as cached HTML.
*Judge it:* Who draws the first paint: the browser (simple, worst for search and first load), a server per request (fast, needs a server), the build (fastest, same page for everyone). A product question first.
*Docs:* https://angular.dev/guide/routing/rendering-strategies · https://angular.dev/guide/signals/resource. **Leaves open**.

## G. Routing

**12. Which routes load lazily, and which views defer inside a page? `[forced]`**
Landing pages eager, other and feature routes lazy, no lazy loading nested several levels. `component:` or `loadComponent:` is chosen per line on day one. `@defer`, later: for what first render does not need, never the viewport at load (layout shift), distinct triggers on nested blocks.
*Tell:* every route on `component:`; `loadChildren` three deep; `@defer` around the landing page's hero.
*Judge it:* Lazy loading fetches a screen's code when the user goes there: eagerness costs the first download, laziness a pause on first visit.
*Docs:* https://angular.dev/guide/routing/loading-strategies · https://angular.dev/guide/templates/defer. **Answered** for routes; `@defer` open, later.

**13. Route-level data: params as component inputs or `ActivatedRoute`, and resolvers or fetch-in-component? `[forced]`**
Params: `ActivatedRoute`, or `withComponentInputBinding()` (a bootstrap flag; typed, no injection); no preference. Resolvers: data before render, no spinner, good for SSR, but navigation blocks and errors move to router events; no default.
*Tell:* `ActivatedRoute` in one screen, `input.required()` for the same param in another; a resolver loading a whole list before a page whose header could render; `resolve:` and a `resource()` for the same data.
*Judge it:* A resolver keeps the user on the old page until data arrives; fetching in the component shows the new page with a loading state. Bound params are plain typed inputs; `ActivatedRoute` is one more dependency.
*Docs:* https://angular.dev/guide/routing/read-route-state · https://angular.dev/guide/routing/data-resolvers · https://angular.dev/guide/routing/define-routes. **Leaves open** both.

## H. Testing

**14. Vitest is the runner; do component tests render the template or test the class? `[later]`**
Vitest by default, Karma supported. Open: the level (`TestBed` with template, the class alone, the browser); stack point 15, arriving with the first painful test.
*Tell:* a spec that never renders and asserts private fields; a `TestBed` setup copied into forty specs; a service spec booting the router.
*Judge it:* Rendering proves the screen with a slower, fragile setup; the class alone proves logic, blind to the screen. Name the default a component earns.
*Docs:* https://angular.dev/guide/testing. Answers the runner; **leaves open** the level.

## By mode

- **bootstrap**: when the frontend tier is about to get real, after the stack catalogue. Entries 2, 6, 10 and 12 are confirm-only: read the docs' answer back, get a yes, write nothing unless the project departs. Ask 1, 3, 5, 11 and 13. Two to four rules from this file.
- **harvest**: read for the tells. A codebase grown through v17 to v21 carries both dialects of entry 6; say first whether that is a rule or a migration in progress.
- **capture**: the rule goes under the conventions file's frontend heading, citing the angular.dev page and "read against v22".
