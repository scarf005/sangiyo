// txml 5.2 ships types that its package.json "exports" does not expose.
declare module "txml" {
	export function parse(xml: string, options?: { simplify?: boolean }): unknown
}
