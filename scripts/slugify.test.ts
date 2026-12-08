import { expect, test } from "vite-plus/test"
import { slugify } from "./slugify.ts"

test("slugify() removes parenthesis, spaces and dots", () => {
	expect(slugify("특근·잔업")).toBe("특근_잔업")
	expect(slugify("식사(비)지급")).toBe("식사비지급")
})
