import { useEffect } from "react";
import { normalizeStructuredDataUrls, withTrailingSlash } from '../lib/siteUrls.js';

function setMeta(attribute, key, content) {
    let element = document.querySelector(`meta[${attribute}="${key}"]`);
    if (!content) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }
    element.setAttribute("content", content);
}

function setLinkRel(rel, href) {
    let element = document.querySelector(`link[rel="${rel}"]`);
    if (!href) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement("link");
        element.setAttribute("rel", rel);
        document.head.appendChild(element);
    }
    element.setAttribute("href", href);
}

export default function Seo({
    title,
    description,
    canonical,
    image,
    type = "website",
    noindex = false,
    jsonLd,
}) {
    const canonicalUrl = withTrailingSlash(canonical);
    useEffect(() => {
        if (title) document.title = title;
        setMeta("name", "description", description);
        setLinkRel("canonical", canonicalUrl);

        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", canonicalUrl);
        setMeta("property", "og:type", type);
        setMeta("property", "og:image", image);
        setMeta("name", "twitter:card", image ? "summary_large_image" : "summary");
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);
        setMeta("name", "twitter:image", image);
        setMeta("name", "robots", noindex ? "noindex,follow" : null);

        let structuredData = document.getElementById("page-json-ld");
        if (!jsonLd) {
            // Keep matching prerendered data on pages without a client schema.
            // A route change must never leave the previous page's data behind.
            if (noindex || structuredData?.dataset.pageUrl !== canonicalUrl) structuredData?.remove();
        } else {
            if (!structuredData) {
                structuredData = document.createElement("script");
                structuredData.id = "page-json-ld";
                structuredData.type = "application/ld+json";
                document.head.appendChild(structuredData);
            }
            structuredData.dataset.pageUrl = canonicalUrl || "";
            structuredData.textContent = JSON.stringify(normalizeStructuredDataUrls(jsonLd));
        }
    }, [title, description, canonicalUrl, image, type, noindex, jsonLd]);

    return null;
}
