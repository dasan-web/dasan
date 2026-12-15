/**
 * Shared HTML escaping, URL protocol validation, and HTML sanitization utilities.
 * Works safely in both Server Components and Client Components without DOM/jsdom dependencies.
 */

const ALLOWED_TAGS = new Set([
  'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'col', 'colgroup',
  'dd', 'del', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'ins', 'li',
  'mark', 'ol', 'p', 'pre', 's', 'small', 'span', 'strong', 'sub', 'sup',
  'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
]);

const ALLOWED_IFRAME_HOSTS = new Set([
  'dart.fss.or.kr',
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
]);

const ALLOWED_ATTRS = new Set([
  'align', 'alt', 'border', 'cellpadding', 'cellspacing', 'class',
  'colspan', 'data-list', 'dir', 'height', 'href', 'rel', 'rowspan',
  'scope', 'src', 'style', 'target', 'title', 'valign', 'width',
]);

const DANGEROUS_BLOCK_TAGS = [
  'script', 'style', 'object', 'embed', 'applet', 'form', 'input',
  'button', 'select', 'textarea', 'svg', 'math', 'meta', 'link', 'base', 'template',
];

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validate navigation/link URLs (blocks javascript:, vbscript:, data:, etc.).
 * Returns null if the URL is unsafe or empty.
 */
export function sanitizeUrl(rawUrl: string | null | undefined, allowDataImage = false): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Strip control characters and whitespace used to evade protocol checks
  const normalized = trimmed.replace(/[\u0000-\u0020\u007F-\u009F]+/g, '');
  const lower = normalized.toLowerCase();

  // Relative paths or hash links
  if (
    trimmed.startsWith('/') && !trimmed.startsWith('//') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }

  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(normalized)) {
    return trimmed;
  }

  if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('mailto:') || lower.startsWith('tel:')) {
    return trimmed;
  }

  return null;
}

function isAllowedIframeSrc(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' && ALLOWED_IFRAME_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function sanitizeStyleValue(style: string): string {
  const cleaned = style
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/url\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/@import/gi, '')
    .replace(/behavior\s*:/gi, '')
    .replace(/-moz-binding\s*:/gi, '')
    .trim();
  return cleaned;
}

function sanitizeAttributes(tagName: string, rawAttrs: string): string {
  if (!rawAttrs) return '';

  const attrs: string[] = [];
  let hasTargetBlank = false;
  let hasRel = false;
  let iframeSrcValid = false;

  const attrRegex = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const attrName = match[1].toLowerCase();
    const attrVal = match[2] ?? match[3] ?? match[4] ?? '';

    // Never allow inline event handlers or srcdoc
    if (attrName.startsWith('on') || attrName === 'srcdoc') continue;

    if (tagName === 'iframe') {
      if (attrName === 'src') {
        if (isAllowedIframeSrc(attrVal)) {
          iframeSrcValid = true;
          attrs.push(`src="${escapeHtml(attrVal.trim())}"`);
        }
        continue;
      }
      if (['width', 'height', 'title', 'class', 'style', 'frameborder', 'scrolling', 'allowfullscreen'].includes(attrName)) {
        const val = attrName === 'style' ? sanitizeStyleValue(attrVal) : attrVal;
        if (val || attrName === 'allowfullscreen') {
          attrs.push(attrName === 'allowfullscreen' ? 'allowfullscreen' : `${attrName}="${escapeHtml(val)}"`);
        }
      }
      continue;
    }

    if (!ALLOWED_ATTRS.has(attrName)) continue;

    if (attrName === 'href') {
      const safeHref = sanitizeUrl(attrVal, false);
      if (safeHref) attrs.push(`href="${escapeHtml(safeHref)}"`);
      continue;
    }

    if (attrName === 'src') {
      const safeSrc = sanitizeUrl(attrVal, tagName === 'img');
      if (safeSrc) attrs.push(`src="${escapeHtml(safeSrc)}"`);
      continue;
    }

    if (attrName === 'style') {
      const safeStyle = sanitizeStyleValue(attrVal);
      if (safeStyle) attrs.push(`style="${escapeHtml(safeStyle)}"`);
      continue;
    }

    if (attrName === 'target') {
      const targetVal = attrVal.trim().toLowerCase();
      if (targetVal === '_blank' || targetVal === '_self') {
        attrs.push(`target="${targetVal}"`);
        if (targetVal === '_blank') hasTargetBlank = true;
      }
      continue;
    }

    if (attrName === 'rel') {
      hasRel = true;
      attrs.push(`rel="${escapeHtml(attrVal)}"`);
      continue;
    }

    attrs.push(`${attrName}="${escapeHtml(attrVal)}"`);
  }

  if (tagName === 'iframe' && !iframeSrcValid) {
    return '__BLOCK_IFRAME__';
  }

  if (tagName === 'a' && hasTargetBlank && !hasRel) {
    attrs.push('rel="noopener noreferrer"');
  }

  return attrs.length > 0 ? ' ' + attrs.join(' ') : '';
}

/**
 * Sanitize untrusted/CMS HTML before passing to dangerouslySetInnerHTML.
 * Preserves legitimate Quill / table / layout markup while blocking XSS vectors.
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return '';
  let output = String(html);

  // 1. Remove HTML comments (can hide conditional comments / parser differentials)
  output = output.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Remove dangerous tags together with their contents
  for (const tag of DANGEROUS_BLOCK_TAGS) {
    const pairRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
    const singleRegex = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
    output = output.replace(pairRegex, '').replace(singleRegex, '');
  }

  // 3. Filter remaining HTML tags and sanitize attributes
  output = output.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g, (_full, slash: string, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();

    if (tag === 'iframe') {
      if (slash) return '</iframe>';
      const safeAttrs = sanitizeAttributes('iframe', rawAttrs);
      if (safeAttrs === '__BLOCK_IFRAME__') return '';
      return `<iframe${safeAttrs}>`;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }

    if (slash) {
      return `</${tag}>`;
    }

    const isSelfClosing = /\/\s*$/.test(rawAttrs);
    const cleanedRawAttrs = isSelfClosing ? rawAttrs.replace(/\/\s*$/, '') : rawAttrs;
    const safeAttrs = sanitizeAttributes(tag, cleanedRawAttrs);
    return `<${tag}${safeAttrs}${isSelfClosing ? ' /' : ''}>`;
  });

  return output;
}

/**
 * Convert bare http(s):// URLs inside text nodes of already-sanitized HTML into clickable <a> links.
 * Skips HTML tags/attributes and text already inside an existing <a>...</a> element.
 */
export function linkifyHtml(sanitizedHtml: string | null | undefined): string {
  if (!sanitizedHtml) return '';

  const tokens = String(sanitizedHtml).split(/(<[^>]+>)/g);
  let anchorDepth = 0;

  return tokens
    .map((token) => {
      if (!token) return '';
      if (token.startsWith('<') && token.endsWith('>')) {
        if (/^<a\b/i.test(token)) {
          anchorDepth++;
        } else if (/^<\/a\s*>/i.test(token)) {
          anchorDepth = Math.max(0, anchorDepth - 1);
        }
        return token;
      }

      if (anchorDepth > 0) {
        return token;
      }

      return token.replace(/https?:\/\/[^\s<>"'()[\]{}]+/gi, (rawMatch) => {
        let urlText = rawMatch;
        let trailing = '';
        while (urlText.length > 0 && /[.,;:!?]$/.test(urlText)) {
          trailing = urlText.slice(-1) + trailing;
          urlText = urlText.slice(0, -1);
        }

        const decodedUrl = urlText.replace(/&amp;/gi, '&');
        const safeHref = sanitizeUrl(decodedUrl, false);
        if (!safeHref) return rawMatch;

        return `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${urlText}</a>${trailing}`;
      });
    })
    .join('');
}
