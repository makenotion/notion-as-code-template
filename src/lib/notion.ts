// Copied from notion-next src/cli/notionAsCode/notion.ts, the runtime the
// Notion as Code runner uses. Do not edit by hand; copy it again, with
// types.d.ts from notionAsCodeTypes.generated.ts, when new helpers ship.

import type {
	ChildDatabaseArgs,
	CustomAgentHandle,
	CustomAgentIntent,
	DataSourceHandle,
	DataSourceSchema,
	DatabaseHandle,
	DatabaseIntent,
	DateTimeInput,
	FileReference,
	GroupHandle,
	GroupIntent,
	PageHandle,
	PageIntent,
	PlaceInput,
	PropertySchemaDefinition,
	PropertyTriggerCondition,
	ResourceId,
	ResourceOptions,
	SpaceHandle,
	SpaceIntent,
	TeamspaceHandle,
	TeamspaceIntent,
	TextValue,
	UserRefIntent,
	VerificationInput,
	VerificationPropertyValue,
	ViewSchema,
} from "./types"

export type * from "./types"

export type IntentHandler = (value: unknown) => void

let intentHandler: IntentHandler | undefined

type RuntimeDatabaseIntent = Omit<
	DatabaseIntent,
	"dataSources" | "selectable"
> & {
	dataSources?: Array<DataSourceSchema>
}

/** Installs the caller-provided intent handler used by the runtime helpers. */
export function setIntentHandler(handler: IntentHandler): void {
	intentHandler = handler
}

/** Sends one intent to the caller-provided handler. */
export function intent(value: unknown): void {
	if (intentHandler === undefined) {
		throw new Error(
			"Notion as Code runtime has no intent handler. Run the script through the Notion as Code runner.",
		)
	}
	intentHandler(value)
}

/** Creates a new Notion workspace and returns a handle for adding resources. */
export function space(args: SpaceIntent): SpaceHandle {
	intent({ type: "space", ...args })
	return {
		resourceId: args.resourceId,
		addTeamspace: teamspaceArgs =>
			teamspace({
				...teamspaceArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
		addDatabase: <
			const DS extends DataSourceSchema[] = [],
			const Views extends ViewSchema[] = ViewSchema[],
		>(
			databaseArgs: ChildDatabaseArgs<DS, Views>,
		) =>
			database<DS, Views>({
				...databaseArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
		addPage: pageArgs =>
			page({
				...pageArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
	}
}

/** Creates a new teamspace and returns a handle for adding resources. */
export function teamspace(args: TeamspaceIntent): TeamspaceHandle {
	intent({ type: "teamspace", ...args })
	return {
		resourceId: args.resourceId,
		addDatabase: <
			const DS extends DataSourceSchema[] = [],
			const Views extends ViewSchema[] = ViewSchema[],
		>(
			databaseArgs: ChildDatabaseArgs<DS, Views>,
		) =>
			database<DS, Views>({
				...databaseArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
		addPage: pageArgs =>
			page({
				...pageArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
	}
}

/**
 * Declares a workspace group without changing its members.
 * CLI sessions save bindings only after a successful run. After a partial failure,
 * add already-created workspace/group bindings to the session state before retrying.
 */
export function group(args: GroupIntent): GroupHandle {
	intent({ type: "group", ...args })
	return { resourceId: args.resourceId }
}

/**
 * Declares a database and returns a schema-aware handle for its data sources.
 */
export function database<
	const DS extends Array<{
		resourceId: ResourceId
		name: string
		properties: Array<PropertySchemaDefinition>
	}> = [],
	const Views extends ViewSchema[] = ViewSchema[],
>(
	args: ChildDatabaseArgs<DS, Views> & Pick<DatabaseIntent, "parent">,
	options?: ResourceOptions,
): DatabaseHandle<DS>
export function database(
	args: RuntimeDatabaseIntent,
	options?: ResourceOptions,
) {
	const dataSourceInputs = args.dataSources ?? []
	intent({
		type: "database",
		...args,
		dataSources: dataSourceInputs,
		...(options?.selectable === undefined
			? {}
			: { selectable: options.selectable }),
	})

	const dataSources: Record<
		string,
		DataSourceHandle<Array<PropertySchemaDefinition>>
	> = {}
	for (const dataSource of dataSourceInputs) {
		const dataSourceResourceId = dataSource.resourceId
		dataSources[dataSource.resourceId] = {
			resourceId: dataSourceResourceId,
			schema: dataSource.properties,
			propertyConditions: conditions => {
				const result: Record<
					ResourceId<"property">,
					PropertyTriggerCondition
				> = {}
				for (const propertyId in conditions) {
					const condition = conditions[propertyId]
					if (condition !== undefined) {
						result[propertyId] = condition
					}
				}
				return result
			},
			addAutomation: automationArgs => {
				intent({
					type: "database_automation",
					...automationArgs,
					targetResourceId: dataSourceResourceId,
				})
				return { resourceId: automationArgs.resourceId }
			},
			addPage: pageArgs =>
				page({
					...pageArgs,
					parent: {
						type: "resourceId",
						resourceId: dataSourceResourceId,
					},
				}),
		}
	}

	return {
		resourceId: args.resourceId,
		dataSources,
		getDataSource: (id: string) => dataSources[id],
		addView: (view: ViewSchema) => {
			intent({
				type: "view",
				databaseResourceId: args.resourceId,
				view,
			})
		},
	}
}

/** Creates a new page under a page, database, or teamspace. */
export function page(args: PageIntent): PageHandle {
	intent({ type: "page", ...args })
	return {
		resourceId: args.resourceId,
		addPage: pageArgs =>
			page({
				...pageArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
		addDatabase: <
			const DS extends DataSourceSchema[] = [],
			const Views extends ViewSchema[] = ViewSchema[],
		>(
			databaseArgs: ChildDatabaseArgs<DS, Views>,
		) =>
			database<DS, Views>({
				...databaseArgs,
				parent: { type: "resourceId", resourceId: args.resourceId },
			}),
	}
}

/** Creates a new custom agent and returns its handle. */
export function customAgent(args: CustomAgentIntent): CustomAgentHandle {
	intent({ type: "custom_agent", ...args })
	return { resourceId: args.resourceId }
}

/**
 * Returns a user ref for an existing account without creating or inviting it.
 *
 * @example
 * const assignee = notion.userRef({
 *   resourceId: "assignee",
 *   email: "assignee@example.com",
 * })
 */
export function userRef(args: UserRefIntent): ResourceId<"user-ref"> {
	intent({ type: "user_ref", ...args })
	return args.resourceId
}

/** Creates a file reference for a file in the upload manifest. */
export function file(resourceId: ResourceId): FileReference {
	return { type: "file", resourceId }
}

export function text(value: string): TextValue {
	return [[value]]
}

export function number(value: number): TextValue {
	return [[String(value)]]
}

export function checkbox(value: boolean): TextValue {
	return [[value ? "Yes" : "No"]]
}

export function phone(value: string): TextValue {
	return [[value]]
}

/** Sets a place. Pass undefined to clear it; omit the property to keep it. */
export function place(value: PlaceInput | undefined): TextValue {
	return value === undefined ? [] : [["‣", [["plc", value]]]]
}

export function select(value: string): string {
	return value
}

export function status(value: string): string {
	return value
}

export function multiSelect(values: Array<string>): string {
	return values.join(",")
}

/** Creates an all-day date property value. */
export function date(startDate: string, endDate?: string): TextValue {
	const start_date = parseISODate(startDate)
	const end_date = endDate === undefined ? undefined : parseISODate(endDate)
	if (end_date !== undefined && end_date < start_date) {
		throw new Error("Date range end must be on or after start.")
	}
	const dateData = end_date
		? { type: "daterange", start_date, end_date }
		: { type: "date", start_date }
	return [["‣", [["d", dateData]]]]
}

/** Creates a date and time property value. */
export function datetime(value: DateTimeInput): TextValue {
	const timeZone = value.timeZone ?? "UTC"
	if (!isTimeZoneValid(timeZone)) {
		throw new Error(
			`Invalid time zone: ${timeZone}. Expected an IANA time zone like America/New_York`,
		)
	}
	const start = parseISODateTime(value.start)
	const end = value.end === undefined ? undefined : parseISODateTime(value.end)
	if (
		end !== undefined &&
		`${end.date}T${end.time}` < `${start.date}T${start.time}`
	) {
		throw new Error("Datetime range end must be on or after start.")
	}
	const dateData = end
		? {
				type: "datetimerange",
				start_date: start.date,
				start_time: start.time,
				end_date: end.date,
				end_time: end.time,
				time_zone: timeZone,
			}
		: {
				type: "datetime",
				start_date: start.date,
				start_time: start.time,
				time_zone: timeZone,
			}
	return [["‣", [["d", dateData]]]]
}

export function verification(
	value: VerificationInput,
): VerificationPropertyValue {
	return { type: "verification", ...value }
}

export function url(value: string): TextValue {
	return [[value, [["a", value]]]]
}

export function email(value: string): TextValue {
	return [[value, [["a", `mailto:${value}`]]]]
}

export function relation(items: Array<ResourceId>): Array<ResourceId> {
	return items
}

function parseISODate(dateString: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString)
	if (!match) {
		throw new Error(
			`Invalid ISO 8601 date: ${dateString}. Expected format like 2024-01-15`,
		)
	}
	if (
		!isValidCalendarDate(match) ||
		Number.isNaN(new Date(dateString).getTime())
	) {
		throw new Error(`Invalid date: ${dateString}`)
	}
	return dateString
}

function parseISODateTime(isoString: string): {
	date: string
	time: string
} {
	const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(isoString)
	if (!match) {
		throw new Error(
			`Invalid ISO 8601 datetime: ${isoString}. Expected format like 2024-01-15T10:30 or 2024-01-15T10:30:00Z`,
		)
	}
	if (
		!isValidCalendarDate(match) ||
		Number(match[4]) > 23 ||
		Number(match[5]) > 59 ||
		Number.isNaN(new Date(isoString).getTime())
	) {
		throw new Error(`Invalid datetime: ${isoString}`)
	}
	return { date: match[0].slice(0, 10), time: match[0].slice(11, 16) }
}

function isValidCalendarDate(match: RegExpExecArray): boolean {
	const [year, month, day] = match.slice(1, 4).map(Number)
	const value = new Date(Date.UTC(year, month - 1, day))
	return (
		value.getUTCFullYear() === year &&
		value.getUTCMonth() === month - 1 &&
		value.getUTCDate() === day
	)
}

function isTimeZoneValid(timeZone: string): boolean {
	try {
		Intl.DateTimeFormat(undefined, { timeZone })
		return true
	} catch (error) {
		if (error instanceof RangeError) {
			return false
		}
		throw error
	}
}
