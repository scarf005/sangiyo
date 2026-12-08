import { defineConfig } from "vite-plus"
import react from "@vitejs/plugin-react-swc"

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	base: "/sangiyo/",
	build: {
		target: "es2022",
		rollupOptions: { input: ["src/data.json", "index.html"] },
		sourcemap: true,
	},
	fmt: { semi: false, useTabs: true, printWidth: 80 },
	lint: {
		ignorePatterns: ["dist/**"],
		options: { typeAware: true, typeCheck: true },
	},
	test: { include: ["scripts/**/*.test.ts"] },
	staged: { "*": "vp check --no-error-on-unmatched-pattern" },
})
