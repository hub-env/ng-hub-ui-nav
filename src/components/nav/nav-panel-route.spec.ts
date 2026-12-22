import { ComponentRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HubNavItem } from '../../models/nav-item.model';
import { HubNavComponent } from './nav.component';

/** Mock matchMedia for jsdom environments. */
function mockMatchMedia(): void {
	Object.defineProperty(window, 'matchMedia', {
		writable: true,
		value: vi.fn().mockImplementation((query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn()
		}))
	});
}

/**
 * Opening the panel stack from the route, in the shape a documentation sidebar uses: a
 * library root whose own route is its overview tab, sibling tabs beside it, and one tab
 * that itself has children (the in-page example anchors).
 *
 * The reason this needs its own suite is that the existing route-sync coverage is all
 * `accordion`, which returns early and never touches the panel stack. `panel` mode is the
 * branch a sidebar actually runs, and it was uncovered.
 */
describe('HubNavComponent panel mode opening from the route', () => {
	let component: HubNavComponent;
	let componentRef: ComponentRef<HubNavComponent>;
	let fixture: ComponentFixture<HubNavComponent>;

	/** A library root shaped like the docs sidebar: overview route, tabs, examples with anchors. */
	const libraryItems: HubNavItem[] = [
		{ id: 'home', label: 'Home', type: 'link', route: '/en/' },
		{
			id: 'forms',
			label: 'Forms',
			type: 'dropdown',
			route: '/en/forms/overview',
			children: [
				{ id: 'forms-overview', label: 'Overview', type: 'link', route: '/en/forms/overview' },
				{ id: 'forms-api', label: 'API', type: 'link', route: '/en/forms/api' },
				{
					id: 'forms-examples',
					label: 'Examples',
					type: 'dropdown',
					route: '/en/forms/examples',
					children: [
						{
							id: 'forms-example-a',
							label: 'First',
							type: 'link',
							route: '/en/forms/examples',
							fragment: 'forms-input-basic'
						},
						{
							id: 'forms-example-b',
							label: 'Second',
							type: 'link',
							route: '/en/forms/examples',
							fragment: 'forms-select-addons'
						}
					]
				}
			]
		},
		{ id: 'icons', label: 'Icons', type: 'dropdown', route: '/en/icons/overview', children: [] }
	];

	beforeEach(async () => {
		mockMatchMedia();
		await TestBed.configureTestingModule({
			imports: [HubNavComponent],
			providers: [provideRouter([])]
		}).compileComponents();

		fixture = TestBed.createComponent(HubNavComponent);
		component = fixture.componentInstance;
		componentRef = fixture.componentRef;
		// The rail only reads the URL; the catch-all lets the router resolve anything.
		TestBed.inject(Router).resetConfig([{ path: '**', children: [] }]);
	});

	/** Applies the docs-sidebar configuration and settles the fixture. */
	async function arrange(url: string): Promise<void> {
		componentRef.setInput('items', libraryItems);
		componentRef.setInput('autoOpenFromRoute', true);
		componentRef.setInput('config', {
			orientation: 'vertical',
			verticalExpandMode: 'panel',
			panelMaxVisible: 2
		});
		fixture.detectChanges();

		await TestBed.inject(Router).navigateByUrl(url);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
	}

	it('opens a panel for the library holding the active route', async () => {
		await arrange('/en/forms/api');

		expect(component.state.panelCount()).toBeGreaterThan(0);
		expect(component.state.panelStack()[0].parentItem.id).toBe('forms');
	});

	it('drills the panel down to the examples when that tab is the active route', async () => {
		await arrange('/en/forms/examples');

		const ids = component.state.panelStack().flatMap((p) => p.items.map((i) => i.id));
		expect(component.state.panelCount()).toBeGreaterThan(0);
		expect(ids).toContain('forms-example-a');
	});

	/**
	 * The suspect that made this suite worth writing. A host app may serialize routes with a
	 * trailing slash (the docs site does, to keep prerendered URLs canonical), so the URL the
	 * nav reads is `/en/forms/examples/` while the item declares `/en/forms/examples`.
	 */
	it('opens the panel when the active URL carries a trailing slash', async () => {
		await arrange('/en/forms/examples/');

		expect(component.state.panelCount()).toBeGreaterThan(0);
	});

	/** And the fragment the page adds on scroll must not unmark the section either. */
	it('opens the panel when the active URL carries a trailing slash and a fragment', async () => {
		await arrange('/en/forms/examples/#forms-input-basic');

		expect(component.state.panelCount()).toBeGreaterThan(0);
	});

	/**
	 * The nav seeds its URL signal at construction, when the router has usually not resolved
	 * the first navigation yet, and only subscribes to `NavigationEnd` in `ngOnInit` — after
	 * the event that resolved it has already gone by. Landing directly on a deep link left the
	 * signal on whatever the router reported at construction, so every route lookup matched no
	 * item and the sidebar stayed shut on every page load. Nothing threw: an unmatched route
	 * simply closes everything, which is indistinguishable from "nothing to open".
	 */
	it('opens the panel when the route resolved before the component initialised', async () => {
		// Navigate first, then initialise: the NavigationEnd the subscription would have caught
		// has already fired by the time ngOnInit runs.
		await TestBed.inject(Router).navigateByUrl('/en/forms/examples');

		componentRef.setInput('items', libraryItems);
		componentRef.setInput('autoOpenFromRoute', true);
		componentRef.setInput('config', {
			orientation: 'vertical',
			verticalExpandMode: 'panel',
			panelMaxVisible: 2
		});
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();

		expect(component.state.panelCount()).toBeGreaterThan(0);
	});

	/** Moves the router and settles the fixture. */
	async function goTo(url: string): Promise<void> {
		await TestBed.inject(Router).navigateByUrl(url);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
	}

	/**
	 * Moving between entries of the panel already open keeps that panel. It used to be
	 * rebuilt with a new id, the container tracks panels by id, and so every click inside a
	 * panel mounted it again: its entrance animation replayed and its items jumped.
	 */
	it('keeps the open panel when the route moves between its own entries', async () => {
		await arrange('/en/forms/overview');
		const opened = component.state.panelStack()[0];

		await goTo('/en/forms/api');

		expect(component.state.panelCount()).toBe(1);
		expect(component.state.panelStack()[0].id).toBe(opened.id);
	});

	/**
	 * A chain deeper than the visible limit lives in one drilled panel: the group's entries
	 * in its history, the library's on show. A route change inside the library used to
	 * rebuild that panel, so it flashed right after the click that opened it.
	 */
	it('keeps a drilled panel when the route moves inside the level it drilled into', async () => {
		const grouped: HubNavItem[] = [
			{ id: 'home', label: 'Home', type: 'link', route: '/en/' },
			{ id: 'group', label: 'Group', type: 'dropdown', children: [libraryItems[1]] }
		];
		componentRef.setInput('items', grouped);
		componentRef.setInput('autoOpenFromRoute', true);
		componentRef.setInput('config', { orientation: 'vertical', verticalExpandMode: 'panel', panelMaxVisible: 2 });
		fixture.detectChanges();
		await goTo('/en/forms/overview');
		const opened = component.state.panelStack()[0];

		await goTo('/en/forms/api');

		const panel = component.state.panelStack()[0];
		expect(component.state.panelCount()).toBe(1);
		expect(panel.id).toBe(opened.id);
		expect(panel.isDrillDown).toBe(true);
		expect(panel.history.map((entry) => entry.parentItem.id)).toEqual(['group']);
		expect(panel.parentItem.id).toBe('forms');
	});

	/**
	 * Three levels: a group, its library, the library's examples. Following the route only
	 * two levels deep left the examples out of the chain it compared, so opening them
	 * rebuilt the panel the reader was already in.
	 */
	it('keeps the panel when the route reaches a third level inside it', async () => {
		const grouped: HubNavItem[] = [
			{ id: 'home', label: 'Home', type: 'link', route: '/en/' },
			{ id: 'group', label: 'Group', type: 'dropdown', children: [libraryItems[1]] }
		];
		componentRef.setInput('items', grouped);
		componentRef.setInput('autoOpenFromRoute', true);
		componentRef.setInput('config', { orientation: 'vertical', verticalExpandMode: 'panel', panelMaxVisible: 2 });
		fixture.detectChanges();
		await goTo('/en/forms/api');
		const opened = component.state.panelStack()[0];

		await goTo('/en/forms/examples');

		const panel = component.state.panelStack()[0];
		expect(component.state.panelCount()).toBe(1);
		expect(panel.id).toBe(opened.id);
		expect(panel.history.map((entry) => entry.parentItem.id)).toEqual(['group', 'forms']);
		expect(panel.parentItem.id).toBe('forms-examples');
	});

	/** And back up: leaving the examples for a sibling tab steps the same panel back. */
	it('steps the same panel back when the route climbs out of a drilled level', async () => {
		const grouped: HubNavItem[] = [
			{ id: 'home', label: 'Home', type: 'link', route: '/en/' },
			{ id: 'group', label: 'Group', type: 'dropdown', children: [libraryItems[1]] }
		];
		componentRef.setInput('items', grouped);
		componentRef.setInput('autoOpenFromRoute', true);
		componentRef.setInput('config', { orientation: 'vertical', verticalExpandMode: 'panel', panelMaxVisible: 2 });
		fixture.detectChanges();
		await goTo('/en/forms/examples');
		const opened = component.state.panelStack()[0];

		await goTo('/en/forms/api');

		const panel = component.state.panelStack()[0];
		expect(panel.id).toBe(opened.id);
		expect(panel.history.map((entry) => entry.parentItem.id)).toEqual(['group']);
		expect(panel.parentItem.id).toBe('forms');
	});

	/** Kept, but not frozen: a list of entries that changed meanwhile still shows. */
	it('shows a changed list of entries without mounting the panel again', async () => {
		await arrange('/en/forms/overview');
		const opened = component.state.panelStack()[0];

		componentRef.setInput(
			'items',
			libraryItems.map((item) =>
				item.id === 'forms'
					? {
							...item,
							children: [
								...(item.children ?? []),
								{ id: 'forms-news', label: 'News', type: 'link', route: '/en/forms/news' } as HubNavItem
							]
						}
					: item
			)
		);
		await goTo('/en/forms/news');

		const panel = component.state.panelStack()[0];
		expect(panel.id).toBe(opened.id);
		expect(panel.items.map((item) => item.id)).toContain('forms-news');
	});
});

/**
 * Narrowing the window below the breakpoint and widening it again must leave the nav exactly as
 * it was found. It did not: crossing back up emptied the panel stack and nobody rebuilt it, so
 * the rail returned expanded but panel-less. Hosts that hide their own section index while the
 * nav shows a panel then unfolded a full-height menu over the page.
 */
describe('HubNavComponent panels across a breakpoint round trip', () => {
	let component: HubNavComponent;
	let componentRef: ComponentRef<HubNavComponent>;
	let fixture: ComponentFixture<HubNavComponent>;

	/** Same docs-sidebar shape as above: one root with children, one without. */
	const libraryItems: HubNavItem[] = [
		{ id: 'home', label: 'Home', type: 'link', route: '/en/' },
		{
			id: 'forms',
			label: 'Forms',
			type: 'dropdown',
			route: '/en/forms/overview',
			children: [
				{ id: 'forms-overview', label: 'Overview', type: 'link', route: '/en/forms/overview' },
				{ id: 'forms-api', label: 'API', type: 'link', route: '/en/forms/api' },
				{
					id: 'forms-examples',
					label: 'Examples',
					type: 'dropdown',
					route: '/en/forms/examples',
					children: [{ id: 'forms-example-a', label: 'First', type: 'link', route: '/en/forms/examples' }]
				}
			]
		}
	];

	/** Drives the viewport width the way the component reads it: `innerWidth` plus a resize. */
	function setViewportWidth(width: number): void {
		Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: width });
		window.dispatchEvent(new Event('resize'));
		fixture.detectChanges();
	}

	beforeEach(async () => {
		mockMatchMedia();
		Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1400 });
		await TestBed.configureTestingModule({
			imports: [HubNavComponent],
			providers: [provideRouter([])]
		}).compileComponents();

		fixture = TestBed.createComponent(HubNavComponent);
		component = fixture.componentInstance;
		componentRef = fixture.componentRef;
		TestBed.inject(Router).resetConfig([{ path: '**', children: [] }]);
	});

	/** Applies the sidebar configuration at a desktop width and settles on the given URL. */
	async function arrange(url: string, autoOpenFromRoute = true): Promise<void> {
		componentRef.setInput('items', libraryItems);
		componentRef.setInput('autoOpenFromRoute', autoOpenFromRoute);
		componentRef.setInput('config', {
			orientation: 'vertical',
			verticalExpandMode: 'panel',
			collapseBreakpoint: 992,
			panelMaxVisible: 2
		});
		fixture.detectChanges();

		await TestBed.inject(Router).navigateByUrl(url);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
	}

	it('brings the panel of the active route back when the viewport widens again', async () => {
		await arrange('/en/forms/api');
		expect(component.state.panelCount()).toBe(1);

		setViewportWidth(700);
		expect(component.isCollapsed()).toBe(true);

		setViewportWidth(1070);

		expect(component.isCollapsed()).toBe(false);
		expect(component.state.panelCount()).toBe(1);
		expect(component.state.panelStack()[0].parentItem.id).toBe('forms');
		expect(component.hasPanels()).toBe(true);
		expect(fixture.nativeElement.querySelector('hub-nav-panel')).not.toBeNull();
		expect((fixture.debugElement.nativeElement as HTMLElement).classList).toContain('hub-nav--has-panels');
	});

	/**
	 * The stack cannot merely be kept across the round trip: the offcanvas menu navigates while
	 * collapsed, and panels are not rendered there, so what survives describes the page the user
	 * left. Widening has to re-derive it from where the user actually is.
	 */
	it('derives the panels from the route reached while collapsed, not from the one left behind', async () => {
		await arrange('/en/forms/api');

		setViewportWidth(700);
		await TestBed.inject(Router).navigateByUrl('/en/forms/examples');
		fixture.detectChanges();
		await fixture.whenStable();

		setViewportWidth(1070);

		// With `panelMaxVisible: 2` the examples drill down inside the single visible panel, so
		// what tells the two routes apart is the content of the stack, not its height: the route
		// left behind would have listed the tabs, the one reached lists the examples.
		const ids = component.state.panelStack().flatMap((panel) => panel.items.map((item) => item.id));
		expect(component.state.panelCount()).toBe(1);
		expect(ids).toContain('forms-example-a');
		expect(ids).not.toContain('forms-api');
	});

	/** Without the route driving them, the stack is the user's own and nothing could rebuild it. */
	it('keeps a hand-opened panel across the round trip when the route does not drive panels', async () => {
		await arrange('/en/', false);
		component.onPanelOpen(libraryItems[1]);
		fixture.detectChanges();
		expect(component.state.panelCount()).toBe(1);

		setViewportWidth(700);
		setViewportWidth(1070);

		expect(component.state.panelCount()).toBe(1);
		expect(component.state.panelStack()[0].parentItem.id).toBe('forms');
	});
});
