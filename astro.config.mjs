// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import releaseInCode from './src/release-in-code.mjs';

// https://astro.build/config
export default defineConfig({
	// Old URLs of renamed pages.
	redirects: {
		'/getting-started/connect-your-agent/': '/getting-started/setup/',
		'/getting-started/installation/': '/getting-started/manual-setup/',
		'/concepts/views/': '/concepts/grouping-views/',
	},
	site: 'https://hierograph.io',
	integrations: [
		starlight({
			title: 'Hierograph',
			description:
				'Hierograph makes the architecture of a JVM codebase visible, to you and to your AI agent.',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo-dark.svg',
				replacesTitle: true,
			},
			favicon: '/favicon.svg',
			customCss: ['./src/styles/custom.css'],
			// `VERSION` in the docs' code blocks becomes the last release (src/release-in-code.mjs).
			expressiveCode: { plugins: [releaseInCode()] },
			// The last release, left of the GitHub icon (src/components/SocialIcons.astro).
			components: {
				SocialIcons: './src/components/SocialIcons.astro',
				// The links to the legal notice and the privacy policy, on every page.
				Footer: './src/components/Footer.astro',
			},
			head: [
				{
					// The lightbox: images in the docs and screencasts open in it when clicked.
					tag: 'script',
					attrs: { src: '/lightbox.js', defer: true },
				},
			],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/code-kontor/hierograph' },
			],
			lastUpdated: true,
			sidebar: [
				{
					label: 'Getting started',
					items: [
						{ label: 'What is Hierograph?', slug: 'getting-started/introduction' },
						{ label: 'Set up with your agent', slug: 'getting-started/setup' },
						{ label: 'Set up manually', slug: 'getting-started/manual-setup' },
						{ label: 'Your first questions', slug: 'getting-started/first-questions' },
					],
				},
				{
					label: 'Concepts',
					items: [
						{ label: 'How it works', slug: 'concepts/how-it-works' },
						{ label: 'The hierarchical model', slug: 'concepts/hierarchical-model' },
						{ label: 'Grouping views', slug: 'concepts/grouping-views' },
						{ label: 'Restructuring views', slug: 'concepts/restructuring-views' },
						{ label: 'Keeping the graph current', slug: 'concepts/keeping-current' },
					],
				},
				// Hidden for now: the guides describe the skill-drawn pictures, which the web UI
				// supersedes. The pages are drafts (draft: true), left out of the build.
				// {
				// 	label: 'Guides',
				// 	items: [
				// 		{ label: 'Dependency structure matrix', slug: 'guides/dsm' },
				// 		{ label: 'Layered dependency graph', slug: 'guides/layered-graph' },
				// 		{ label: 'Levelized structure map', slug: 'guides/structure-map' },
				// 		{ label: 'Plan an extraction', slug: 'guides/plan-an-extraction' },
				// 	],
				// },
				{
					label: 'Web UI',
					items: [
						{ label: 'Overview', slug: 'web-ui/overview' },
						{ label: 'The Dependency explorer', slug: 'web-ui/dependency-explorer' },
					],
				},
				{
					label: 'Reference',
					items: [
						{ label: 'MCP tools', slug: 'reference/mcp-tools' },
						{ label: 'Skills', slug: 'reference/skills' },
						{ label: 'View documents', slug: 'reference/view-documents' },
						{ label: 'Maven plugin', slug: 'reference/maven-plugin' },
						{ label: 'Gradle plugin', slug: 'reference/gradle-plugin' },
						{ label: 'Limitations', slug: 'reference/limitations' },
					],
				},
			],
		}),
	],
});
