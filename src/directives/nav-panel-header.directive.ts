import { Directive, TemplateRef, inject } from '@angular/core';
import { HubNavPanelHeaderContext } from '../models/nav-template-context.model';

/**
 * Draws the header of every desktop side panel, replacing the built-in title.
 *
 * There is a single template for all panels; the context says which one is being drawn
 * (the entry that owns it, its menu level and the entries above), so a host can vary the
 * header by level or by branch with plain template conditions. A header the template
 * leaves empty takes no room. Back and close buttons stay where the panel needs them.
 *
 * @example
 * ```html
 * <hub-nav [items]="items">
 *   <ng-template hubNavPanelHeader let-item let-level="level">
 *     @if (level === 1) { <hub-icon [name]="item.icon" /> }
 *   </ng-template>
 * </hub-nav>
 * ```
 */
@Directive({
	selector: '[hubNavPanelHeader]',
	standalone: true
})
export class HubNavPanelHeaderDirective {
	/** Reference to the template provided by the consumer. */
	readonly template = inject<TemplateRef<HubNavPanelHeaderContext>>(TemplateRef);

	/**
	 * Types the template variables.
	 *
	 * @param _directive - The directive instance.
	 * @param _context - The candidate context.
	 * @returns Always `true`; exists only for the template type-checker.
	 */
	static ngTemplateContextGuard(
		_directive: HubNavPanelHeaderDirective,
		_context: unknown
	): _context is HubNavPanelHeaderContext {
		return true;
	}
}
