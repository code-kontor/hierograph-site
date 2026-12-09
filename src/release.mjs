// The last release of Hierograph: shown next to the GitHub icon in the header
// (src/components/SocialIcons.astro), and put in place of `VERSION` in the docs' code
// blocks (src/release-in-code.mjs).
//
// The build asks GitHub for the latest release, once per build. If that fails (no
// network, rate limit, GitHub down), it falls back to FALLBACK, so a deploy never breaks
// on it. The deploy workflow rebuilds the site every night, so a new release shows up by
// the next morning; start the workflow by hand to show it at once.

const FALLBACK = '0.4.0';
const LATEST = 'https://api.github.com/repos/code-kontor/hierograph/releases/latest';

async function latestRelease() {
	try {
		/** @type {Record<string, string>} */
		const headers = {
			Accept: 'application/vnd.github+json',
			'User-Agent': 'hierograph-site-build',
		};
		// In the deploy workflow, the job's token lifts GitHub's limit for anonymous requests.
		if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
		const response = await fetch(LATEST, { headers, signal: AbortSignal.timeout(5000) });
		if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
		const { tag_name } = await response.json();
		const version = tag_name?.match(/^v?(\d+\.\d+\.\d+)$/)?.[1];
		if (!version) throw new Error(`unexpected tag ${JSON.stringify(tag_name)}`);
		return version;
	} catch (error) {
		console.warn(`[release] Using ${FALLBACK}: the latest release could not be read (${error}).`);
		return FALLBACK;
	}
}

/** The version of the last release, such as 0.4.0. Fetched once per build. */
export const RELEASE = latestRelease();
