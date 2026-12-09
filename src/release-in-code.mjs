// An Expressive Code plugin: puts the last release of Hierograph in place of the
// placeholder `VERSION` in the docs' code blocks, so their commands always name the
// current release. The copy button copies the result. The version comes from
// src/release.mjs; the plugin is registered in astro.config.mjs.
import { RELEASE } from './release.mjs';

const PLACEHOLDER = /\bVERSION\b/g;

export default function releaseInCode() {
	return {
		name: 'hierograph-release',
		hooks: {
			preprocessCode: async ({ codeBlock }) => {
				const release = await RELEASE;
				for (const line of codeBlock.getLines()) {
					// From the end, so earlier columns stay valid after each edit.
					const matches = [...line.text.matchAll(PLACEHOLDER)].reverse();
					for (const m of matches) line.editText(m.index, m.index + m[0].length, release);
				}
			},
		},
	};
}
