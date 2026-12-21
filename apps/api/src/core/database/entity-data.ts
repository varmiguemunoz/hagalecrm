type DataKeys<Entity> = { [Key in keyof Entity]: Entity[Key] extends (...args: never[]) => unknown ? never : Key }[keyof Entity]

type EntityData<Entity> = Pick<Entity, DataKeys<Entity>>

export type { EntityData }
