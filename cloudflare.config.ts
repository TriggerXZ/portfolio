import { defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'portfolio',
		compatibilityDate: '2026-12-31',
		observability: {
			enabled: true,
			traces: {
				enabled: true
			}
		}
	}
});
