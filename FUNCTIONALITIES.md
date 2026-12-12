# Functionalities of Nav Library

This table details the functionalities of the `ng-hub-ui-nav` library and indicates which ones are covered by interactive examples.

The public surface is one root component, `hub-nav`, the child components it renders (`hub-nav-item`, `hub-nav-item-list`, `hub-nav-panel`, `hub-nav-panel-container`, `hub-nav-separator`), seven directives, and the configuration and state services.

## Component (`hub-nav`)

| Category              | Functionality                                                             | Example Covered |
| :-------------------- | :------------------------------------------------------------------------ | :-------------: |
| **Data**              | Navigation tree (`items`)                                                 |       ✅        |
|                       | `link` item type                                                          |       ✅        |
|                       | `dropdown` item type                                                      |       ✅        |
|                       | `header` item type                                                        |       ✅        |
|                       | `separator` item type                                                     |       ✅        |
|                       | `custom` item type                                                        |       ❌        |
|                       | Unlimited nesting through `children`                                      |       ✅        |
|                       | Item icon (`icon`)                                                        |       ✅        |
|                       | Item badge (`badge` / `badgeClass`)                                       |       ✅        |
|                       | Disabled item (`disabled`)                                                |       ✅        |
|                       | Per-item class (`cssClass`), painted on the item element                  |       ❌        |
|                       | Per-item active flag (`active`)                                           |       ❌        |
|                       | Arbitrary payload (`data`)                                                |       ❌        |
|                       | Open panels re-read a replaced `items` tree                               |       ❌        |
| **Layout**            | Horizontal orientation                                                    |       ✅        |
|                       | Vertical orientation                                                      |       ✅        |
|                       | `accordion` vertical expand mode (`verticalExpandMode`)                   |       ✅        |
|                       | `flyout` vertical expand mode                                             |       ✅        |
|                       | `panel` drill-down expand mode                                            |       ✅        |
|                       | Per-item `expandMode` override                                            |       ✅        |
|                       | Sidebar side (`sidebarSide`)                                              |       ✅        |
|                       | Panel width and max visible panels (`panelWidth` / `panelMaxVisible`)     |       ✅        |
|                       | Panel stays open on a second press (`panelCloseOnReclick`)                |       ✅        |
|                       | Sticky positioning (`position` / `stickyTop`)                             |       ✅        |
|                       | Extra class on the inner `<nav>` (`navClass`)                             |       ❌        |
| **Responsive**        | Collapse breakpoint (`collapseBreakpoint`)                                |       ✅        |
|                       | `offcanvas` collapse mode (`collapseMode`)                                |       ✅        |
|                       | `dropdown` collapse mode                                                  |       ✅        |
|                       | `fullscreen` collapse mode                                                |       ✅        |
|                       | Offcanvas slide-in side (`offcanvasPosition`)                             |       ❌        |
|                       | Panel mode degrades to accordion while collapsed                          |       ✅        |
|                       | Drawer forwards the item template and the start/end slots                 |       ✅        |
| **Icon rail**         | Two-way `rail` model                                                      |       ✅        |
|                       | Built-in edge toggle (`railToggle`)                                       |       ✅        |
|                       | Labels as tooltips while railed                                           |       ✅        |
|                       | Accordion groups open as overlay flyouts while railed                     |       ✅        |
| **Dropdowns**         | `hover` / `click` / `both` triggers (`dropdownTrigger`)                   |       ✅        |
|                       | `inline` render mode (`dropdownRenderMode`)                               |       ✅        |
|                       | `overlay` render mode (body-level, avoids clipping)                       |       ✅        |
| **Marking**           | Active entry named by the host (`activeItemId`, two-way)                  |       ❌        |
|                       | Explicit mark outranks route matching                                     |       ❌        |
|                       | `aria-current="location"` for a mark the route did not give               |       ❌        |
| **Router**            | `routerLink` with `route`, `queryParams` and `fragment`                   |       ✅        |
|                       | Active on the item's own route and on anything below it                   |       ✅        |
|                       | The section holding the longer nested route wins the mark                 |       ❌        |
|                       | Strict matching (`routerLinkActiveOptions: { exact: true }`)              |       ✅        |
|                       | Travelling active mark (`activeIndicator`)                                |       ✅        |
|                       | Out-of-view pill pointing to the active entry (`outOfViewHint`)           |       ✅        |
|                       | The pill docks above entries pinned with `position: sticky`               |       ❌        |
|                       | Following replaced URLs (`followReplacedUrls`, boolean or debounce in ms) |       ✅        |
|                       | Opening dropdowns and panels from the route (`autoOpenFromRoute`)         |       ❌        |
|                       | One open section at a time when roots expand differently                  |       ❌        |
| **Slots & templates** | `hubNavStart` / `hubNavEnd` projected slots                               |       ✅        |
|                       | `inDrawer` slot context flag                                              |       ❌        |
|                       | `hubNavItemTemplate` directive                                            |       ✅        |
|                       | `itemTemplate` input                                                      |       ❌        |
|                       | `hubNavItemIcon` directive, replacing the glyph of entries with an `icon` |       ❌        |
|                       | `iconTemplate` input                                                      |       ❌        |
| **Outputs**           | `itemClick`, for entries with and without a route                         |       ✅        |
|                       | `dropdownOpen` / `dropdownClose`                                          |       ✅        |
|                       | `mobileToggle`                                                            |       ✅        |
|                       | `panelChange` (`open` / `close` / `drill-down` / `drill-back`)            |       ✅        |
|                       | `railChange`                                                              |       ✅        |
| **Accessibility**     | WAI-ARIA menubar/menu pattern with `aria-orientation`                     |       ✅        |
|                       | Keyboard navigation (arrows, Home/End, Escape, ArrowLeft in panels)       |       ✅        |
|                       | Focus management on panel open and close                                  |       ✅        |
|                       | Accessible name of the `<nav>` (`ariaLabel`)                              |       ❌        |
|                       | Truncated labels keep their full accessible name                          |       ✅        |
|                       | RTL layout                                                                |       ✅        |
|                       | `prefers-reduced-motion` fallbacks                                        |       ❌        |

## Directives

| Category       | Functionality                                                        | Example Covered |
| :------------- | :------------------------------------------------------------------- | :-------------: |
| **Slots**      | `hubNavStart`                                                        |       ✅        |
|                | `hubNavEnd`                                                          |       ✅        |
|                | `hubNavItemTemplate`                                                 |       ✅        |
|                | `hubNavItemIcon`                                                     |       ❌        |
|                | `hubNavPanelHeader`, with `level` and `ancestors` in its context     |       ✅        |
| **Scroll spy** | `hubNavScrollSpy` container (`enabled`, `offset`, `sectionSelector`) |       ❌        |
|                | `hubNavScrollSpySection` marker, bare or with an explicit id         |       ❌        |
|                | `activeSectionChange` output                                         |       ❌        |
|                | Bound to a `hub-nav` (`nav`), marking entries without a URL          |       ❌        |
|                | Explicit scroll container (`scrollContainer`)                        |       ❌        |
|                | Quiet period after a click (`clickSettleMs`)                         |       ❌        |
|                | `scrollTo(sectionId, behavior)`, offset included                     |       ❌        |
|                | Inert outside the browser (SSR/prerender)                            |       ❌        |

## Configuration

| Category         | Functionality                                                 | Example Covered |
| :--------------- | :------------------------------------------------------------ | :-------------: |
| **Per instance** | `config` input merged over the global defaults                |       ✅        |
| **Global**       | `HUB_NAV_CONFIG` injection token                              |       ❌        |
|                  | `HubNavConfigService` (`getConfig`, `updateConfig`, defaults) |       ❌        |
| **Labels**       | Per-instance overrides (`config.labels`)                      |       ✅        |
|                  | `navigation` / `panelNavigation` name the `<nav>` and panels  |       ✅        |
|                  | Shared `HUBUI.NAV.*` dictionary keys via `ng-hub-ui-utils`    |       ❌        |
|                  | English fallbacks (`HUB_NAV_DEFAULT_LABELS`)                  |       ✅        |

## Styling

| Category   | Functionality                                                                                | Example Covered |
| :--------- | :------------------------------------------------------------------------------------------- | :-------------: |
| **Accent** | `color` input (semantic name, registered accent or literal colour)                           |       ❌        |
|            | `--hub-nav-accent` single recolour hook                                                      |       ✅        |
|            | Derived roles `--hub-nav-accent-subtle` / `-emphasis` / `-on`                                |       ❌        |
| **Tokens** | Surface (`--hub-nav-bg`, `--hub-nav-bg-image`, `--hub-nav-border-*`, `--hub-nav-box-shadow`) |       ❌        |
|            | Items (`--hub-nav-item-*`)                                                                   |       ✅        |
|            | Dropdowns (`--hub-nav-dropdown-*`)                                                           |       ❌        |
|            | Panels (`--hub-nav-panel-width`)                                                             |       ✅        |
|            | Terminal panel shadow (`--hub-nav-panel-last-shadow`)                                        |       ❌        |
|            | Rail and rail toggle (`--hub-nav-rail-*`)                                                    |       ✅        |
|            | Mobile drawer (`--hub-nav-mobile-*`)                                                         |       ✅        |
| **SCSS**   | `hub-nav-theme(...)` mixin, from `ng-hub-ui-nav/styles`                                      |       ✅        |
| **Glass**  | Translucent bar and panels under the `ng-hub-ui-ds` glass layer, without blur                |       ❌        |

## Legend

- ✅ Covered by an interactive example on the documentation site.
- ❌ Supported by the library but not yet demonstrated by an example.
