export const SITE_ORIGIN = 'https://onepiecedevilfruits.com';

// Match the directory URLs served by Netlify. Add the slash to the pathname,
// before any query or fragment, and leave assets and external URLs alone.
export function withTrailingSlash(value) {
    if (typeof value !== 'string') return value;
    const absolute = value === SITE_ORIGIN || ['/', '?', '#'].some(separator => value.startsWith(`${SITE_ORIGIN}${separator}`));
    const prefix = absolute ? SITE_ORIGIN : '';
    const remainder = absolute ? value.slice(SITE_ORIGIN.length) : value;
    const relative = absolute && (!remainder || /^[?#]/.test(remainder)) ? `/${remainder}` : remainder;
    if (!relative.startsWith('/') || relative.startsWith('//')) return value;

    const boundary = relative.search(/[?#]/);
    const pathname = boundary < 0 ? relative : relative.slice(0, boundary);
    const suffix = boundary < 0 ? '' : relative.slice(boundary);
    if (/\/[^/]+\.[^/]+$/.test(pathname)) return value;
    return `${prefix}${pathname.replace(/\/+$/, '')}/${suffix}`;
}

export function siteUrl(path = '/') {
    return withTrailingSlash(new URL(path, `${SITE_ORIGIN}/`).href);
}

const PAGE_URL_FIELDS = new Set(['@id', 'url', 'item', 'sameAs', 'mainEntityOfPage']);

export function normalizeStructuredDataUrls(value, field = '') {
    if (typeof value === 'string') return PAGE_URL_FIELDS.has(field) ? withTrailingSlash(value) : value;
    if (Array.isArray(value)) return value.map(item => normalizeStructuredDataUrls(item, field));
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeStructuredDataUrls(item, key)]));
    }
    return value;
}
