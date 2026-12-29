import shield from '@iconify-icons/solar/shield-check-bold-duotone';
import code from '@iconify-icons/solar/code-bold-duotone';
import lock from '@iconify-icons/solar/lock-keyhole-bold-duotone';
import fingerprint from '@iconify-icons/solar/fingerprint-bold-duotone';
import bug from '@iconify-icons/solar/bug-bold-duotone';
import key from '@iconify-icons/solar/key-bold-duotone';
import radar from '@iconify-icons/solar/radar-2-bold-duotone';
import database from '@iconify-icons/solar/database-check-bold-duotone';
import cloud from '@iconify-icons/solar/cloud-cog-bold-duotone';
import cpu from '@iconify-icons/solar/cpu-bolt-bold-duotone';

// IDs are stored in article frontmatter. Append new entries without reordering.
const topics = [
	[shield, /ngfw|waf|firewall|shield|hardening|security|безопасност|защит/i],
	[code, /code|develop|программир|разработ|код|devsecops|ci-cd/i],
	[lock, /lock|password|парол|шифр|encrypt/i],
	[fingerprint, /fingerprint|auth|sso|mfa|идентиф|аутентиф/i],
	[bug, /bug|cve|vulnerab|уязвим|ошибк/i],
	[key, /key|ssh|tls|pki|ключ|сертификат/i],
	[radar, /radar|monitor|siem|мониторинг|обнаружен/i],
	[database, /database|sql|backup|баз[аы] данных|резервн/i],
	[cloud, /cloud|kubernetes|docker|облак|облач/i],
	[cpu, /cpu|hardware|firmware|процессор|прошивк/i]
] as const;

export function coverFor(slug: string, saved: unknown) {
	let seed = 2166136261;
	for (const char of slug) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
	const pinned = typeof saved === 'number' && Number.isInteger(saved) && saved >= 0 && saved < 10 + topics.length;
	const topic = topics.findIndex(([, pattern]) => pattern.test(slug));
	const motif = pinned ? saved : topic >= 0 ? 10 + topic : seed % 10;
	const angle = pinned ? 0 : ((seed >>> 8) % 13) - 6;
	if (motif < 10) return { motif, angle };

	const [icon] = topics[motif - 10];
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${icon.body}</svg>`;
	return { motif, angle, symbol: 'data:image/svg+xml,' + encodeURIComponent(svg) };
}
