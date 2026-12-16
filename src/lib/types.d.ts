// Copied from notion-next src/cli/notionAsCode/notionAsCodeTypes.generated.ts.
// Do not edit by hand.

// Type definitions for Notion as Code scripts (external SDK)
// This file is self-contained with no external imports.

export type NotionIconColor = (readonly [
	"gray",
	"lightgray",
	"brown",
	"yellow",
	"orange",
	"green",
	"blue",
	"purple",
	"pink",
	"red",
])[number]

export type SelectColor = (readonly [
	"default",
	"gray",
	"brown",
	"orange",
	"yellow",
	"green",
	"blue",
	"purple",
	"pink",
	"red",
])[number]

// Opaque types - external consumers should not construct these directly
// They are returned by the notion helper functions

/**
 * Represents a mention token in Notion text.
 * This is an opaque type returned by mention helper functions.
 */
export type MentionToken = unknown

/**
 * A string you choose to identify a resource in a script and in saved state.
 * Keep it stable across runs. The optional type parameter identifies the kind
 * of resource a field expects.
 */
export type ResourceId<T extends string = string> = string extends T
	? string
	: string & { __resourceIdType?: T }

/**
 * Emoji icon - uses a Unicode emoji or an existing custom emoji name.
 * Custom emoji names are supported for pages, databases, and data sources.
 * Names are exact and have no surrounding colons. Missing names fail on apply.
 *
 * @example
 * icon: { type: "emoji", emoji: "📊" }
 *
 * @example Existing workspace custom emoji
 * icon: { type: "emoji", emoji: "party_parrot" }
 */
export type EmojiIcon = {
	type: "emoji"
	emoji: string
}

/**
 * A built-in Notion icon. Notion uses exact icon slugs such as `"rocket"` or
 * `"arrow-down-basic"` without a network request. Use a slug if you know it.
 * Otherwise, Notion uses your description to find the best match through
 * semantic search in the icon index.
 *
 * @example exact slug (no semantic search, fastest)
 * icon: { type: "notion_icon", description: "rocket" }
 *
 * @example natural-language description (semantic search)
 * icon: { type: "notion_icon", description: "project management tasks" }
 *
 * @example with color
 * icon: { type: "notion_icon", description: "calendar", color: "blue" }
 */
export type NotionIcon = {
	type: "notion_icon"
	/**
	 * Either an exact Notion icon slug (preferred when known) or a
	 * natural-language description used for semantic search.
	 */
	description: string
	/**
	 * Optional color for the icon. Defaults to "gray" if not specified.
	 * Available colors: gray, lightgray, brown, yellow, orange, green, blue, purple, pink, red
	 */
	color?: NotionIconColor
}

/**
 * Icon for a Notion as Code resource. Use an emoji or a Notion icon in
 * scripts. The CLI and public API don't upload local files on apply, so
 * the `FileReference` variant isn't available in those workflows.
 *
 * @example Emoji icon
 * icon: { type: "emoji", emoji: "📊" }
 *
 * @example Notion custom icon by exact slug (no semantic search)
 * icon: { type: "notion_icon", description: "rocket" }
 *
 * @example Notion custom icon by description (semantic search)
 * icon: { type: "notion_icon", description: "project management" }
 */
export type NotionAsCodeIcon = EmojiIcon | NotionIcon | FileReference

/**
 * Refers to a parent by its script resource ID, not its raw Notion record ID.
 */
export type Parent = {
	type: "resourceId"
	resourceId: ResourceId
}

/**
 * An action that can be used by Notion buttons and database automations.
 * Each action type defines its own configuration.
 */
export type AutomationAction =
	| CreatePageAutomationAction
	| UpdatePagesAutomationAction

/**
 * Creates a page in the referenced data source.
 */
export type CreatePageAutomationAction = {
	resourceId: ResourceId<"automation-action">
	type: "create_page"
	dataSourceResourceId: ResourceId<"datasource">
	/**
	 * Optional resource ID of the template page used to create the new page.
	 *
	 * When provided, this template overrides the target data source's default
	 * template. When omitted, the action uses the data source's default template,
	 * or creates the page without a template if no default exists.
	 *
	 * The referenced page must use `template: true` and belong to the target data
	 * source.
	 */
	templatePageResourceId?: ResourceId<"page">
}

/**
 * A fixed property value assigned by an automation action.
 * Excludes relation arrays, files, verification values, and undefined.
 * Validation also checks that the target property's type is supported.
 */
export type AutomationPropertyValue = string | number | SimpleTextValue

/**
 * Updates one property on the page that triggered a database automation.
 * Supports event triggers only. Other properties keep their values.
 * Supports fixed plain text, title, number, checkbox, select, status, and date values.
 * A date can also be the trigger date or time, stored as the app stores it:
 * a mention of the "today" or "now" context value, e.g.
 * `[["‣", [["fv", { id: '{"global":"today","source":"global"}' }]]]]`.
 * Other rich text annotations, date reminders, and dynamic values are not supported.
 */
export type UpdatePagesAutomationAction = {
	resourceId: ResourceId<"automation-action">
	type: "update_pages"
	/**
	 * Selects the pages to update. Currently supports only the triggering page.
	 * TODO: Support specific pages and filtered data sources.
	 */
	target: { type: "trigger_page" }
	propertyResourceId: ResourceId<"property">
	value: AutomationPropertyValue
}

/**
 * Weekdays selected by a weekly recurrence schedule, using two-letter codes
 * from `MO` through `SU`. Set each weekday that should run to `true`.
 * For example, `{ TU: true, FR: true }` selects Tuesday and Friday.
 */
export type RecurrenceWeekdays = {
	MO?: true
	TU?: true
	WE?: true
	TH?: true
	FR?: true
	SA?: true
	SU?: true
}

/**
 * Which occurrence of a weekday to use in a month.
 *
 * Use `"1st"`, `"2nd"`, `"3rd"`, or `"4th"` for the corresponding occurrence,
 * or `"last"` for the final occurrence. For example, `"2nd"` with `"TU"`
 * means the second Tuesday of the month.
 */
export type MonthlyWeekdayOccurrence = "1st" | "2nd" | "3rd" | "4th" | "last"

/**
 * How to choose the day for a monthly recurrence: either a numbered day of the
 * month, such as the 15th, or a weekday occurrence, such as the second Tuesday.
 */
export type MonthlyRecurrenceRestriction =
	| {
			type: "day_of_month"
			/** Integer from 1 through 31. Months without this day are skipped. */
			day: number
	  }
	| {
			type: "weekday_of_month"
			weekday: keyof RecurrenceWeekdays
			occurrence: MonthlyWeekdayOccurrence
	  }

/**
 * Optional stopping condition for a recurrence schedule.
 */
export type RecurrenceScheduleEnd =
	| {
			type: "date"
			/**
			 * ISO date or date-time interpreted in the schedule's `timeZone`.
			 *
			 * A date-only value uses the schedule's start time. If the start is also
			 * date-only, both use midnight. A date-time value always uses its own time.
			 */
			endsAt: string
	  }
	| {
			type: "occurrences"
			/** Integer from 1 through 999. */
			count: number
	  }

/**
 * Fields shared by every recurrence frequency.
 */
export type RecurrenceScheduleBase = {
	/** Positive integer from 1 through 99. */
	interval: number
	/**
	 * ISO date or date-time, using the same format accepted by `notion.date()`
	 * and `notion.datetime()`.
	 *
	 * A date-only start uses midnight.
	 *
	 * You can include seconds and milliseconds, but they are ignored and not recorded.
	 */
	start: string
	/** IANA timezone such as `America/Los_Angeles`. Required for stable recurrence across daylight-saving changes. */
	timeZone: string
	end?: RecurrenceScheduleEnd
}

/**
 * An hourly recurrence schedule.
 */
export type HourlyRecurrenceSchedule = RecurrenceScheduleBase & {
	frequency: "hour"
}

/**
 * A daily recurrence schedule.
 */
export type DailyRecurrenceSchedule = RecurrenceScheduleBase & {
	frequency: "day"
}

/**
 * A weekly recurrence schedule.
 */
export type WeeklyRecurrenceSchedule = RecurrenceScheduleBase & {
	frequency: "week"
	/** At least one weekday must be set to `true`. */
	weekdays: RecurrenceWeekdays
}

/**
 * A monthly recurrence schedule.
 */
export type MonthlyRecurrenceSchedule = RecurrenceScheduleBase & {
	frequency: "month"
	monthlyRestriction: MonthlyRecurrenceRestriction
}

/**
 * A yearly recurrence schedule.
 */
export type YearlyRecurrenceSchedule = RecurrenceScheduleBase & {
	frequency: "year"
}

/**
 * A recurrence schedule supported by database templates.
 *
 * Database templates support daily through yearly schedules. Hourly schedules
 * are available for custom agent triggers only.
 *
 * @example The second Tuesday of every month
 * {
 *   frequency: "month",
 *   interval: 1,
 *   monthlyRestriction: {
 *     type: "weekday_of_month",
 *     weekday: "TU",
 *     occurrence: "2nd",
 *   },
 *   start: "2026-08-11T09:00:00",
 *   timeZone: "America/Los_Angeles",
 * }
 *
 * @example Every weekday at 9:00 AM Los Angeles time
 * {
 *   frequency: "week",
 *   interval: 1,
 *   weekdays: { MO: true, TU: true, WE: true, TH: true, FR: true },
 *   start: "2026-08-17T09:00:00",
 *   timeZone: "America/Los_Angeles",
 * }
 *
 */
export type DatabaseTemplateRecurrenceSchedule =
	| DailyRecurrenceSchedule
	| WeeklyRecurrenceSchedule
	| MonthlyRecurrenceSchedule
	| YearlyRecurrenceSchedule

/**
 * Shared action type and target.
 * Each action supplies its own resource ID, property resource ID, and value.
 */
export type UpdatePagesActionConfig = Omit<
	UpdatePagesAutomationAction,
	"resourceId" | "propertyResourceId" | "value"
>

/**
 * Schedule for a database template or automation. Supports daily, weekly,
 * monthly, and yearly frequencies.
 */
export type DatabaseRecurrenceSchedule = DatabaseTemplateRecurrenceSchedule

/**
 * Access for a workspace user or group on a page.
 */
export type PagePermission = {
	resourceId: ResourceId<"user-ref" | "group">
	level: PermissionLevel
}

/**
 * Declares a page under a resource identified by its script resource ID.
 * Use `properties.title` for a regular page or the title property name for
 * a page in a database. Markdown content doesn't set the title.
 * Use a parent from the same script. Parenting to records outside the script
 * is not supported.
 */
export type PageIntent = {
	resourceId: ResourceId
	/** Resource that contains the page. For database pages, use the data source. */
	parent: Parent
	/**
	 * Grant or update access for workspace users or groups.
	 * Sharing alone leaves unlisted grants unchanged.
	 * The runner must have and keep Full Access to change this page's sharing.
	 */
	permissions?: Array<PagePermission>
	/**
	 * Reserved for updating a page already bound to this resource ID. Omit it
	 * when declaring pages normally; saved state handles ordinary reruns.
	 */
	updateExisting?: boolean
	/**
	 * Page properties including the title.
	 * - For pages not in a database: Use `properties.title` to set the page title
	 * - For database pages: Use property names matching the database schema
	 *
	 * Titles and text properties take a string of inline Notion Markdown.
	 * Line breaks are allowed within one paragraph.
	 * Use a backslash to keep Markdown characters, such as `"\\*draft\\*"`.
	 * Leave a property out to keep its saved value.
	 *
	 * Use an array of user or group resource IDs for a People property.
	 * Each group counts as one entry. Pass `[]` to clear the value.
	 *
	 * @example
	 * // Regular page
	 * properties: { title: notion.text("My Page Title") }
	 *
	 * // Database page
	 * const alice = notion.userRef({ resourceId: "alice", email: "alice@example.com" })
	 * properties: { Name: notion.text("Task Name"), Status: "In Progress", Owner: [alice] }
	 */
	properties?: Record<string, PropertyValue | undefined>
	/**
	 * App custom block key for a childless custom page. Uses definition default
	 * bindings. Under development. Don't use for production workflows.
	 */
	customBlockKey?: string
	/**
	 * Icon for the page. Can be an emoji or a notion_icon (resolved by exact slug match or semantic search description).
	 */
	icon?: NotionAsCodeIcon
	/**
	 * Optional page content in Notion flavored markdown format.
	 * When provided, the markdown will be parsed into blocks and added as children of the page.
	 *
	 * NOTE: The page title should be set via `properties.title`, NOT extracted from content.
	 * Content markdown is only used to generate child blocks, not the page title.
	 *
	 * INLINE PAGES: To place another in-script page inline within this content
	 * (a real child subpage at a chosen position, rather than appended at the
	 * end), create that page with its `parent` set to THIS page's resourceId,
	 * then reference it in this content with a
	 * `<page url="{{that-resource-id}}"></page>` tag. The tag controls only
	 * the placement; the child page's `parent` is the source of truth for
	 * containment. Every page parented to this page must be created in the same
	 * script and referenced exactly once in this content.
	 *
	 * The `<page url="{{...}}">` tag may appear anywhere in the content — at the
	 * top level, or nested inside a column, callout, toggle, or other container
	 * block (ideal for multi-column hub layouts). When nested, the child page is
	 * re-parented into that container while remaining a real page.
	 *
	 * INLINE DATABASES: Position an in-script child database with
	 * `<database url="{{that-resource-id}}"></database>`. Set its `parent` to
	 * this page's resourceId. Add `inline="true"` to render it inline; omit
	 * `inline` to render it as a full page. Every database parented to this page
	 * must be referenced exactly once in this content.
	 *
	 * Use `url` for a real child database (full-page or inline) and
	 * `data-source-url` for a linked database view. Never combine them.
	 *
	 * @example
	 * // Hub page that lists a real child subpage under a heading:
	 * content: '# Team\n\n<page url="{{getting-started}}"></page>'
	 * // ...elsewhere in the same script:
	 * notion.page({
	 *   resourceId: "getting-started",
	 *   parent: { type: "resourceId", resourceId: "hub-page" },
	 *   properties: { title: notion.text("Getting Started") },
	 * })
	 */
	content?: string
	/**
	 * Whether this page should be created as a data source template.
	 *
	 * Template pages must be parented to a data source.
	 */
	template?: boolean
	/**
	 * Controls how often this data source template is duplicated.
	 *
	 * If a recurrence already exists, the provided schedule updates it. Otherwise,
	 * a new recurrence is created. An undefined recurrence leaves existing
	 * recurrence state unchanged.
	 *
	 * This field requires `template: true`.
	 */
	recurrence?: DatabaseRecurrenceSchedule
	/**
	 * Optional cover image for the page.
	 */
	cover?: PageCoverReference
	/**
	 * Whether the page renders full width (no side margins).
	 *
	 * Omit to keep the saved setting. New pages default to standard width.
	 * Set `false` to restore standard width.
	 */
	fullWidth?: boolean
}

/**
 * Base property schema definition shared by all property types.
 */
export type BasePropertySchemaDefinition = {
	/** Display name of the property in the database */
	name: string
	/**
	 * Unique identifier for this property within the Notion as Code script.
	 * Required for all properties to enable unambiguous references (e.g., for rollups).
	 *
	 * For two-way relations, use this to reference the property
	 * from the other side of the relation via targetDataSourcePropertyResourceId.
	 *
	 * @example
	 * // Projects database
	 * {
	 *   name: "Related Issues",
	 *   type: "relation",
	 *   resourceId: "related-issues-prop",  // Required identifier
	 *   targetDataSourceResourceId: "issues-datasource",
	 *   targetDataSourcePropertyResourceId: "project-prop"  // Points to other side
	 * }
	 */
	resourceId: ResourceId
	/**
	 * Icon shown next to the property name in table headers, page property
	 * lists, and property pickers. Defaults to the icon Notion picks for the
	 * property's type when omitted.
	 *
	 * Use a Notion icon. Properties don't support emoji or file references.
	 *
	 * @example exact slug (no semantic search, fastest)
	 * { resourceId: "due-prop", name: "Due", type: "date", icon: { type: "notion_icon", description: "calendar" } }
	 *
	 * @example natural-language description (semantic search)
	 * { resourceId: "owner-prop", name: "Owner", type: "person", icon: { type: "notion_icon", description: "who is accountable" } }
	 */
	icon?: NotionIcon
	/**
	 * Optional plain-text description shown in the property's hover tooltip and
	 * in its configuration menu. Use it to explain what belongs in the property.
	 *
	 * @example
	 * { resourceId: "est-prop", name: "Estimate", type: "number", description: "Engineer-days, not calendar days." }
	 */
	description?: string
}

/**
 * Title property - the primary name/title of database pages.
 * Every database must have exactly one title property.
 *
 * @example
 * { resourceId: "name-prop", name: "Name", type: "title" }
 */
export type TitlePropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "title"
}

/**
 * Text property - stores rich text content.
 *
 * @example
 * { resourceId: "desc-prop", name: "Description", type: "text" }
 */
export type TextPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "text"
}

/**
 * Number formats you can pick in Notion, such as "percent" or "dollar".
 */
export type NumberFormat =
	| "argentine_peso"
	| "australian_dollar"
	| "baht"
	| "bitcoin"
	| "canadian_dollar"
	| "chilean_peso"
	| "colombian_peso"
	| "danish_krone"
	| "dirham"
	| "dollar"
	| "euro"
	| "forint"
	| "franc"
	| "hong_kong_dollar"
	| "koruna"
	| "krona"
	| "leu"
	| "lira"
	| "mexican_peso"
	| "new_taiwan_dollar"
	| "new_zealand_dollar"
	| "nigerian_naira"
	| "norwegian_krone"
	| "number"
	| "number_with_commas"
	| "pakistani_rupee"
	| "percent"
	| "peruvian_sol"
	| "philippine_peso"
	| "pound"
	| "rand"
	| "real"
	| "ringgit"
	| "riyal"
	| "ruble"
	| "rupee"
	| "rupiah"
	| "shekel"
	| "singapore_dollar"
	| "uruguayan_peso"
	| "vietnamese_dong"
	| "won"
	| "yen"
	| "yuan"
	| "zloty"

/**
 * How many decimal places a number shows.
 */
export type NumberPrecision =
	| "precision_0"
	| "precision_1"
	| "precision_2"
	| "precision_3"
	| "precision_4"
	| "precision_5"
	| "precision_uncapped"

/**
 * Shows a number as a bar or ring, filled up to `maxValue`.
 */
export type NumberShowAs = {
	type: "bar" | "ring"
	maxValue: number
	color: SelectColor
	showValue: boolean
}

/**
 * How a number, formula or rollup property shows its number. Omit a setting
 * to keep the saved one.
 */
export type NumberDisplaySettings = {
	/** Such as "percent" or "dollar". */
	numberFormat?: NumberFormat
	/** Decimal places. */
	numberPrecision?: NumberPrecision
	/** Bar or ring. */
	showAs?: NumberShowAs
}

/**
 * Number property - stores numeric values.
 *
 * @example
 * { resourceId: "budget-prop", name: "Budget", type: "number" }
 */
export type NumberPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "number"
} & NumberDisplaySettings

/**
 * The saved order for Select and Multi-select options.
 */
export type SelectOptionSort =
	| "alphabetical"
	| "manual"
	| "reverse_alphabetical"

/**
 * Select property - single choice from predefined options.
 *
 * @example
 * {
 *   resourceId: "priority-prop",
 *   name: "Priority",
 *   type: "select",
 *   options: [
 *     { name: "High", color: "red" },
 *     { name: "Medium", color: "yellow" },
 *     { name: "Low", color: "green" },
 *   ],
 * }
 */
export type SelectPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "select"
	options?: Array<SelectOptionDefinition>
	/** Use "manual" to turn off auto-sort. Omit to keep the saved mode. */
	optionSort?: SelectOptionSort
}

/**
 * Multi-select property - multiple choices from predefined options.
 *
 * @example
 * {
 *   resourceId: "tags-prop",
 *   name: "Tags",
 *   type: "multi_select",
 *   options: [
 *     { name: "Frontend", color: "blue" },
 *     { name: "Backend", color: "purple" },
 *     { name: "Design", color: "pink" },
 *   ],
 * }
 */
export type MultiSelectPropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "multi_select"
		options?: Array<SelectOptionDefinition>
		/** Use "manual" to turn off auto-sort. Omit to keep the saved mode. */
		optionSort?: SelectOptionSort
	}

export type SelectOptionColor = SelectColor

/**
 * Definition for a Select or Multi-select option.
 *
 * @example
 * { name: "High", color: "red" }
 */
export type SelectOptionDefinition = {
	/** Display name of the option */
	name: string
	/** Color for the option. If not specified, an existing option keeps its saved color and a new option uses Notion's default color. */
	color?: SelectOptionColor
	/** Use an empty string to clear the description. Omit to keep the saved text. */
	description?: string
}

export type StatusOptionColor = SelectColor

/**
 * Definition for a Status option.
 *
 * @example
 * { name: "In Progress", color: "blue" }
 */
export type StatusOptionDefinition = {
	/** Display name of the option */
	name: string
	/** Color for the option. If not specified, an existing option keeps its saved color and a new option uses the status group's default color. */
	color?: StatusOptionColor
	/** Use an empty string to clear the description. Omit to keep the saved text. */
	description?: string
	/** Whether this option should be the status property's default. Only one option can be set to default. */
	default?: boolean
}

/**
 * Status property schema definition for tracking workflow states.
 *
 * Status properties have three groups: To-do, In progress, and Complete.
 * Options are organized directly under their respective group keys.
 *
 * @example
 * {
 *   resourceId: "status-prop",
 *   name: "Status",
 *   type: "status",
 *   options: {
 *     todo: [
 *       { name: "Backlog", color: "gray", default: true },
 *       { name: "Not Started", color: "gray" },
 *     ],
 *     inProgress: [
 *       { name: "In Progress", color: "blue" },
 *       { name: "In Review", color: "purple" },
 *     ],
 *     complete: [
 *       { name: "Done", color: "green" },
 *       { name: "Archived", color: "brown" },
 *     ],
 *   },
 * }
 */
export type StatusPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "status"
	/**
	 * Status options organized by workflow group.
	 * All three groups (todo, inProgress, complete) are required.
	 */
	options: {
		/** Options in the "To-do" group (not started) */
		todo: Array<StatusOptionDefinition>
		/** Options in the "In progress" group (actively being worked on) */
		inProgress: Array<StatusOptionDefinition>
		/** Options in the "Complete" group (finished) */
		complete: Array<StatusOptionDefinition>
	}
}

/**
 * When a Date reminder fires. It fires at 9:00 AM on the chosen day.
 * For a Date property default on a timed date, `on_day` fires at the event time.
 */
export type DateReminder =
	| "on_day"
	| "1_day_before"
	| "2_days_before"
	| "1_week_before"

/**
 * Options for `notion.date(start, options)` or `notion.date(start, end, options)`.
 * Omit `reminder` to keep the saved reminder or use the default on a new cell.
 * Use `reminder: null` to turn it off, even when the property has a default.
 */
export type DateCellOptions = { reminder?: DateReminder | null }

/**
 * Date property - stores dates or date ranges.
 * Omit a setting to keep it. Use `null` to clear it and use Notion's default.
 * This does not change the dates or reminders already saved in rows.
 * Export leaves out any saved setting it cannot match exactly and shows a warning.
 *
 * @example
 * { resourceId: "due-date-prop", name: "Due Date", type: "date", dateFormat: "full", timeFormat: "24_hour", defaultReminder: "1_day_before" }
 */
export type DatePropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "date"
	dateFormat?:
		| "full"
		| "month_day"
		| "month_day_year"
		| "day_month_year"
		| "year_month_day"
		| "relative"
		| null
	timeFormat?: "12_hour" | "24_hour" | "hidden" | null
	defaultReminder?: DateReminder | null
}

/**
 * Checkbox property - stores boolean yes/no values.
 *
 * @example
 * { resourceId: "completed-prop", name: "Completed", type: "checkbox" }
 */
export type CheckboxPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "checkbox"
}

/**
 * URL property - stores web URLs with clickable links.
 *
 * @example
 * { resourceId: "website-prop", name: "Website", type: "url" }
 */
export type UrlPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "url"
}

/**
 * Email property - stores email addresses with mailto links.
 *
 * @example
 * { resourceId: "email-prop", name: "Contact Email", type: "email" }
 */
export type EmailPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "email"
}

/**
 * Phone number property - stores phone numbers.
 *
 * @example
 * { resourceId: "phone-prop", name: "Phone", type: "phone_number" }
 */
export type PhoneNumberPropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "phone_number"
	}

/**
 * A place shown on a map. Latitude is from -90 to 90; longitude is from -180 to 180.
 */
export type PlaceInput = {
	lat: number
	lon: number
	name?: string
	googlePlaceId?: string
	awsPlaceId?: string
	address?: string
}

/**
 * A property for a place. Set values with notion.place().
 */
export type PlacePropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "place"
}

/**
 * Relation property schema definition for linking to other databases.
 *
 * Relations can be one-way or two-way:
 * - One-way: Only the source database has the relation property
 * - Two-way: Both databases have relation properties that point to each other,
 *   and changes automatically sync between them
 *
 * @example One-way relation
 * // Issues database has a relation to Projects
 * {
 *   resourceId: "project-prop",
 *   name: "Project",
 *   type: "relation",
 *   targetDataSourceResourceId: "projects-datasource"
 * }
 *
 * @example Two-way relation
 * // Projects database
 * {
 *   name: "Related Issues",
 *   type: "relation",
 *   resourceId: "related-issues-prop",
 *   targetDataSourceResourceId: "issues-datasource",
 *   targetDataSourcePropertyResourceId: "project-prop"  // Points to Issues' property
 * }
 *
 * // Issues database
 * {
 *   name: "Project",
 *   type: "relation",
 *   resourceId: "project-prop",
 *   targetDataSourceResourceId: "projects-datasource",
 *   targetDataSourcePropertyResourceId: "related-issues-prop"  // Points back to Projects' property
 * }
 *
 * With two-way relations, when you link an Issue to a Project:
 * - The Issue shows the Project in its "Project" property
 * - The Project automatically shows that Issue in its "Related Issues" property
 * - Both sides stay in sync automatically
 */
export type RelationPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "relation"
	/**
	 * ResourceId of the target data source to create relations to.
	 * This identifies which database this relation points to.
	 */
	targetDataSourceResourceId: ResourceId
	/**
	 * ResourceId of the relation property on the target data source for two-way relations.
	 * When specified, changes on either side automatically sync to the other side.
	 *
	 * To create a two-way relation:
	 * 1. Give both relation properties a resourceId
	 * 2. Set each property's targetDataSourcePropertyResourceId to point to the other's resourceId
	 *
	 * Leave undefined for one-way relations where only the source database tracks the relationship.
	 */
	targetDataSourcePropertyResourceId?: ResourceId
	/** Use `1` to allow one page on this side, or `null` for no limit. Omit to keep the saved limit. New properties have no limit by default. */
	limit?: 1 | null
}

/**
 * Formula property schema definition.
 *
 * Formula expressions can reference properties by resourceId using `prop(...)`:
 * - `prop("my-property-resource-id")` for a property created by the script.
 *   It resolves against the data source that owns the property, so it also
 *   works for related pages, as in
 *   `prop("contacts-relation").map(current.prop("contact-email"))`.
 * - `prop("my-property-resource-id", "my-data-source-resource-id")` to name
 *   the data source explicitly.
 *
 * During database creation, these resourceId references are rewritten to Notion's
 * internal formula token syntax using the resolved property IDs and collection IDs.
 *
 * If omitted, `expression` creates an empty formula property.
 *
 * @example
 * {
 *   resourceId: "hours-left-prop",
 *   name: "Hours Left",
 *   type: "formula",
 *   expression: 'prop("hours-estimate-prop") - prop("hours-spent-prop")'
 * }
 */
export type FormulaPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "formula"
	expression?: string
} & NumberDisplaySettings

/**
 * Calculations available for every rollup target.
 */
export type RollupCommonAggregation =
	| "count"
	| "count_values"
	| "unique"
	| "empty"
	| "not_empty"
	| "percent_empty"
	| "percent_not_empty"
	| "show_unique"

/**
 * Calculations available for number rollups.
 */
export type RollupNumberAggregation =
	| RollupCommonAggregation
	| "sum"
	| "average"
	| "median"
	| "min"
	| "max"
	| "range"

/**
 * Calculations available for date and timestamp rollups.
 */
export type RollupDateAggregation =
	| RollupCommonAggregation
	| "earliest_date"
	| "latest_date"
	| "date_range"

/**
 * All supported rollup calculations. Formula targets accept any of these.
 */
export type RollupAggregationType =
	| RollupNumberAggregation
	| RollupDateAggregation

/**
 * Target property types that can be rolled up.
 * Formula targets accept any aggregation because the formula result type is not known here.
 * People, Rollup, and Verification targets are not supported.
 */
export type RollupTargetPropertyType =
	| "title"
	| "text"
	| "number"
	| "select"
	| "multi_select"
	| "status"
	| "date"
	| "checkbox"
	| "url"
	| "email"
	| "phone_number"
	| "relation"
	| "created_time"
	| "last_edited_time"
	| "created_by"
	| "last_edited_by"
	| "file"
	| "formula"
	| "auto_increment_id"

/**
 * A rollup reads values through a relation. Use `relationPropertyResourceId`,
 * `targetPropertyResourceId`, and `targetPropertyType`.
 *
 * Set `aggregation` to `null` for Show original. Omit it to keep the saved
 * calculation or to start a new rollup in Show original mode.
 * If a new target cannot use the saved calculation, set a new one or use `null`.
 *
 * IMPORTANT: Rollup properties are read-only. Do NOT include them in page `properties`
 * when calling `addPage()`. If you attempt to set values for rollup properties, an error
 * will be thrown.
 *
 * @example Rollup via relation (lookup mode - no aggregation)
 * {
 *   resourceId: "proj-names-rollup",
 *   name: "Project Names",
 *   type: "rollup",
 *   relationPropertyResourceId: "projects-rel",  // resourceId of relation property in same database
 *   targetPropertyResourceId: "proj-name",       // resourceId of property in target database
 *   targetPropertyType: "title"                  // Type for validation
 * }
 *
 * @example Rollup with aggregation (sum of numbers)
 * {
 *   resourceId: "total-budget-rollup",
 *   name: "Total Budget",
 *   type: "rollup",
 *   relationPropertyResourceId: "tasks-rel",
 *   targetPropertyResourceId: "task-estimate",
 *   targetPropertyType: "number",
 *   aggregation: "sum"
 * }
 *
 * @example Rollup with date aggregation
 * {
 *   resourceId: "latest-due-rollup",
 *   name: "Latest Due Date",
 *   type: "rollup",
 *   relationPropertyResourceId: "tasks-rel",
 *   targetPropertyResourceId: "task-due-date",
 *   targetPropertyType: "date",
 *   aggregation: "latest_date"
 * }
 */
export type RollupPropertySchemaDefinition = BasePropertySchemaDefinition &
	NumberDisplaySettings & {
		type: "rollup"
		relationPropertyResourceId: ResourceId
		targetPropertyResourceId: ResourceId
	} & (
		| {
				targetPropertyType: "number"
				aggregation?: RollupNumberAggregation | null
		  }
		| {
				targetPropertyType: "date" | "created_time" | "last_edited_time"
				aggregation?: RollupDateAggregation | null
		  }
		| {
				targetPropertyType: "formula"
				aggregation?: RollupAggregationType | null
		  }
		| {
				targetPropertyType: Exclude<
					RollupTargetPropertyType,
					"number" | "date" | "created_time" | "last_edited_time" | "formula"
				>
				aggregation?: RollupCommonAggregation | null
		  }
	)

/**
 * Created time property schema definition.
 *
 * This property automatically tracks when a page was created.
 * Values are set automatically by Notion and cannot be manually set.
 *
 * @example
 * { resourceId: "created-prop", name: "Created", type: "created_time" }
 */
export type CreatedTimePropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "created_time"
	}

/**
 * Last edited time property schema definition.
 *
 * This property automatically tracks when a page was last modified.
 * Values are set automatically by Notion and cannot be manually set.
 *
 * @example
 * { resourceId: "last-modified-prop", name: "Last Modified", type: "last_edited_time" }
 */
export type LastEditedTimePropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "last_edited_time"
	}

/**
 * Created by property schema definition.
 *
 * This property automatically tracks who created a page.
 * Values are set automatically by Notion and cannot be manually set.
 *
 * @example
 * { resourceId: "author-prop", name: "Author", type: "created_by" }
 */
export type CreatedByPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "created_by"
}

/**
 * Last edited by property schema definition.
 *
 * This property automatically tracks who last modified a page.
 * Values are set automatically by Notion and cannot be manually set.
 *
 * @example
 * { resourceId: "editor-prop", name: "Editor", type: "last_edited_by" }
 */
export type LastEditedByPropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "last_edited_by"
	}

/**
 * Auto-increment ID property schema definition.
 *
 * This property automatically assigns incrementing IDs to pages (e.g., TASK-1, TASK-2).
 * Values are set automatically by Notion and cannot be manually set.
 * An optional prefix can be specified to prepend to the numeric ID. This prefix must be unique within the workspace.
 *
 * @example
 * { resourceId: "task-id-prop", name: "Task ID", type: "auto_increment_id" }
 * @example
 * { resourceId: "task-id-prop", name: "Task ID", type: "auto_increment_id", prefix: "TASK" }
 */
export type AutoIncrementIdPropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "auto_increment_id"
		/**
		 * Optional prefix for the auto-increment ID (e.g., "TASK" produces TASK-1, TASK-2, ...)
		 *
		 * This must be unique within the workspace
		 */
		prefix?: string
	}

/**
 * File property - stores file attachments and media.
 * Use external links to set file property values in CLI and public API workflows.
 *
 * @example
 * { resourceId: "attachments-prop", name: "Attachments", type: "file" }
 */
export type FilePropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "file"
}

/**
 * People property - stores references to Notion users and groups.
 */
export type PersonPropertySchemaDefinition = BasePropertySchemaDefinition & {
	type: "person"
	/** Use `1` to allow one user or group per cell, or `null` for no limit. Omit to keep the saved limit. New properties have no limit by default. */
	limit?: 1 | null
	/** Show the page creator in empty cells. Use `null` to clear or omit to keep the saved default. */
	default?: "created_by" | null
}

/**
 * Shows whether a page has been verified.
 * Set `verifierPropertyResourceId` to the resource ID of the person property
 * that holds the page's owners.
 * Set that property's values with user refs from `notion.userRef()` to choose
 * the owners. They do not have to be the user running the script.
 * Setting a page to `verified` or `unverified` does not change its owners.
 * Notion records the user running the script as the person who verified
 * the page, not as its owner.
 */
export type VerificationPropertySchemaDefinition =
	BasePropertySchemaDefinition & {
		type: "verification"
		verifierPropertyResourceId: ResourceId
	}

/**
 * Configuration for one database property. The `type` selects the fields
 * available for that property.
 */
export type PropertySchemaDefinition =
	| TitlePropertySchemaDefinition
	| TextPropertySchemaDefinition
	| NumberPropertySchemaDefinition
	| SelectPropertySchemaDefinition
	| MultiSelectPropertySchemaDefinition
	| StatusPropertySchemaDefinition
	| DatePropertySchemaDefinition
	| CheckboxPropertySchemaDefinition
	| UrlPropertySchemaDefinition
	| EmailPropertySchemaDefinition
	| PhoneNumberPropertySchemaDefinition
	| PlacePropertySchemaDefinition
	| RelationPropertySchemaDefinition
	| FormulaPropertySchemaDefinition
	| RollupPropertySchemaDefinition
	| CreatedTimePropertySchemaDefinition
	| LastEditedTimePropertySchemaDefinition
	| CreatedByPropertySchemaDefinition
	| LastEditedByPropertySchemaDefinition
	| AutoIncrementIdPropertySchemaDefinition
	| FilePropertySchemaDefinition
	| PersonPropertySchemaDefinition
	| VerificationPropertySchemaDefinition

/**
 * Grouped properties, either sectionless or in ordered named sections.
 * Remaining properties are appended to the list or the final section in schema
 * order, excluding the title and properties placed elsewhere in the layout.
 */
export type PageLayoutPropertiesModule = {
	type: "properties"
} & (
	| { properties?: Array<PageLayoutPropertyConfig>; sections?: never }
	| { sections: Array<PageLayoutPropertySection>; properties?: never }
)

/**
 * An ordered named section in the grouped properties module.
 */
export type PageLayoutPropertySection = {
	name: string
	properties: Array<PageLayoutPropertyConfig>
}

/**
 * A property in a grouped list or named section.
 */
export type PageLayoutPropertyConfig = {
	property: ResourceId
	/** Defaults to show. This controls presentation, not access permissions. */
	visibility?: "show" | "hide_if_empty" | "hide"
}

/**
 * A standalone property in an ordered layout area.
 */
export type PageLayoutPropertyModule = {
	type: "property"
	property: ResourceId
	/**
	 * Person, created-by, last-edited-by: compact or large.
	 * Number and formula: large or small. Non-numeric formulas render small.
	 * Files: landscape, portrait, or square. Other property types omit style.
	 * Omitted uses the native default for the property type.
	 * TODO: Link the property resource ID to its schema type so TypeScript can
	 * reject styles that do not match the referenced property type.
	 */
	style?:
		| PageLayoutPersonStyle
		| PageLayoutNumberAndFormulaStyle
		| PageLayoutFilesAndMediaStyle
}

/**
 * Styles for person, created-by, and last-edited-by properties.
 */
export type PageLayoutPersonStyle = "compact" | "large"

/**
 * Styles for number and formula properties.
 */
export type PageLayoutNumberAndFormulaStyle = "large" | "small"

/**
 * Styles for file and media properties.
 */
export type PageLayoutFilesAndMediaStyle = "landscape" | "portrait" | "square"

/**
 * A main-area group of ordered relation properties. At most one per layout.
 */
export type PageLayoutRelationsGroupModule = {
	type: "relations"
	relations: Array<PageLayoutRelationConfig>
}

/**
 * A relation rendered as an expanded page section or a minimal button.
 */
export type PageLayoutRelationConfig = {
	property: ResourceId
	display: "pageSection" | "minimal"
}

/**
 * Configurable modules before the editor and discussions.
 */
export type PageLayoutMainModule =
	| PageLayoutPropertiesModule
	| PageLayoutPropertyModule
	| PageLayoutRelationsGroupModule

/**
 * Configurable modules in the sidebar.
 */
export type PageLayoutSidebarModule =
	| PageLayoutPropertiesModule
	| PageLayoutPropertyModule

/**
 * A Content tab in a database page layout. It contains the page's editor and
 * discussions.
 */
export type ContentPageLayoutTab = {
	type: "content"
	name?: string
}

/**
 * A database view rendered as a tab in the page layout.
 * Uses the referenced view's name and icon. Configure `icon` on the view itself.
 */
export type ViewPageLayoutTab = {
	type: "view"
	resourceId: ResourceId<"view">
}

/**
 * A tab in a database page layout.
 */
export type DatabasePageLayoutTab = ContentPageLayoutTab | ViewPageLayoutTab

/**
 * Ordered page layout areas. Exactly one properties module must appear across
 * main and sidebar. Cover, title, and editor modules are managed automatically.
 */
export type DatabasePageLayout = {
	/** Ordered modules on the page, or inside its Content tab when using tabs. */
	main: Array<PageLayoutMainModule>
	/** Ordered sidebar modules. Omitted means none on creation and keeps the saved sidebar on update. */
	sidebar?: Array<PageLayoutSidebarModule>
	/** Ordered property chips below the title. At most 15. Omitted means none on creation and keeps the saved chips on update. */
	pinnedProperties?: Array<ResourceId<"property">>
	/** Show discussions above or below the editor, or hide them. Defaults to top on creation; omitted keeps the saved placement on update. */
	discussions?: "top" | "bottom" | "hidden"
	/**
	 * Ordered tabs. Omit to keep saved tabs or start with a Simple layout.
	 * Pass an empty array to switch to Simple. A nonempty list replaces all
	 * tabs and must include exactly one Content tab. View tabs use the
	 * referenced view's name.
	 */
	tabs?: Array<DatabasePageLayoutTab>
	/**
	 * Whether pages use the full width of the window. Defaults to false on
	 * creation. Omit to keep the saved value on update.
	 */
	fullWidth?: boolean
	/**
	 * Whether property icons are shown next to property names. Defaults to
	 * true on creation. Omit to keep the saved value on update.
	 */
	showPropertyIcons?: boolean
	/**
	 * Whether the database templates section is shown on new pages.
	 * Defaults to true on creation. Omit to keep the saved value on update.
	 */
	showTemplates?: boolean
}

/**
 * Declares the schema and page layout for one data source in a database.
 */
export type DataSourceSchema = {
	resourceId: ResourceId
	/** Inline Notion Markdown. Escape marks that should stay literal. */
	name: string
	/** Descriptive metadata; not applied to the provisioned data source. */
	description?: string
	/**
	 * Icon for the data source. Can be an emoji or a notion_icon (looked up via semantic search).
	 */
	icon?: NotionAsCodeIcon
	/**
	 * Optional resource ID of a template page in this data source to use as the
	 * data source default template.
	 *
	 * The referenced page must be created with `template: true` and be parented to
	 * this same data source.
	 */
	defaultTemplate?: ResourceId
	/**
	 * Optional database page layout used for pages in this data source.
	 */
	pageLayout?: DatabasePageLayout
	/**
	 * Use this relation for sub-items. Both sides of the two-way relation must
	 * be declared on this data source. Omit to keep the current setting.
	 */
	subItems?: { resourceId: ResourceId<"property"> }
	/**
	 * Use this blocking relation for dependencies. Both sides of the two-way
	 * relation must be declared on this data source. Omit to keep the current setting.
	 */
	dependencies?: { resourceId: ResourceId<"property"> }
	/** Properties in schema order. Define one title property for page names. */
	properties: Array<PropertySchemaDefinition>
}

/**
 * A single text token - either plain text [string] or text with annotations [string, annotations[]].
 */
export type SimpleTextToken = [string] | [string, unknown]

/**
 * Simplified text value for Notion as Code property values.
 * This is the JSON-serializable subset of TextValue - an array of text tokens.
 *
 * The full TextValue type includes React.ReactNode which contains `any`,
 * preventing validator generation. This simplified type matches what the
 * runtime validation in validation.ts actually checks.
 */
export type SimpleTextValue = Array<SimpleTextToken>

/**
 * Text value returned by Notion as Code text helper functions.
 *
 * The external Notion as Code type surface aliases TextValue to the
 * JSON-serializable text token format instead of exposing the full internal
 * shared text helper shape.
 */
export type TextValue = SimpleTextValue

/**
 * Reference to an uploaded file in the shared script types. The CLI and
 * public API don't support local uploads on apply.
 */
export type FileReference = {
	type: "file"
	resourceId: ResourceId
}

/**
 * File property values are ordered. For CLI and public API workflows, use
 * external links. Notion stores them as links and doesn't upload their files.
 */
export type FilePropertyValue = (
	| FileReference
	| { type: "link"; name: string; url: string }
)[]

/**
 * A reference to a page cover image.
 *
 * Use a URL for covers in CLI and public API workflows. The shared type also
 * includes a file reference for workflows that support uploaded images.
 */
export type PageCoverReference = (
	| FileReference
	| {
			type: "url"
			url: string
	  }
) & {
	/**
	 * Vertical position of the cover image as a percentage from the top, in
	 * [0, 1]. Defaults to 0.5 (center).
	 */
	position?: number
}

/**
 * People property values list user and group resource IDs. Each group counts as one entry.
 * Omit the property to keep its value, or pass an empty array to clear it.
 */
export type PersonPropertyValue = Array<ResourceId<"user-ref" | "group">>

/**
 * Property values can be:
 * - SimpleTextValue (array format from runtime helpers - includes annotations)
 * - `Array<string>` (relation or person resource IDs)
 * - string (single relation resource ID)
 * - number (raw values for title, text, and number properties)
 * - `FilePropertyValue` (external links in CLI and public API workflows)
 * - undefined
 */
export type PropertyValue =
	| string
	| number
	| string[]
	| FilePropertyValue
	| SimpleTextValue
	| VerificationPropertyValue
	| undefined

/**
 * Maps a literal properties tuple to the union of property names.
 */
export type PropertyNameUnion<P extends PropertySchemaDefinition[]> =
	P[number] extends { name: infer N } ? (N extends string ? N : never) : never

/**
 * Allowed input value type for a particular property schema definition, keyed
 * by property type. Computed properties (formula, rollup, timestamps, audit
 * people, auto-increment ids) take no input. People properties take arrays of
 * user or group resource IDs. A declared `limit: 1` allows at most one entry.
 * Helper-valued properties take their runtime helper results
 * (`notion.date`, `notion.checkbox`, `notion.select`,
 * `notion.multiSelect`, etc.).
 * Set a date with `notion.date("2027-03-01", { reminder: "1_day_before" })`.
 * For a range, pass the end date before the options. Leave the reminder out to
 * keep it, or pass `reminder: null` to turn it off. A new cell with no choice
 * uses the property default.
 * Use `notion.datetime({ start, end?, timeZone: "America/New_York" })` for times.
 * It uses the given time zone and ignores ISO offsets.
 */
export type PropertyInputForDefinition<S extends PropertySchemaDefinition> = {
	relation: ResourceId | Array<ResourceId>
	file: FilePropertyValue
	select: string
	status: string
	multi_select: string
	formula: never
	rollup: never
	created_time: never
	last_edited_time: never
	created_by: never
	last_edited_by: never
	auto_increment_id: never
	person: [S] extends [{ limit: 1 }]
		? [] | [PersonPropertyValue[number]]
		: PersonPropertyValue
	verification: VerificationInput & { type: "verification" }
	title: string | number
	text: string | number
	number: SimpleTextValue | string | number
	date: SimpleTextValue
	checkbox: SimpleTextValue
	url: SimpleTextValue | string
	email: SimpleTextValue | string
	phone_number: SimpleTextValue | string
	place: SimpleTextValue
}[S["type"]]

/**
 * Shape of the properties object accepted by DataSourceHandle.addPage based on a
 * literal schema snapshot provided at database creation time.
 */
export type PropertiesInputForSchema<P extends PropertySchemaDefinition[]> = {
	[K in PropertyNameUnion<P>]?:
		| PropertyInputForDefinition<Extract<P[number], { name: K }>>
		| undefined
}

export type ViewType =
	| "table"
	| "board"
	| "calendar"
	| "list"
	| "gallery"
	| "feed"
	| "timeline"
	| "chart"
	| "custom"
	| "dashboard"
	| "map"
	| "form"

export type PropertyVisibility = "show" | "hide" | "hide_if_empty"

/**
 * The question label, either written separately or taken from the property name.
 */
export type FormQuestionLabel =
	| {
			/** Label shown above the answer field. */
			name: string
			syncNameToProperty?: never
	  }
	| {
			name?: never
			/** Use the property's name as the question label. */
			syncNameToProperty: true
	  }

/**
 * Builds a form question from its property type, so only valid options are allowed.
 */
export type FormQuestionForProperty<P extends PropertySchemaDefinition> =
	P extends PropertySchemaDefinition
		? FormQuestion & {
				property: P["resourceId"]
			} & (P extends
					| TitlePropertySchemaDefinition
					| TextPropertySchemaDefinition
					? { longAnswer?: boolean }
					: { longAnswer?: never })
		: never

/**
 * A question in a form. Use `syncNameToProperty` instead of `name` to use the
 * property's name as the question label.
 */
export type FormQuestion = FormQuestionLabel & {
	/** Resource ID of a property in the form's data source. */
	property: ResourceId<"property">
	required?: boolean
	/** Use a multiline answer box for a title or text property. */
	longAnswer?: boolean
}

/**
 * Format for a single visible property entry in a view (table / board / list /
 * gallery / feed / timeline).
 *
 * `property` must be the `resourceId` of a property in the view's data
 * source, matching the same convention used by board `groupBy.property`,
 * `calendarBy`, and `timelineBy`.
 *
 */
export type PropertyFormat = {
	/** ResourceId of the property in the view's data source. */
	property: ResourceId
	visible?: boolean
	/** Column width in pixels for a table view. */
	width?: number
	visibility?: PropertyVisibility
}

/**
 * Format for a single column entry in a board view.
 *
 * `property` must be the `resourceId` of a property in the view's data
 * source, matching the same convention used by `PropertyFormat.property`
 * and board `groupBy.property`.
 *
 */
export type GroupFormat = {
	/** ResourceId of the property in the view's data source. */
	property: ResourceId
	hidden?: boolean | undefined
	value?: {
		type: string
		value?: string | boolean | number | null
	}
}

export type GroupByFormatBase = {
	/** ResourceId of the property in the view's data source. */
	property: ResourceId
	/** Whether groups with no pages are visible. Defaults to "show". */
	emptyGroupVisibility?: "show" | "hide"
	statusBy?: never
}

export type SelectGroupByFormat = GroupByFormatBase & {
	type: "select" | "multi_select"
}

export type StatusGroupByFormat = Omit<GroupByFormatBase, "statusBy"> & {
	type: "status"
	/** Groups status values by their canonical status group or individual option. */
	statusBy?: "group" | "option" | undefined
}

export type PersonGroupByFormat = GroupByFormatBase & {
	type: "person" | "created_by" | "last_edited_by"
}

export type DateGroupByFormat = GroupByFormatBase & {
	type: "date" | "created_time" | "last_edited_time" | "last_visited_time"
}

export type TextGroupByFormat = GroupByFormatBase & {
	type: "text" | "title" | "url" | "email" | "phone_number"
}

export type NumberGroupByFormat = GroupByFormatBase & {
	type: "number"
}

/**
 * Groups pages by a Checkbox property: checked pages in one group and unchecked pages in another.
 */
export type CheckboxGroupByFormat = GroupByFormatBase & {
	type: "checkbox"
}

export type RelationGroupByFormat = GroupByFormatBase & {
	type: "relation"
}

export type LocationGroupByFormat = GroupByFormatBase & {
	type: "location"
}

export type FormulaGroupByFormat = GroupByFormatBase & {
	type: "formula"
}

/**
 * Groups a view by a property.
 *
 * `property` must be the `resourceId` of a property in the view's data
 * source, matching the same convention used by `PropertyFormat.property`,
 * `CalendarViewSchema.calendarBy`, and `TimelineViewSchema.timelineBy`.
 *
 */
export type GroupByFormat =
	| SelectGroupByFormat
	| StatusGroupByFormat
	| PersonGroupByFormat
	| DateGroupByFormat
	| TextGroupByFormat
	| NumberGroupByFormat
	| CheckboxGroupByFormat
	| RelationGroupByFormat
	| LocationGroupByFormat
	| FormulaGroupByFormat

/**
 * Picks what cards show on Board and Gallery views. Leave a setting out to
 * keep it. For a property preview, use the resource ID of a Files & media
 * property on this view's data source. Put `fitMedia` inside `cardPreview`:
 * use `true` to show the whole image or `false` to fill the preview area.
 *
 * Set `cardPreview` to `null` to clear the preview and fit. Set `cardSize`
 * or `cardLayout` to `null` to use the app's defaults.
 */
export type CardPresentation = {
	cardPreview?:
		| ((
				| { type: "page_cover"; property?: never }
				| { type: "page_content"; property?: never }
				| { type: "property"; property: ResourceId<"property"> }
		  ) & { fitMedia?: boolean })
		| null
	fitMedia?: never
	cardSize?: "small" | "medium" | "large" | null
	/** Arrange card properties as a list or compact rows. */
	cardLayout?: "list" | "compact" | null
}

export type LegacyGalleryPresentation = unknown

export type DatabaseViewSortDirection = "ascending" | "descending"

/**
 * Sort schema for ordering database view results.
 * Sorts are applied in order — all pages are first sorted by the first sort,
 * then ties are broken by the second sort, and so on.
 */
export type PropertyViewSortSchema = {
	/** Resource ID of the property to sort by. */
	propertyId: string
	direction: DatabaseViewSortDirection
}

export type DatePropertyTypes = "date" | "created_time" | "last_edited_time"

/**
 * Targets a property in the view's data source.
 */
export type BasePropertyFilter = {
	/** Resource ID of the property to filter. */
	propertyId: string
	type: "property"
}

export type TextPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: "email" | "phone_number" | "text" | "title" | "url"
	operator:
		| "string_contains"
		| "string_does_not_contain"
		| "string_ends_with"
		| "string_is"
		| "string_is_not"
		| "string_starts_with"
	value: string
} & Target

export type NumberPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: Extract<PropertyType, "number">
	operator:
		| "number_does_not_equal"
		| "number_equals"
		| "number_greater_than"
		| "number_greater_than_or_equal_to"
		| "number_less_than"
		| "number_less_than_or_equal_to"
	value: number
} & Target

export type CheckboxPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: Extract<PropertyType, "checkbox">
	operator: "checkbox_is" | "checkbox_is_not"
	value: boolean
} & Target

export type SelectPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: Extract<PropertyType, "select">
	operator: "enum_is" | "enum_is_not"
	value: Array<string>
} & Target

export type MultiSelectPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: Extract<PropertyType, "multi_select">
	operator: "enum_contains" | "enum_contains_all" | "enum_does_not_contain"
	value: Array<string>
} & Target

export type StatusPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: Extract<PropertyType, "status">
	operator: "status_is" | "status_is_not"
	value: Array<string>
} & Target

/**
 * Date presets resolved relative to today, matching options such as
 * "Today", "Tomorrow", and "One week ago".
 */
export type RelativeDatePreset =
	| "today"
	| "tomorrow"
	| "yesterday"
	| "one_week_ago"
	| "one_week_from_now"
	| "one_month_ago"
	| "one_month_from_now"

/**
 * The unit spanned by a relative "is relative to today" date range.
 */
export type RelativeDateRangeUnit = "day" | "week" | "month" | "year"

/**
 * Which date a date property filter compares against. Notion date properties
 * can hold a range, and `end_date` reads the far end of it.
 */
export type DateFilterMode = "end_date" | "start_date"

export type ExactDatePropertyFilterValue = { type: "exact"; value: string }

export type RelativeDatePropertyFilterValue = {
	type: "relative"
	value: RelativeDatePreset
}

export type RelativeToTodayDatePropertyFilterValue = {
	type: "relative_to_today"
	value: {
		direction: "past" | "next" | "this"
		count?: number
		unit: RelativeDateRangeUnit
	}
}

/**
 * Value for the `date_is_within` operator, shown as "Is between" in the UI.
 *
 * Bounds are inclusive `YYYY-MM-DD` dates; supplying only one leaves the range
 * open at the other end.
 *
 */
export type ExactRangeDatePropertyFilterValue = {
	type: "exact_range"
	value:
		| { startDate: string; endDate?: string }
		| { startDate?: string; endDate: string }
}

/**
 * Value for a date property filter.
 *
 * - `exact` matches a calendar date in `YYYY-MM-DD` format.
 * - `relative` matches a date preset such as today or tomorrow.
 * - `relative_to_today` matches a range relative to today. `unit` can be
 *   `day`, `week`, `month`, or `year`. `count` defaults to `1` when omitted
 *   and is unnecessary for `direction: "this"`.
 * - `exact_range` matches a fixed calendar range, optionally open at one end.
 *
 */
export type DatePropertyFilterValue =
	| ExactDatePropertyFilterValue
	| RelativeDatePropertyFilterValue
	| RelativeToTodayDatePropertyFilterValue
	| ExactRangeDatePropertyFilterValue

/**
 * Date property filter.
 *
 * Single-date operators accept `exact` or `relative` values.
 * `date_is_relative_to` requires a `relative_to_today` value.
 * `date_is_within` requires an `exact_range` value.
 *
 * `dateFilterMode` chooses which end of a date range the comparison reads.
 * It defaults to `"start_date"`. `"end_date"` falls back to the start date for
 * rows whose date is a single day rather than a range, and has no effect on
 * `created_time` / `last_edited_time` properties, which are never ranges.
 *
 * @example Exact date
 * {
 *   type: "property",
 *   propertyId: "due",
 *   propertyType: "date",
 *   operator: "date_is_on_or_after",
 *   value: { type: "exact", value: "2025-10-03" }
 * }
 *
 * @example Relative date preset
 * {
 *   type: "property",
 *   propertyId: "due",
 *   propertyType: "date",
 *   operator: "date_is",
 *   value: { type: "relative", value: "today" }
 * }
 *
 * @example Next two months
 * {
 *   type: "property",
 *   propertyId: "due",
 *   propertyType: "date",
 *   operator: "date_is_relative_to",
 *   value: { type: "relative_to_today", value: { direction: "next", count: 2, unit: "month" } }
 * }
 *
 * @example Sprints that end this week
 * {
 *   type: "property",
 *   propertyId: "sprint",
 *   propertyType: "date",
 *   operator: "date_is_relative_to",
 *   value: { type: "relative_to_today", value: { direction: "this", unit: "week" } },
 *   dateFilterMode: "end_date"
 * }
 *
 * @example Fixed calendar range
 * {
 *   type: "property",
 *   propertyId: "due",
 *   propertyType: "date",
 *   operator: "date_is_within",
 *   value: { type: "exact_range", value: { startDate: "2026-01-01", endDate: "2026-03-31" } }
 * }
 *
 * @example Range left open at the end
 * {
 *   type: "property",
 *   propertyId: "due",
 *   propertyType: "date",
 *   operator: "date_is_within",
 *   value: { type: "exact_range", value: { startDate: "2026-01-01" } }
 * }
 *
 */
export type DatePropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> =
	| ({
			propertyType: DatePropertyTypes
			operator:
				| "date_is"
				| "date_is_after"
				| "date_is_before"
				| "date_is_on_or_after"
				| "date_is_on_or_before"
			value: ExactDatePropertyFilterValue | RelativeDatePropertyFilterValue
			dateFilterMode?: DateFilterMode
	  } & Target)
	| ({
			propertyType: DatePropertyTypes
			operator: "date_is_relative_to"
			value: RelativeToTodayDatePropertyFilterValue
			dateFilterMode?: DateFilterMode
	  } & Target)
	| ({
			propertyType: DatePropertyTypes
			operator: "date_is_within"
			value: ExactRangeDatePropertyFilterValue
			dateFilterMode?: DateFilterMode
	  } & Target)

/**
 * Filters a relation by specific pages or by the page displaying the view.
 */
export type RelationPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: Extract<PropertyType, "relation">
	operator: "relation_contains" | "relation_does_not_contain"
	/** References related pages, or the current page when rendered as a page-layout tab. */
	value:
		| { type: "exact"; value: Array<ResourceId<"page">> }
		| { type: "relative"; value: "this_page" }
} & Target

/**
 * Person property filter — matches rows whose person property contains (or
 * does not contain) the viewer (the `"me"` template variable, resolved at
 * read time).
 */
export type PersonPropertyFilter<
	Target extends { type: "property" } = BasePropertyFilter,
> = {
	propertyType: "created_by" | "last_edited_by" | "person"
	operator: "person_contains" | "person_does_not_contain"
	// TODO: Support more Person property types in the future
	value: [{ type: "relative"; value: "me" }]
} & Target

/**
 * Filter schema for filtering database views by property values.
 * Used in view definitions to specify which pages should be visible.
 *
 * Each filter targets a specific property by ID and applies a type-appropriate
 * filter operator with a comparison value.
 *
 * @example Text property filter
 * {
 *   propertyId: "name-prop",
 *   type: "property",
 *   propertyType: "text",
 *   operator: "string_contains",
 *   value: "Project"
 * }
 */
export type PropertyFilterSchema<
	Target extends { type: "property" } = BasePropertyFilter,
> =
	| TextPropertyFilter<Target>
	| NumberPropertyFilter<Target>
	| CheckboxPropertyFilter<Target>
	| SelectPropertyFilter<Target>
	| MultiSelectPropertyFilter<Target>
	| StatusPropertyFilter<Target>
	| DatePropertyFilter<Target>
	| RelationPropertyFilter<Target>
	| PersonPropertyFilter<Target>

/**
 * A view's filters. Use an advanced filter to nest `and` or `or` groups.
 */
export type FilterSchema = Array<PropertyFilterSchema | AdvancedFilterSchema>

/**
 * Combines its child filters with `and` or `or`.
 */
export type AdvancedFilterSchema = {
	type: "advanced"
	operator: "and" | "or"
	filters: FilterSchema
}

/**
 * Base view schema shared by data-source-backed view types.
 *
 * `dataSourceResourceId` must reference a data source created by the script or
 * supplied through existing resources.
 *
 * @example
 * // When creating a database with a data source
 * const db = await notion.database({
 *   resourceId: "my-database",
 *   dataSources: [{ resourceId: "my-datasource", name: "Main", properties: [...] }]
 * })
 *
 * // Views must reference that data source
 * await db.addView({
 *   resourceId: "my-table-view",
 *   type: "table",
 *   dataSourceResourceId: "my-datasource"  // REQUIRED: matches data source above
 * })
 *
 * @example
 * // A linked database can reference another script-created or existing data source
 * const linkedDatabase = await notion.database({
 *   resourceId: "linked-database",
 *   parent: { type: "resourceId", resourceId: "project-page" },
 *   views: [{
 *     resourceId: "linked-table-view",
 *     type: "table",
 *     dataSourceResourceId: "my-datasource"  // Created elsewhere or supplied through an existing collection
 *   }]
 * })
 */
export type BaseViewSchema = {
	resourceId: ResourceId
	name?: string
	/**
	 * Notion icon shown in the view tab, including tabs in database page layouts.
	 * View icons do not support emoji or uploaded files. Omit to use the default
	 * icon for the view type.
	 */
	icon?: NotionIcon
	type: Exclude<ViewType, "dashboard">
	/** Resource ID of a script-created or existing data source. */
	dataSourceResourceId: ResourceId
	/**
	 * Optional resource ID of a template page in this view's data source to use as
	 * the view default template.
	 *
	 * The referenced page must be created with `template: true` and be parented to
	 * this same data source.
	 */
	defaultTemplate?: ResourceId
	/**
	 * Optional: create this view as a linked view referenced by `<database>` tags
	 * in page content markdown or use it as a tab in a database layout. It does
	 * not attach to the database block's main view tabs.
	 */
	ephemeral?: boolean
	/** Sort rules in priority order. Omit to keep saved sorts. Use `[]` to clear them. */
	sorts?: Array<PropertyViewSortSchema>
	/** Optional filter to control which pages appear in this view. */
	filters?: FilterSchema
	/** Whether page icons are shown in this view. */
	showPageIcon?: boolean
	/** How pages open from this view. */
	openPagesIn?: "side_peek" | "center_peek" | "full_page"
}

/**
 * A form view attached to a data source.
 *
 */
export type FormViewSchema = Omit<BaseViewSchema, "type" | "icon"> & {
	type: "form"
	title?: string
	description?: string
	icon?: NotionAsCodeIcon
	cover?: PageCoverReference
	defaultTemplate?: never
	/** Forms must be attached to the original data source, not a linked view. */
	ephemeral?: never
	sorts?: never
	filters?: never
	showPageIcon?: never
	openPagesIn?: never
	questions?: Array<FormQuestion>
}

export type CalculationOperators = {
	basic:
		| "count"
		| "count_values"
		| "empty"
		| "not_empty"
		| "percent_empty"
		| "percent_not_empty"
		| "unique"
	numeric: "average" | "max" | "median" | "min" | "range" | "sum"
	date: "date_range" | "earliest_date" | "latest_date"
	count: "count"
	checkbox: "checked" | "percent_checked" | "percent_unchecked" | "unchecked"
	location: "count_values" | "unique"
}

/**
 * A Table or Timeline footer. Button and Verification have no footers.
 *
 */
export type Calculation = {
	/** Set to false for an exact count. Omit to keep the saved count limit. */
	enforceMaxAggregationLimit?: false
} & (
	| ((
			| { propertyType: "number"; resultType?: never }
			| { propertyType: "formula"; resultType: "number" }
	  ) & {
			operator: CalculationOperators["basic" | "numeric"]
			groupName?: never
	  })
	| ((
			| { propertyType: DatePropertyTypes; resultType?: never }
			| { propertyType: "formula"; resultType: "date" }
	  ) & { operator: CalculationOperators["basic" | "date"]; groupName?: never })
	| ((
			| { propertyType: "checkbox"; resultType?: never }
			| { propertyType: "formula"; resultType: "checkbox" }
	  ) & {
			operator: CalculationOperators["count" | "checkbox"]
			groupName?: never
	  })
	| {
			propertyType: "rollup"
			operator: CalculationOperators["basic" | "numeric" | "date"]
			resultType?: never
			groupName?: never
	  }
	| {
			propertyType: "status"
			operator: "count"
			resultType?: never
			groupName?: never
	  }
	| {
			propertyType: "status"
			operator: "count_per_group" | "percent_per_group"
			resultType?: never
			groupName: string
	  }
	| {
			propertyType: "location"
			operator: CalculationOperators["count" | "location"]
			resultType?: never
			groupName?: never
	  }
	| {
			propertyType: "formula"
			resultType: "text" | "block" | "person" | "select" | "array" | "undefined"
			operator: CalculationOperators["basic"]
			groupName?: never
	  }
	| {
			propertyType:
				| "auto_increment_id"
				| "created_by"
				| "email"
				| "file"
				| "last_edited_by"
				| "multi_select"
				| "person"
				| "phone_number"
				| "place"
				| "relation"
				| "select"
				| "text"
				| "title"
				| "url"
			operator: CalculationOperators["basic"]
			resultType?: never
			groupName?: never
	  }
)

/**
 * A calculation shown next to each group name. Use `count` for a row count,
 * or give the resource ID of a property in the view's data source.
 *
 */
export type GroupCalculation =
	| {
			operator: "count"
			property?: never
			propertyType?: never
			resultType?: never
			groupName?: never
			/** Set true to cap the count, or false to count every row. Omit to keep the limit, or cap a new count. */
			enforceMaxAggregationLimit?: boolean
	  }
	| GroupPropertyCalculation

/**
 * Property calculations in the group menu. The count limit only applies to
 * count operators.
 *
 */
export type GroupPropertyCalculation<C = Calculation> = C extends {
	propertyType: "status" | "location"
}
	? never
	: C extends Calculation
		? Omit<C, "operator" | "enforceMaxAggregationLimit"> & {
				property: ResourceId<"property">
			} & (
					| (C["operator"] extends CalculationOperators["count" | "checkbox"]
							? never
							: {
									operator: Extract<
										C["operator"],
										"count_values" | "unique" | "empty" | "not_empty"
									>
									/** Set false for an exact count. Omit to keep the limit, or cap a new count. */
									enforceMaxAggregationLimit?: boolean
								})
					| {
							operator: Exclude<
								C["operator"],
								"count" | "count_values" | "unique" | "empty" | "not_empty"
							>
							enforceMaxAggregationLimit?: never
					  }
				)
		: never

export type GroupByWithCalculation = GroupByFormat & {
	/** Omit to keep the saved calculation. Set null to clear it without changing the groups or footers. */
	calculation?: GroupCalculation | null
}

export type TableViewSchema = BaseViewSchema & {
	type: "table"
	/** Footers by property ref. Omit a key to keep it, set it to null to clear it, or set the whole map to null to clear all footers. */
	calculations?: {
		[property: ResourceId<"property">]: Calculation | null
	} | null
	properties?: Array<PropertyFormat>
	wrap?: boolean
	/**
	 * Show the sub-item toggle on the title column instead of the first column.
	 * `false` restores the first-column default; omit to keep the current setting.
	 */
	subitemToggleOnTitle?: boolean
	/** Hide vertical lines between table columns. Omit to keep the current setting. */
	hideVerticalLines?: boolean
	/**
	 * Freeze columns from the first through this zero-based index. Use `null` to
	 * unfreeze columns; omit to keep the current setting.
	 */
	frozenColumnIndex?: number | null
	groupBy?: GroupByWithCalculation
}

/**
 * Groups the Board into columns and, optionally, swimlanes. Swimlanes need a column grouping.
 * Outside dashboards, set each grouping's `calculation` on its own:
 *
 * ```ts
 * groupBy: {
 *   type: "select",
 *   property: "stage",
 *   calculation: { property: "amount", propertyType: "number", operator: "sum" },
 * },
 * subGroupBy: {
 *   type: "status",
 *   property: "status",
 *   calculation: { operator: "count", enforceMaxAggregationLimit: false },
 * },
 * ```
 *
 * To keep a saved calculation, leave out `calculation` on that grouping.
 * To clear it, set that grouping's `calculation` to `null`. This keeps both
 * groupings and leaves the other calculation alone.
 *
 * Export writes `calculation: null` for each grouping it can replay that has
 * no saved calculation. If a saved calculation can't be replayed, export
 * warns and leaves out `calculation` so replay won't clear it.
 */
export type BoardViewGrouping<
	Group extends GroupByFormat = GroupByWithCalculation,
> = {
	groupBy?: Group & {
		/** Color board column backgrounds. */
		colorColumns?: boolean
	}
} & (
	| { subGroupBy?: never }
	| {
			groupBy: Group
			/** Group board rows separately from the columns. */
			subGroupBy: Group
	  }
)

export type BoardViewSchema = BaseViewSchema &
	BoardViewGrouping &
	CardPresentation & {
		type: "board"
		properties?: Array<PropertyFormat>
		columns?: Array<GroupFormat>
		wrap?: boolean
	}

export type CalendarViewSchema = BaseViewSchema & {
	type: "calendar"
	properties?: Array<PropertyFormat>
	/**
	 * REQUIRED: ResourceId of the date property to use for the calendar.
	 * Must match the `resourceId` of a date property in the database schema.
	 *
	 * @example
	 * calendarBy: "due-date-prop"  // resourceId of a property of type "date"
	 */
	calendarBy: ResourceId
	showWeekends?: boolean
	/** Show a week or month. Omit to keep the current setting. */
	viewRange?: "week" | "month"
	/** Wrap page titles. */
	wrapTitle?: boolean
}

/**
 * Shows pages as map pins using a Place property from this data source.
 */
export type MapViewSchema = BaseViewSchema & {
	type: "map"
	/** Resource ID of the Place property used to position pins. */
	mapBy: ResourceId<"property">
	properties?: never
}

export type ListViewSchema = BaseViewSchema & {
	type: "list"
	properties?: Array<PropertyFormat>
	/** Click page names to edit them on desktop. Omit to keep the current setting. */
	editTitle?: boolean
	groupBy?: GroupByWithCalculation
}

export type GalleryViewSchema = BaseViewSchema &
	CardPresentation &
	LegacyGalleryPresentation & {
		type: "gallery"
		properties?: Array<PropertyFormat>
		/** Group cards by a property. Omit to keep the current grouping. */
		groupBy?: GroupByWithCalculation
		/**
		 * Set to true to wrap every card property. Set to false to keep every card
		 * property on one line, even if it was wrapped before.
		 * Omit to keep the current setting.
		 */
		wrap?: boolean
	}

export type FeedViewSchema = BaseViewSchema & {
	type: "feed"
	properties?: Array<PropertyFormat>
	wrap?: boolean
	showAuthorByline?: boolean
}

export type TimelineViewSchema = BaseViewSchema & {
	type: "timeline"
	/**
	 * Group pages on the Timeline. Set `calculation` to show a value next to
	 * each group name. Omit it to keep the saved calculation, or use `null`
	 * to clear it. This setting is separate from the Timeline table footer.
	 */
	groupBy?: GroupByWithCalculation
	calculations?: TableViewSchema["calculations"]
	properties?: Array<PropertyFormat>
	tableProperties?: Array<PropertyFormat>
	/**
	 * REQUIRED: ResourceId of the date property to use for the timeline start.
	 * Must match the `resourceId` of a date property in the database schema.
	 *
	 * @example
	 * timelineBy: "start-date-prop"  // resourceId of a property of type "date"
	 */
	timelineBy: ResourceId
	/**
	 * Optional: ResourceId of the date property to use for the timeline end
	 * (for date ranges). Must match the `resourceId` of a date property in
	 * the database schema.
	 */
	timelineByEnd?: ResourceId
	showTable?: boolean
}

/**
 * Chooses how to turn pages into one chart value, such as a count or an average.
 */
export type ChartAggregationSchema =
	| { operator: "count"; target?: never }
	| {
			operator: "sum" | "average" | "median" | "min" | "max"
			target: { type: "number"; property: ResourceId<"property"> }
	  }

/**
 * Calculates a value from a Number property. Range is highest minus lowest.
 */
export type NumberChartAggregationSchema =
	| ChartAggregationSchema
	| {
			operator: "range"
			target: { type: "number"; property: ResourceId<"property"> }
	  }

/**
 * A Number chart that counts pages or calculates a value from a Number property.
 */
export type NumberChartSchema = {
	type: "number"
	aggregation: NumberChartAggregationSchema
	/** Number charts show one value, with no bars or lines to split into stacks. */
	stackBy?: never
	height?: "small" | "medium" | "large" | "extra_large"
} & ({ showTitle: true; title?: string } | { showTitle?: false; title?: never })

/**
 * A Donut chart that counts pages or calculates Number values for each group.
 */
export type DonutChartSchema = {
	type: "donut"
	groupBy: SelectGroupByFormat | StatusGroupByFormat | CheckboxGroupByFormat
	aggregation: ChartAggregationSchema
	/** Donut slices form one set of groups, with no second set to stack. */
	stackBy?: never
	height?: "small" | "medium" | "large" | "extra_large"
}

/**
 * Groups chart dates by day, week, month, year, or relative to today.
 */
export type ChartDateGroupByFormat = GroupByFormatBase & {
	type: "date" | "created_time" | "last_edited_time"
	dateBy: "relative" | "day" | "week" | "month" | "year"
}

/**
 * Splits each bar or line into smaller groups, such as sales by region.
 */
export type ChartStackBySchema = (
	| SelectGroupByFormat
	| StatusGroupByFormat
	| CheckboxGroupByFormat
) & {
	property: ResourceId<"property">
}

/**
 * A Bar, Column, or Line chart compares groups of pages, such as sales by month.
 * One axis shows the groups; the other shows the value chosen by aggregation.
 */
export type AxisChartSchema = {
	type: "bar" | "column" | "line"
	groupBy:
		| SelectGroupByFormat
		| StatusGroupByFormat
		| ChartDateGroupByFormat
		| CheckboxGroupByFormat
	aggregation: ChartAggregationSchema
	/**
	 * Splits each bar or line into groups from this property.
	 * Omit to keep saved stacks, including stacks made in Notion.
	 * Set false to remove stacks. Omitted nested settings stay unchanged
	 * for the same property and type; a different property or type uses native defaults.
	 */
	stackBy?: false | ChartStackBySchema
	height?: "small" | "medium" | "large" | "extra_large"
}

export type ChartViewSchema = BaseViewSchema & {
	type: "chart"
	chart: NumberChartSchema | DonutChartSchema | AxisChartSchema
	properties?: never
	openPagesIn?: never
}

/**
 * A custom database view. Under development. Don't use for production workflows.
 */
export type CustomViewSchema = Omit<
	BaseViewSchema,
	| "type"
	| "sorts"
	| "filters"
	| "showPageIcon"
	| "defaultTemplate"
	| "openPagesIn"
> & {
	type: "custom"
	/**
	 * App custom block key. The key must contain at least one non-whitespace character.
	 * Under development. Don't use for production workflows.
	 * @matchesRegExp /\S/
	 */
	customBlockKey: string
	sorts?: never
	filters?: never
	properties?: never
	showPageIcon?: never
	defaultTemplate?: never
	openPagesIn?: never
}

/**
 * A property filter shared by dashboard views that use its data source.
 */
export type DashboardPropertyFilter = PropertyFilterSchema<
	{ type: "property" } & (
		| {
				/**
				 * Notion as Code property resource ID for a filter on one data source.
				 * Widgets that use this property's data source share the filter.
				 */
				propertyId: ResourceId<"property">
				propertyIds?: never
				name?: never
		  }
		| {
				/**
				 * Notion as Code property resource IDs, one property per data source.
				 * Widgets that use these data sources share the same filter.
				 */
				propertyIds: Array<ResourceId<"property">>
				propertyId?: never
				/**
				 * Name shown on a dashboard filter for two or more data sources.
				 * Omit or leave blank to show the property name.
				 */
				name?: string
		  }
	)
>

/**
 * A dashboard brings several views together in one layout.
 */
export type DashboardViewSchema = {
	type: "dashboard"
	resourceId: ResourceId<"view">
	name?: string
	/** Rows of views arranged in the dashboard. */
	rows: Array<DashboardRow>
	/**
	 * Show view icons in dashboard headings.
	 * Omit to keep the saved setting, or use the product default for a new dashboard.
	 */
	showViewIcons?: boolean
	/**
	 * Icon shown in the dashboard's database view tab. Colors are not supported.
	 * Omit to keep the saved icon, or use the product default for a new dashboard.
	 */
	icon?: Omit<NotionIcon, "color"> & { color?: never }
	dataSourceResourceId?: never
	ephemeral?: never
	defaultTemplate?: never
	/** Omit to keep saved filters. An empty list clears them. */
	filters?: Array<DashboardPropertyFilter>
	sorts?: never
}

/**
 * An ordered dashboard row.
 */
export type DashboardRow = {
	views: Array<DashboardRowView>
	/** "auto" fits content. A number sets pixels. Omit for the product default. */
	height?: "auto" | number
}

/**
 * View configuration shared by dashboard-owned views.
 */
export type BaseDashboardRowView = (
	| (Omit<
			BoardViewSchema,
			"ephemeral" | "resourceId" | "groupBy" | "subGroupBy"
	  > &
			BoardViewGrouping<GroupByFormat & { calculation?: never }>)
	| Omit<CalendarViewSchema, "ephemeral" | "resourceId">
	| Omit<ChartViewSchema, "ephemeral" | "resourceId">
	| Omit<FeedViewSchema, "ephemeral" | "resourceId">
	| ((
			| Omit<GalleryViewSchema, "ephemeral" | "resourceId" | "groupBy">
			| Omit<ListViewSchema, "ephemeral" | "resourceId" | "groupBy">
			| Omit<
					TableViewSchema,
					"ephemeral" | "resourceId" | "subitemToggleOnTitle" | "groupBy"
			  >
	  ) & {
			groupBy?: GroupByFormat & { calculation?: never }
	  })
	| Omit<TimelineViewSchema, "ephemeral" | "resourceId" | "groupBy">
) & {
	resourceId?: undefined
	ephemeral?: undefined
}

/**
 * A view displayed in a dashboard.
 */
export type DashboardRowView = BaseDashboardRowView & {
	/** Whole grid columns, at least 2. Set every width in a row, totaling 12, or omit all widths. */
	width?: number
}

export type ViewSchema =
	| TableViewSchema
	| BoardViewSchema
	| CalendarViewSchema
	| ListViewSchema
	| GalleryViewSchema
	| MapViewSchema
	| FeedViewSchema
	| TimelineViewSchema
	| ChartViewSchema
	| CustomViewSchema
	| DashboardViewSchema
	| FormViewSchema

/**
 * Checks form options when the view's data source has a declared schema.
 * Saved data sources without a schema are checked when the script runs.
 */
export type ViewForDataSources<
	DS extends Array<Pick<DataSourceSchema, "resourceId" | "properties">>,
	View extends ViewSchema,
> = View extends FormViewSchema
	? View["dataSourceResourceId"] extends DS[number]["resourceId"]
		? View & {
				questions?: Array<
					FormQuestionForProperty<
						Extract<
							DS[number],
							{ resourceId: View["dataSourceResourceId"] }
						>["properties"][number]
					>
				>
			}
		: View
	: View

/**
 * Options that control whether the script manages a database or references it.
 */
export type ResourceOptions = {
	/**
	 * Allows a script to use a database without managing its configuration.
	 * Supports databases with exactly one data source.
	 *
	 * - No saved mappings for the database, data source, properties, views, or
	 *   page layout: create the database and data source, then save their mappings.
	 * - Complete mappings: validate the database and use it as a reference without
	 *   changing its configuration, even if Notion as Code created it earlier.
	 * - Partial or invalid mappings: fail without creating a replacement.
	 *
	 * Names can differ, and extra properties and views are preserved.
	 * Omit this option or set it to false to manage the database normally.
	 * A selectable database cannot set `permissions`.
	 */
	selectable?: boolean
}

/**
 * Access for a workspace user or group on a database.
 * `editContent` lets them edit rows without changing the database setup.
 * For inline databases, choose Open as full page to view sharing.
 */
export type DatabasePermission = {
	resourceId: ResourceId<"user-ref" | "group">
	level: PermissionLevel | "editContent"
}

/**
 * Declares a database under a resource identified by its script resource ID.
 * A database can own data sources, show linked views, or do both.
 * Use a parent from the same script. Parenting to records outside the script
 * is not supported.
 */
export type DatabaseIntent = {
	resourceId: ResourceId
	parent: Parent
	/** Data sources owned by this database. An empty list creates a linked views-only database. */
	dataSources: Array<DataSourceSchema>
	views?: Array<ViewSchema>
	/**
	 * Icon for the database. Can be an emoji or a notion_icon (looked up via semantic search).
	 */
	icon?: NotionAsCodeIcon
	/**
	 * Optional cover for the database page.
	 */
	cover?: PageCoverReference
	/**
	 * Whether to hide the data source title above an inline database.
	 * Omit to keep the saved setting. New databases default to false.
	 */
	hideDataSourceTitle?: boolean
	/**
	 * Whether to hide the default database title when it is empty.
	 * Omit to keep the saved setting. New databases default to false.
	 *
	 * For a database that owns multiple data sources, including one that also links
	 * to another database, Notion otherwise generates a default title when left empty.
	 * Setting this to true would hide these default titles.
	 *
	 * Some examples look like this:
	 * - Multiple owned data sources: "First DB and Second DB"
	 * - Owned and linked data sources: "First DB and View of Other DB"
	 */
	hideDatabaseTitleIfEmpty?: boolean
	/**
	 * Optional database title, written as inline Notion Markdown.
	 * A database with one owned data source shows the data source name.
	 */
	name?: string
	/**
	 * Inline Notion Markdown. A database needs at least one data source
	 * to set a description.
	 */
	description?: string
} & (
	| (ResourceOptions & { permissions?: never })
	| {
			selectable?: false
			/**
			 * Grant or update access for workspace users or groups.
			 * Unlisted access stays the same. The runner must keep Full Access.
			 */
			permissions?: Array<DatabasePermission>
	  }
)

export type SpaceUserMember = {
	role: "page_guest" | "restricted_member" | "member" | "owner"
} & ({ userId: string } | { email: string })

/**
 * Use `true` to turn a restriction on and `false` to turn it off.
 * Leave a key out to keep the saved value. Organization policy can lock these settings.
 */
export type SpaceSettings = {
	/**
	 * Blocks public forms, page links, and Notion Sites. Requires an Enterprise
	 * workspace to turn on. Other public access blocks still apply.
	 */
	disablePublicAccess?: boolean
	/**
	 * Blocks moving or duplicating pages into other workspaces.
	 * Requires an Enterprise workspace to turn on.
	 */
	disableMoveToSpace?: boolean
	/** Blocks page exports. Requires an Enterprise workspace to turn on. */
	disableExport?: boolean
}

/**
 * Anchors a script to an existing workspace in this beta. The CLI binds the
 * resource ID to the selected workspace. In REST apply, supply the workspace
 * binding in `existingResources`.
 */
export type SpaceIntent = {
	resourceId: ResourceId
	name: string
	/**
	 * Icon for the space. Can be an emoji or a notion_icon (resolved by exact slug match or semantic search description).
	 */
	icon?: NotionAsCodeIcon
	/**
	 * Members to add when creating a workspace. CLI and REST apply don't create
	 * workspaces in this beta, so they don't apply this field.
	 */
	members?: SpaceUserMember[]
	settings?: SpaceSettings
}

/**
 * A user or group to add to a teamspace or set to an exact teamspace role.
 */
export type TeamspaceMember =
	| { resourceId: ResourceId<"user-ref" | "group">; role: "owner" }
	| {
			resourceId: ResourceId<"user-ref" | "group">
			role: "member"
			/**
			 * Omit this to use the teamspace's default member permission.
			 * To add a custom permission, you need a Business or Enterprise plan.
			 * Teamspace owners can still change an existing custom permission after a downgrade.
			 */
			permission?: PermissionLevel
	  }

export type TeamspaceAccessLevel = "default" | "open" | "closed" | "private"

/**
 * Declares a teamspace within a workspace addressed by its script resource ID.
 */
export type TeamspaceIntent = {
	resourceId: ResourceId
	name: string
	/** Required for new teamspaces. Omit to keep the saved access level. */
	accessLevel?: TeamspaceAccessLevel
	/**
	 * Sets the roles in Teamspace settings → General.
	 * When updating a teamspace, leave out either role to keep its saved value.
	 * The `edit` role (Can edit) needs a paid plan.
	 */
	defaultRoles?: {
		/** Page access for teamspace members: `view`, `comment`, `edit`, or `fullAccess`. */
		members?: PermissionLevel
		/**
		 * Page access for workspace members outside the teamspace. This role cannot
		 * give more access than `members`. Open teamspaces do not allow `noAccess`.
		 * Private teamspaces require `noAccess`. Default teamspaces must match `members`.
		 */
		everyoneElse?: PermissionLevel | "noAccess"
	}
	parent?: Parent
	/**
	 * Members to add to this teamspace or give a new direct role.
	 * Changing a user's direct role doesn't change the role they get from a group.
	 * Changing a group's role can change access for everyone in that group.
	 * Leave the list out or empty to keep existing roles.
	 */
	members?: Array<TeamspaceMember>
	/**
	 * Icon for the teamspace. Can be an emoji or a notion_icon (resolved by exact slug match or semantic search description).
	 */
	icon?: NotionAsCodeIcon
	description?: string
}

/**
 * Declares a workspace group.
 */
export type GroupIntent = {
	resourceId: ResourceId<"group">
	name: string
	/**
	 * Group members and their levels.
	 */
	members?: Array<{
		resourceId: ResourceId<"user-ref">
		level: "member" | "owner"
	}>
}

/**
 * Handle returned when declaring a group.
 */
export type GroupHandle = {
	resourceId: ResourceId<"group">
}

/**
 * A recurrence schedule supported by custom agent triggers.
 *
 * Custom agents support every database recurrence frequency, plus hourly
 * schedules. Weekdays use standard two-letter recurrence codes, while
 * monthly schedules repeat on either one day of the month or one weekday
 * occurrence.
 *
 * @example Every three hours
 * {
 *   frequency: "hour",
 *   interval: 3,
 *   start: "2026-08-17T09:00:00",
 *   timeZone: "America/Los_Angeles",
 * }
 *
 */
export type CustomAgentRecurrenceSchedule = (
	| DatabaseRecurrenceSchedule
	| HourlyRecurrenceSchedule
) & {
	type: "recurrence"
}

export type CustomAgentTriggerBase = {
	resourceId: ResourceId
	/** Whether the trigger is active. Defaults to true. */
	enabled?: boolean
}

export type CustomAgentRecurrenceTrigger = CustomAgentTriggerBase &
	CustomAgentRecurrenceSchedule

/**
 * Matches any edit to the specified property.
 */
export type PropertyEditedTriggerCondition = { type: "property_edited" }

/**
 * Matches when the specified property is empty after an edit.
 */
export type EmptyPropertyTriggerCondition = {
	type: "property_filter"
	operator: "is_empty"
}

export type TextPropertyTriggerCondition =
	| EmptyPropertyTriggerCondition
	| {
			type: "property_filter"
			operator:
				| "string_contains"
				| "string_does_not_contain"
				| "string_ends_with"
				| "string_is"
				| "string_is_not"
				| "string_starts_with"
			value: string
	  }

export type NumberPropertyTriggerCondition =
	| EmptyPropertyTriggerCondition
	| {
			type: "property_filter"
			operator:
				| "number_does_not_equal"
				| "number_equals"
				| "number_greater_than"
				| "number_greater_than_or_equal_to"
				| "number_less_than"
				| "number_less_than_or_equal_to"
			value: number
	  }

export type CheckboxPropertyTriggerCondition = {
	type: "property_filter"
	operator: "checkbox_is"
	value: boolean
}

export type SelectPropertyTriggerCondition =
	| EmptyPropertyTriggerCondition
	| {
			type: "property_filter"
			operator: "enum_is" | "enum_is_not"
			value: Array<string>
	  }

export type MultiSelectPropertyTriggerCondition =
	| EmptyPropertyTriggerCondition
	| {
			type: "property_filter"
			operator: "enum_contains" | "enum_does_not_contain"
			value: Array<string>
	  }

export type StatusPropertyTriggerCondition =
	| EmptyPropertyTriggerCondition
	| {
			type: "property_filter"
			operator: "status_is" | "status_is_not"
			value: Array<string>
	  }

/**
 * A condition on one property in a page trigger.
 * A value filter checks the page value after an edit.
 */
export type PropertyTriggerCondition =
	| PropertyEditedTriggerCondition
	| TextPropertyTriggerCondition
	| NumberPropertyTriggerCondition
	| CheckboxPropertyTriggerCondition
	| SelectPropertyTriggerCondition
	| MultiSelectPropertyTriggerCondition
	| StatusPropertyTriggerCondition

/**
 * Selects conditions by the property IDs and types in a data source schema.
 */
export type PropertyConditionsForDataSource<
	Properties extends Array<PropertySchemaDefinition>,
> = {
	[Property in Properties[number] as Property["resourceId"]]?:
		| PropertyEditedTriggerCondition
		| (Property extends {
				type: "title" | "text" | "url" | "email" | "phone_number"
		  }
				? TextPropertyTriggerCondition
				: never)
		| (Property extends { type: "number" }
				? NumberPropertyTriggerCondition
				: never)
		| (Property extends { type: "checkbox" }
				? CheckboxPropertyTriggerCondition
				: never)
		| (Property extends { type: "select" }
				? SelectPropertyTriggerCondition
				: never)
		| (Property extends { type: "multi_select" }
				? MultiSelectPropertyTriggerCondition
				: never)
		| (Property extends { type: "status" }
				? StatusPropertyTriggerCondition
				: never)
		| undefined
}

/**
 * Runs an automation when a page is added.
 */
export type PageAddedAutomationEvent = {
	type: "page_added"
}

/**
 * Runs an automation when a property is updated.
 */
export type PropertyUpdatedAutomationEvent = {
	type: "property_updated"
	/**
	 * Property edit conditions keyed by each property's resource ID.
	 *
	 * For database automations, omit this field to run on any property edit.
	 * For custom agents, omit this field and set `triggerWhenPageContentEdited: true`
	 * to watch only page content edits.
	 * TODO: Add support for any-property-edit for custom agents.
	 *
	 * An empty object is invalid.
	 *
	 * @example Trigger when the name property is edited:
	 * propertyConditions: {
	 *     "support-request-name": {
	 *         type: "property_edited",
	 *     },
	 * }
	 */
	propertyConditions?: Record<ResourceId<"property">, PropertyTriggerCondition>
}

/**
 * Watches a whole data source or pages that match a view's saved filters.
 * Set the target to one data source or one view. View filters limit triggering,
 * not the agent's access to the database.
 */
export type DataSourceOrViewTarget = {
	targetResourceId: ResourceId<"datasource" | "view">
}

/**
 * Runs when a page is added to the target data source or matches the target view.
 *
 * The custom agent automatically receives read-only access to the database that
 * contains the selected data source. If more permissive access is already
 * granted, that access is used.
 */
export type CustomAgentPageAddedTrigger = CustomAgentTriggerBase &
	PageAddedAutomationEvent &
	DataSourceOrViewTarget & {
		/** Whether to wait for follow-up edits before the agent runs. Defaults to true. */
		waitForEditsToFinish?: boolean
	}

/**
 * Runs when selected properties or page content are edited in the selected
 * data source.
 *
 * The custom agent automatically receives read-only access to the database
 * that contains the selected data source. If more permissive access is already
 * granted, that access is used.
 *
 * Omit `propertyConditions` and set `triggerWhenPageContentEdited` to `true`
 * to run the agent only when page content is edited.
 * When a listed property changes, the agent checks value filters against the
 * page after the edit. If value filters are present, at least one must match.
 * A `property_edited` entry selects a property to watch without a value test.
 */
export type CustomAgentPropertyUpdatedTrigger = CustomAgentTriggerBase &
	PropertyUpdatedAutomationEvent & {
		targetResourceId: ResourceId<"datasource">
		/**
		 * Whether page content edits also run the agent. Set this with
		 * `propertyConditions` to watch both property and page content edits.
		 * Defaults to false.
		 */
		triggerWhenPageContentEdited?: boolean
		/**
		 * Whether to wait for follow-up edits before the agent runs. Defaults to
		 * true.
		 */
		waitForEditsToFinish?: boolean
	}

/**
 * Runs when a page in the target data source is moved to Trash. For a view
 * target, the page must match the view's filters before deletion.
 *
 * The custom agent automatically receives read-only access to the database that
 * contains the selected data source. If more permissive access is already
 * granted, that access is used.
 */
export type CustomAgentPageRemovedTrigger = CustomAgentTriggerBase &
	DataSourceOrViewTarget & {
		type: "page_removed"
	}

/**
 * Runs when someone adds a comment to a page in the selected data source.
 *
 * The custom agent automatically receives read-only access to the database that
 * contains the selected data source. If more permissive access is already
 * granted, that access is used.
 */
export type CustomAgentCommentAddedTrigger = CustomAgentTriggerBase & {
	type: "comment_added"
	targetResourceId: ResourceId<"datasource">
}

/**
 * Runs when a meeting note in the target data source finishes summarizing. For
 * a view target, the page must match the view's filters when this occurs.
 *
 * The custom agent automatically receives read-only access to the database that
 * contains the selected data source. If more permissive access is already
 * granted, that access is used.
 */
export type CustomAgentMeetingNoteSummarizedTrigger = CustomAgentTriggerBase &
	DataSourceOrViewTarget & {
		type: "meeting_note_summarized"
	}

/**
 * Defines when a custom agent runs automatically.
 */
export type CustomAgentTrigger =
	| CustomAgentRecurrenceTrigger
	| CustomAgentPageAddedTrigger
	| CustomAgentPropertyUpdatedTrigger
	| CustomAgentPageRemovedTrigger
	| CustomAgentCommentAddedTrigger
	| CustomAgentMeetingNoteSummarizedTrigger

/**
 * Access levels for sharing pages and databases with users, groups, or custom agents.
 */
export type PermissionLevel = "comment" | "edit" | "fullAccess" | "view"

/**
 * Grants a custom agent access to a page or database resource.
 */
export type CustomAgentAccess = {
	resourceId: ResourceId
	level: PermissionLevel
}

/**
 * URL trust settings for a custom agent.
 *
 * Set `{ type: "all" }` to trust every HTTP and HTTPS URL. URL trust is
 * independent from `webAccess`: an agent can trust URLs without being granted
 * web search access.
 *
 * Set `{ type: "list", urls: [...] }` to trust up to 20 listed URL globs. An
 * empty list disables URL trust.
 */
export type CustomAgentTrustedUrls =
	| {
			type: "all"
	  }
	| {
			type: "list"
			urls: Array<string>
	  }

/**
 * Defines an event that runs a database automation.
 */
export type DatabaseAutomationEventTrigger =
	| PageAddedAutomationEvent
	| PropertyUpdatedAutomationEvent

/**
 * Runs a database automation on a recurring schedule.
 *
 * Database automations support daily through yearly schedules. Unlike custom
 * agent triggers, they do not support hourly schedules.
 */
export type DatabaseAutomationRecurrenceTrigger = DatabaseRecurrenceSchedule & {
	type: "recurrence"
}

/**
 * One or more event triggers, or exactly one recurrence trigger.
 */
export type DatabaseAutomationTriggerConfiguration =
	| {
			/**
			 * How the configured trigger conditions are combined. `all` requires every
			 * condition to occur. `any` requires at least one. Defaults to `all`. `any`
			 * cannot combine page-added with an any-property-updated trigger.
			 */
			triggerOperator?: "all" | "any"
			triggers: Array<DatabaseAutomationEventTrigger>
	  }
	| {
			/**
			 * A recurrence is the automation's only trigger.
			 * Trigger operators apply only to event triggers.
			 */
			triggers: [DatabaseAutomationRecurrenceTrigger]
			triggerOperator?: never
	  }

/**
 * A database automation that runs ordered actions when its triggers fire.
 * The workspace must be on the Plus plan or higher.
 */
export type DatabaseAutomationIntentBase = {
	resourceId: ResourceId
	name?: string
	/** Whether the automation is active. Defaults to true. */
	enabled?: boolean
	targetResourceId: ResourceId<"datasource">
	actions: Array<AutomationAction>
}

export type DatabaseAutomationIntent = DatabaseAutomationIntentBase &
	DatabaseAutomationTriggerConfiguration

/**
 * Options for declaring an automation with `DataSourceHandle.addAutomation()`.
 * The handle supplies the target data source.
 */
export type ChildDatabaseAutomationArgs = Omit<
	DatabaseAutomationIntentBase,
	"targetResourceId"
> &
	DatabaseAutomationTriggerConfiguration

export type DatabaseAutomationHandle = {
	resourceId: ResourceId
}

/**
 * Arguments for creating a custom agent.
 *
 * Custom agents are AI agents scoped to a Notion workspace.
 *
 */
export type CustomAgentIntent = {
	resourceId: ResourceId
	name: string
	/** Emoji or Notion icon. Omit to use the default agent avatar. */
	icon?: EmojiIcon | NotionIcon
	/**
	 * Markdown instructions that tell the agent how to behave. The string
	 * is parsed as markdown and materialized into a hidden instruction
	 * page (a block tree under the agent's own space), and
	 * `workflow.data.instructions` is set to a `block_page` pointer to
	 * that page rather than to the raw text.
	 *
	 * Use standard markdown — headings, lists, bold, links, etc. — and
	 * the agent runtime will see the rendered page content. Plain text
	 * also works: it becomes a single paragraph block on the instruction
	 * page.
	 *
	 * When omitted, the workflow row is created without instructions.
	 */
	instructions?: string
	/**
	 * Inference model identifier for this agent. Currently supports a
	 * curated subset:
	 * - `"ambrosia-tart-high"` — Opus 4.8 (High)
	 * - `"opal-quince-medium"` — GPT 5.5 (Medium)
	 * - `"almond-croissant-low"` — Sonnet 4.6 (Low)
	 *
	 * When omitted the agent inherits the workspace default model.
	 *
	 * TODO: Externalize the model names. These are internal codename
	 * slugs that rotate with model releases; we need a stable external
	 * naming scheme before this becomes a real public surface.
	 * [ref:custom_agent_model_externalize]
	 */
	model?: "ambrosia-tart-high" | "opal-quince-medium" | "almond-croissant-low"
	/**
	 * Whether the agent can use the Web Browser and unrestricted internet access.
	 * When omitted, the agent's current setting is left unchanged.
	 */
	browserUse?: boolean
	/**
	 * Whether the agent can use web search. Defaults to `false` when omitted for
	 * a new agent. When updating an existing agent, omitting this field preserves
	 * its current web access and domain restrictions.
	 */
	webAccess?: boolean
	/**
	 * URL trust policy for this agent. `{ type: "all" }` allows every HTTP and
	 * HTTPS URL, while `{ type: "list", urls: [...] }` allows only the listed URL
	 * globs. For a new agent, omitting this field leaves URL trust disabled; for
	 * an existing agent, omission preserves the current URL trust policy.
	 */
	trustedUrls?: CustomAgentTrustedUrls
	/**
	 * Grants the agent access to pages and databases.
	 *
	 * Each entry must reference a page or database created earlier in the same
	 * script or pre-seeded as an existing resource. If an entry references another
	 * resource (for example, a teamspace or workspace), the finalize step throws.
	 *
	 * Enabled data-source triggers require reader access
	 * to the database that contains each data source. The helper recomputes this
	 * minimum from all effective triggers, including existing triggers omitted from
	 * an update. If an explicit grant has a stronger role, the helper retains it.
	 *
	 * For an existing custom agent, omit this field or provide an empty list to
	 * preserve current page and database grants. Each listed resource adds a grant
	 * or replaces its existing grant with the listed role. Grants for unlisted
	 * resources remain unchanged.
	 */
	access?: Array<CustomAgentAccess>
	/**
	 * Triggers that can run this agent automatically.
	 *
	 * Newly created custom agents include Notion's standard @mention trigger by
	 * default. That trigger is not configured through this field and is preserved
	 * when Notion as Code updates the trigger types it manages.
	 *
	 * Each listed custom agent trigger is either created or updated by `resourceId`.
	 * Existing triggers that are not listed are left unchanged. An undefined or
	 * empty array also leaves existing triggers unchanged.
	 */
	triggers?: Array<CustomAgentTrigger>
}

/**
 * Handle returned when creating a custom agent.
 * Use its `resourceId` to refer to the agent.
 */
export type CustomAgentHandle = {
	resourceId: ResourceId
}

/**
 * Arguments for creating a child page through a page, teamspace, or space
 * handle. The handle supplies the parent automatically. Pages added through a
 * space handle are private to the user running the script.
 */
export type ChildPageArgs = Omit<
	PageIntent,
	"parent" | "updateExisting" | "template" | "recurrence"
>

/**
 * Arguments for creating a child database through a page, teamspace, or space
 * handle. The handle supplies the parent automatically. Databases added through
 * a space handle are private to the user running the script.
 */
export type ChildDatabaseArgs<
	DS extends {
		resourceId: ResourceId
		name: string
		properties: PropertySchemaDefinition[]
	}[] = [],
	Views extends ViewSchema[] = ViewSchema[],
> = Omit<DatabaseIntent, "parent" | "dataSources" | "selectable" | "views"> & {
	dataSources?: DS
	views?: (Views & NoInfer<ViewForDataSources<DS, Views[number]>[]>) | undefined
}

/**
 * Handle returned when creating a page.
 *
 * IMPORTANT: When using pages in relations, you must use the page resourceId, not the full PageHandle.
 *
 * @example Correct usage in relations
 * const projectPage = await projectsDS.addPage({ ... })
 * const issueProps = {
 *   Project: notion.relation([projectPage.resourceId])  // Use resourceId, not projectPage directly
 * }
 *
 * @example Incorrect usage (will cause type error)
 * const issueProps = {
 *   Project: notion.relation([projectPage])  // ERROR: PageHandle is not assignable to string
 * }
 */
export type PageHandle = {
	resourceId: ResourceId<"page">
	/** Add a database to this page */
	addDatabase: <
		const DS extends {
			resourceId: ResourceId
			name: string
			properties: PropertySchemaDefinition[]
		}[] = [],
		const Views extends ViewSchema[] = ViewSchema[],
	>(
		args: ChildDatabaseArgs<DS, Views>,
	) => DatabaseHandle<DS>
	/** Add a page to this page */
	addPage(args: ChildPageArgs): PageHandle
}

/**
 * Handle for a data source declared by the script, with types inferred from its schema.
 */
export type DataSourceHandle<P extends PropertySchemaDefinition[]> = {
	resourceId: ResourceId
	/** Literal snapshot of the data source's properties at database creation */
	schema: P
	/** Check trigger conditions against this data source's declared properties. */
	propertyConditions(
		conditions: PropertyConditionsForDataSource<P>,
	): Record<ResourceId<"property">, PropertyTriggerCondition>
	addPage(args: {
		resourceId: ResourceId
		/**
		 * Icon for the page. Can be an emoji or a notion_icon (resolved by exact slug match or semantic search description).
		 */
		icon?: NotionAsCodeIcon
		/**
		 * Properties for the database page, matching the schema defined in the data source.
		 * Must include values for required properties (e.g., the title property).
		 * @example
		 * properties: { Name: notion.text("Task"), Status: "Done" }
		 */
		properties: PropertiesInputForSchema<P>
		/**
		 * Optional page content in Notion flavored markdown format.
		 * When provided, the markdown will be parsed into blocks and added as children of the page.
		 *
		 * NOTE: The page title must be set via the title property in `properties`, NOT from content.
		 * Content markdown is only used to generate child blocks.
		 */
		content?: string
		/**
		 * Whether this page should be created as a data source template.
		 */
		template?: boolean
		/**
		 * Controls how often this template is duplicated. If a recurrence already
		 * exists, the provided schedule updates it. Otherwise, a new recurrence is
		 * created. An undefined recurrence leaves existing recurrence state unchanged.
		 * Requires `template: true`.
		 */
		recurrence?: DatabaseRecurrenceSchedule
		/** Cover image. Use a URL in CLI and public API workflows. */
		cover?: PageCoverReference
		/** Grant workspace users or groups access to this row or template. */
		permissions?: PageIntent["permissions"]
		/**
		 * Whether the page renders full width (no side margins).
		 */
		fullWidth?: boolean
	}): PageHandle
	/**
	 * Adds a database automation owned by this data source.
	 * The workspace must be on the Plus plan or higher.
	 */
	addAutomation(args: ChildDatabaseAutomationArgs): DatabaseAutomationHandle
}

/**
 * Handle returned when creating a database.
 */
export type DatabaseHandle<
	DS extends {
		resourceId: ResourceId
		properties: PropertySchemaDefinition[]
	}[],
> = {
	resourceId: ResourceId
	dataSources: {
		[DataSource in DS[number] as DataSource["resourceId"]]: DataSourceHandle<
			DataSource["properties"]
		>
	}
	/** Get a data source handle by ID with schema-aware typing. */
	getDataSource: <DataSourceResourceId extends DS[number]["resourceId"]>(
		id: DataSourceResourceId,
	) => DataSourceHandle<
		Extract<DS[number], { resourceId: DataSourceResourceId }>["properties"]
	>
	/**
	 * Adds a view, even when the database has no data sources or inline views.
	 * New views follow declaration order; existing tabs keep their order.
	 */
	addView: <const View extends ViewSchema>(
		view: View & NoInfer<ViewForDataSources<DS, View>>,
	) => void
}

/**
 * Handle returned when creating a teamspace.
 *
 * @example Creating a page in a teamspace
 * const teamspace = await notion.teamspace({ ... })
 *
 * // Using the addPage convenience method
 * const page = await teamspace.addPage({
 *   resourceId: "my-page",
 *   properties: { title: notion.text("Page Title") }
 * })
 *
 * // Or using notion.page() directly
 * const page = await notion.page({
 *   resourceId: "my-page",
 *   parent: { type: "resourceId", resourceId: teamspace.resourceId },
 *   properties: { title: notion.text("Page Title") }
 * })
 */
export type TeamspaceHandle = {
	resourceId: ResourceId
	/** Add a database to this teamspace */
	addDatabase: <
		const DS extends {
			resourceId: ResourceId
			name: string
			properties: PropertySchemaDefinition[]
		}[] = [],
		const Views extends ViewSchema[] = ViewSchema[],
	>(
		args: ChildDatabaseArgs<DS, Views>,
	) => DatabaseHandle<DS>
	/** Add a page to this teamspace */
	addPage(args: ChildPageArgs): PageHandle
}

export type SpaceHandle = {
	resourceId: ResourceId
	addTeamspace(args: Omit<TeamspaceIntent, "parent">): TeamspaceHandle
	/** Add a private database to this workspace */
	addDatabase: <
		const DS extends {
			resourceId: ResourceId
			name: string
			properties: PropertySchemaDefinition[]
		}[] = [],
		const Views extends ViewSchema[] = ViewSchema[],
	>(
		args: ChildDatabaseArgs<DS, Views>,
	) => DatabaseHandle<DS>
	/** Add a private page to this workspace */
	addPage(args: ChildPageArgs): PageHandle
}

/**
 * Refers to an existing user without creating or inviting one.
 */
export type UserRefIntent = {
	resourceId: ResourceId<"user-ref">
	email: string
}

/**
 * Intent for adding a view to a database.
 * Emitted separately from the database intent to allow streaming output
 * without needing to buffer views until the database is finalized.
 *
 */
export type ViewIntent = {
	/** The resourceId of the database to add the view to */
	databaseResourceId: ResourceId
	/** The view configuration */
	view: ViewSchema
}

/**
 * File attachment in the shared build output. The CLI and public API don't
 * apply this intent.
 *
 */
export type FileAttachmentIntent = {
	/** Resource ID of the file from the file manifest */
	resourceId: ResourceId
	/** Resource ID of the parent page to attach the file to */
	parentResourceId: ResourceId
	/**
	 * Property name on the parent page to set the file as value.
	 * Only applicable when the parent is a database page with a file property.
	 */
	propertyName?: string
}

/**
 * Discriminated union of all intent types for sandbox output.
 * Each intent includes a `type` discriminator and the corresponding args.
 *
 */
export type NotionAsCodeIntent =
	| ({ type: "space" } & SpaceIntent)
	| ({ type: "teamspace" } & TeamspaceIntent)
	| ({ type: "group" } & GroupIntent)
	| ({ type: "database" } & DatabaseIntent)
	| ({ type: "database_automation" } & DatabaseAutomationIntent)
	| ({ type: "page" } & PageIntent)
	| ({ type: "view" } & ViewIntent)
	| ({ type: "file_attachment" } & FileAttachmentIntent)
	| ({ type: "custom_agent" } & CustomAgentIntent)
	| ({ type: "user_ref" } & UserRefIntent)

// Property value helper functions

export type DateTimeInput = {
	start: string
	end?: string
	timeZone?: string
}

export type VerificationInput =
	| {
			state: "verified"
			// Set the verification expiration with notion.datetime(...); omit it for indefinite verification.
			datetime?: TextValue
	  }
	| { state: "unverified" }

export type VerificationPropertyValue = VerificationInput & {
	type: "verification"
}

/**
 * Property types supported by Notion as Code scripts.
 */
export type PropertyType =
	| "title"
	| "text"
	| "number"
	| "select"
	| "multi_select"
	| "status"
	| "date"
	| "checkbox"
	| "url"
	| "email"
	| "phone_number"
	| "relation"
	| "rollup"
	| "created_time"
	| "last_edited_time"
	| "created_by"
	| "last_edited_by"

/**
 * Specification for Notion Markdown page content and custom-agent instructions.
 * This includes all block types, rich text formatting, and XML elements.
 * Used for page and database page content and custom-agent instructions.
 */
export type NotionAsCodeMarkdownSpec = `# Notion-flavored Markdown

CommonMark + GFM tables, task lists, strikethrough; custom emoji :smile:; inline math $...$; display math uses bare $$ lines around the equation (never same-line $$...$$ or \\[...\\]); citations [^URL] only (no footnotes). Notion XML tags below. Never write other HTML tags (e.g. <div>, <details>, <figure>, <small>, <sup>, <sub>, <mark>); they are saved as literal text.

Rules:
- Escape literal tags in text as \\<tag> or &lt;tag&gt;; never inside code or mention labels, which are already literal.
- Always fence code blocks; never indent them. One-copyable-block rule: make the opening and closing fence longer than the longest backtick run in the content. Triple-backtick content requires four-backtick outer fences; never use triple backticks both outside and inside.
- Hard line break = trailing \\ replacing the space before it. Empty paragraph = <p />.
- Blocks (tables, lists, headings, etc.) start on new lines after blank lines, never inline.

Inline tags:
- <b>, <i>, <s>, <u> (the only underline); required when styled text has leading/trailing spaces.
- <span color="..." discussion-urls="url,url">text</span>; nest to combine: <span color="orange"><u>word</u></span>.
- Use <mention url="{{URL}}">Label</mention> or <mention url="{{URL}}" /> for mentioning Notion entities user://..., pageOrCollectionViewBlock://... or an HTTPS URL, collection://..., agent://..., group://.... Database mentions use type="database" to distinguish them from page mentions. Regular links use [text](url).
- <date start="YYYY-MM-DD" end="YYYY-MM-DD" start-time="HH:mm" end-time="HH:mm" time-zone="IANA_TZ" />
- <link-preview url="..." source="..." /> is a read-only marker. Preserve it when editing existing content; never add one to create a link preview.

Block tags: always use the tag form when a block needs attributes, children, or edge whitespace — <quote> not >, <li> not -. Most accept color="gray|brown|orange|yellow|green|blue|purple|pink|red" (text) or _bg forms like "blue_bg" (background). Color a whole block or cell with its color attribute; use <span color> only for words inside text.

One container shape for <p>, <h1>-<h4>, <quote>, <toggle heading="h1|h2|h3|h4" color="...">, <li color="..."> in <ul>/<ol type="1|a|i">, <column> in <columns>, <tab icon="emoji or Notion Icon"> in <tabs>, <mail to="..." cc="..." bcc="..." from="..." subject="..." attachments="url,url">, <meeting-notes>:

<quote color="purple_bg">
Title text

- child bullet

<callout icon="💡" color="yellow_bg">
Callout body child
</callout>
</quote>

The title/label is body text right after the opening tag, never an attribute. Children follow a blank line — plain Markdown, no <p> wrappers or > prefixes. Blank lines touching the opening or closing tags become stray whitespace; never pad. <p /> = empty title.

Plain <h1>-<h4> have no children: nested blocks become siblings. For children, use <toggle heading="h1|h2|h3|h4">.

Other blocks:
- Plain 1. lists cycle 1., a., i. by nesting depth using Notion's default numbering; <ol type="a|i"> explicitly uses letters or Roman numerals, respectively.
- <todo checked="true|false"> when a todo needs color; else - [ ] / - [x].
- <equation color="...">x + y = z</equation>
- <table-of-contents color="..." />
- Media: ![caption](url) or <image source="..." color="...">caption</image>. Put images in separate blocks with blank lines between them. Use <pdf source="...">caption</pdf> or its equivalent for <file>, <audio>, <video>, <bookmark>, <embed>. <external_object_instance integration="github|figma|google_drive">Name</external_object_instance> creates an integration embed.
- <file source="..." url="...">Caption</file> is a file page. If nested, load and update the file page at its own url. Change only source to the exact upload reference (<file source="UPLOAD_REFERENCE" />). Preserve the caption and any existing url.
- "HTML", "HTML block", "HTML artifact", and "HTML embed" all mean an HTML attachment rendered with <embed>. Never create one as a code block or file block.
- <page url="..." color="...">Title</page>; represents a subpage on the current page. Remove tag deletes the subpage. Omit url only when creating a new subpage.
- <folder url="...">Title</folder>; represents an existing folder. Use loadFolder (or fetch in MCP) to read its immediate children, then follow nested folder URLs to continue traversing. Preserve the tag unless intentionally moving or deleting the folder; folders cannot be created from Markdown.
- <database url="..." data-source-url="..." inline="true|false" icon="emoji" wiki="true|false" color="...">Title</database>; same url/title rules. Wiki databases set wiki="true"; their pages use parent type "page" with the wiki page URL, not "dataSource".
- <synced-block url="...">...</synced-block> is an original synced block; omit url for new. <synced-block-reference url="..." notice="...">...</synced-block-reference> shows an original from elsewhere. Copy its url from an existing <synced-block> or <synced-block-reference>; a page url is never valid, so a whole page cannot be synced. If no such url is available, don't add a reference (even an empty one) or a note; tell the user why in your reply. To add a reference, leave it empty. Content inside a new reference replaces the original's content everywhere it appears. Only edit the children of a reference that's already on the page, and only to change the original.
- <meeting-notes attendees="user://id,..." view-url="..." legacy="true">Title<meeting-notes-section-notes>Notes</meeting-notes-section-notes><meeting-notes-section-summary>Summary</meeting-notes-section-summary></meeting-notes>; for an existing meeting note, edit the text inside <meeting-notes-section-summary> or <meeting-notes-section-notes> as requested, preserving the wrappers and other sections. For new meeting notes, omit view-url, legacy, and the summary section. legacy="true" marks an older meeting notes block that isn't a page; keep it as is. An existing <meeting-notes> may also have an optional read-only <meeting-notes-section-transcript> child: a "Transcript omitted" body means the transcript was not loaded, so follow its instructions to load it; never edit its contents, and never add it to new meeting notes.
- <custom-block definition-id="UUID" url="..." />; places an instance of a custom block definition deployed in this workspace. Use a self-closing tag on its own line; the instance inherits the definition's bindings. Omit url for a new instance; readback adds its instance URL. Preserve that URL when editing, reordering, or moving an existing instance.
- Columns: <columns><column ratio="50">...</column><column ratio="50">...</column></columns>. ratio is an optional percentage of the column-list width.

Tables:
- Pipe tables (escape | in cells as \\|) for plain tables; <table> only for styled ones; never mix the two.
- <table fit-page-width="true|false" header-row="true|false" header-column="true|false">, optional <colgroup><col width="180" color="..." /></colgroup>, <tr color="..."> rows, <th>/<td color="..."> cells.
- Cells are inline-only (<br /> for line breaks); copy the existing cells' formatting when adding rows (pad with blank lines if the existing cells do).

Notion as Code page content and custom-agent instructions: use bare resource IDs
for readability. Use url="resourceId" on <page> and <database> for an existing
child, and data-source-url="resourceId" for a linked data source or view.
Use <mention url="pageResourceId">Label</mention> for a page,
<mention url="databaseResourceId" type="database">Label</mention> for a database,
<mention url="dataSourceResourceId" type="data-source">Label</mention> for a data source,
and <mention url="userResourceId" type="user">Name</mention> for a user ref.
Create the user ref with notion.userRef({ resourceId: "userResourceId", email: "alice@example.com" }).
The script resolves resource IDs when applying the content.`
