import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HubNavPanelHeaderDirective } from '../../directives/nav-panel-header.directive';
import { HubNavConfig } from '../../models/nav-config.model';
import { HubNavItem } from '../../models/nav-item.model';
import { HubNavPanelEvent } from '../../models/nav-events.model';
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

const ITEMS: HubNavItem[] = [
	{
		id: 'sales',
		label: 'Sales',
		type: 'dropdown',
		icon: 'fa-solid fa-cart-shopping',
		children: [
			{ id: 'quotes', label: 'Quotes', type: 'link', route: '/quotes' },
			{
				id: 'billing',
				label: 'Billing',
				type: 'dropdown',
				children: [{ id: 'invoices', label: 'Invoices', type: 'link', route: '/invoices' }]
			}
		]
	}
];

/** A host that writes the level and the ancestor chain of every panel into its header. */
@Component({
	standalone: true,
	imports: [HubNavComponent, HubNavPanelHeaderDirective],
	template: `
		<hub-nav [items]="items" [config]="config()" (panelChange)="events.push($event)">
			<ng-template hubNavPanelHeader let-item let-level="level" let-ancestors="ancestors">
				<span class="probe">{{ level }}:{{ ancestorIds(ancestors) }}>{{ item.id }}</span>
			</ng-template>
		</hub-nav>
	`
})
class HostComponent {
	readonly items = ITEMS;
	readonly config = signal<Partial<HubNavConfig>>({
		orientation: 'vertical',
		verticalExpandMode: 'panel',
		collapseBreakpoint: 0
	});
	readonly events: HubNavPanelEvent[] = [];

	ancestorIds(ancestors: HubNavItem[]): string {
		return ancestors.map((entry) => entry.id).join('/');
	}
}

describe('HubNavComponent panel header template', () => {
	let fixture: ComponentFixture<HostComponent>;
	let nav: HubNavComponent;

	beforeEach(async () => {
		mockMatchMedia();
		Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1400 });
		await TestBed.configureTestingModule({
			imports: [HostComponent],
			providers: [provideRouter([])]
		}).compileComponents();

		fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		nav = fixture.debugElement.children[0].componentInstance as HubNavComponent;
	});

	const probes = (): string[] =>
		Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.probe')).map((el) => el.textContent!.trim());

	it('draws the header of the first panel, which has no built-in header', () => {
		nav.onPanelOpen(ITEMS[0]);
		fixture.detectChanges();

		expect(probes()).toEqual(['1:>sales']);
		expect(fixture.nativeElement.querySelector('.hub-nav-panel__title')).toBeNull();
	});

	it('tells a nested panel its level and the entries above it', () => {
		nav.onPanelOpen(ITEMS[0]);
		nav.onPanelOpen(ITEMS[0].children![1]);
		fixture.detectChanges();

		expect(probes()).toEqual(['1:>sales', '2:sales>billing']);
	});

	it('counts the levels a panel drilled through as ancestors', () => {
		fixture.componentInstance.config.update((config) => ({ ...config, panelMaxVisible: 1 }));
		fixture.detectChanges();
		nav.onPanelOpen(ITEMS[0]);
		nav.onPanelOpen(ITEMS[0].children![1]);
		fixture.detectChanges();

		expect(probes()).toEqual(['2:sales>billing']);
	});

	it('keeps the panel open and silent on a second press when panelCloseOnReclick is false', () => {
		fixture.componentInstance.config.update((config) => ({ ...config, panelCloseOnReclick: false }));
		fixture.detectChanges();
		nav.onPanelOpen(ITEMS[0]);
		nav.onPanelOpen(ITEMS[0]);
		fixture.detectChanges();

		expect(probes()).toEqual(['1:>sales']);
		expect(fixture.componentInstance.events.map((event) => event.action)).toEqual(['open']);
	});
});
