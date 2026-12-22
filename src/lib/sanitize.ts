import sanitizeHtmlLib, { type IOptions } from 'sanitize-html';

/**
 * Shared HTML escaping, URL protocol validation, and parser-based HTML sanitization utilities.
 * Uses `sanitize-html` (htmlparser2 AST parser) instead of regex parsing to protect against mXSS/parser differentials.
 */

const ALLOWED_TAGS = [
  'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'col', 'colgroup',
  'dd', 'del', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'ins', 'li',
  'mark', 'ol', 'p', 'pre', 's', 'small', 'span', 'strong', 'sub', 'sup',
  'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
  'iframe',
];

const ALLOWED_IFRAME_HOSTS = [
  'dart.fss.or.kr',
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
];

const ALLOWED_IFRAME_HOST_SET = new Set(ALLOWED_IFRAME_HOSTS);

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validate navigation/link URLs (blocks javascript:, vbscript:, data:, protocol-relative //, etc.).
 * Returns null if the URL is unsafe or empty.
 */
export function sanitizeUrl(rawUrl: string | null | undefined, allowDataImage = false): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Strip control characters and whitespace used to evade protocol checks
  const normalized = trimmed.replace(/[\u0000-\u0020\u007F-\u009F]+/g, '');
  const lower = normalized.toLowerCase();

  // Reject HTML entity encoded protocols before browser decoding
  if (/&#\d+|&#x[0-9a-f]+/i.test(normalized)) {
    return null;
  }

  // Relative paths or hash links (never protocol-relative //)
  if (
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }

  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(normalized)) {
    return trimmed;
  }

  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  ) {
    return trimmed;
  }

  return null;
}

function isAllowedIframeSrc(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' && ALLOWED_IFRAME_HOST_SET.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function sanitizeStyleValue(style: string): string {
  return style
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\\/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/url\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/@import/gi, '')
    .replace(/behavior\s*:/gi, '')
    .replace(/-moz-binding\s*:/gi, '')
    .trim();
}

const SANITIZE_OPTIONS: IOptions = {
  allowedTags: ALLOWED_TAGS,
  disallowedTagsMode: 'discard',
  nonTextTags: [
    'style', 'script', 'textarea', 'option', 'noscript',
    'object', 'embed', 'applet', 'svg', 'math', 'template',
  ],
  allowedAttributes: {
    '*': ['align', 'class', 'data-list', 'dir', 'style', 'title'],
    a: ['href', 'rel', 'target', 'title', 'class', 'style'],
    img: ['src', 'alt', 'width', 'height', 'class', 'style', 'title'],
    table: ['border', 'cellpadding', 'cellspacing', 'width', 'height', 'align', 'class', 'style'],
    td: ['colspan', 'rowspan', 'scope', 'valign', 'align', 'width', 'height', 'class', 'style'],
    th: ['colspan', 'rowspan', 'scope', 'valign', 'align', 'width', 'height', 'class', 'style'],
    tr: ['align', 'valign', 'class', 'style'],
    thead: ['align', 'valign', 'class', 'style'],
    tbody: ['align', 'valign', 'class', 'style'],
    tfoot: ['align', 'valign', 'class', 'style'],
    col: ['width', 'align', 'class', 'style'],
    colgroup: ['width', 'align', 'class', 'style'],
    iframe: ['src', 'width', 'height', 'title', 'class', 'style', 'frameborder', 'scrolling', 'allowfullscreen'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: {
    img: ['http', 'https', 'data'],
  },
  allowProtocolRelative: false,
  allowedIframeHostnames: ALLOWED_IFRAME_HOSTS,
  enforceHtmlBoundary: true,
  exclusiveFilter: (frame) => {
    if (frame.tag === 'iframe') {
      return !isAllowedIframeSrc(frame.attribs.src || '');
    }
    return false;
  },
  transformTags: {
    '*': (tagName, attribs) => {
      const nextAttribs = { ...attribs };
      if (typeof nextAttribs.style === 'string') {
        const cleanedStyle = sanitizeStyleValue(nextAttribs.style);
        if (cleanedStyle) {
          nextAttribs.style = cleanedStyle;
        } else {
          delete nextAttribs.style;
        }
      }
      return { tagName, attribs: nextAttribs };
    },
    a: (tagName, attribs) => {
      const nextAttribs = { ...attribs };
      if (typeof nextAttribs.href === 'string') {
        const safeHref = sanitizeUrl(nextAttribs.href, false);
        if (safeHref) {
          nextAttribs.href = safeHref;
        } else {
          delete nextAttribs.href;
        }
      }
      if (typeof nextAttribs.target === 'string') {
        const t = nextAttribs.target.trim().toLowerCase();
        if (t === '_blank') {
          nextAttribs.target = '_blank';
          nextAttribs.rel = 'noopener noreferrer';
        } else if (t === '_self') {
          nextAttribs.target = '_self';
        } else {
          delete nextAttribs.target;
        }
      }
      if (typeof nextAttribs.style === 'string') {
        const cleanedStyle = sanitizeStyleValue(nextAttribs.style);
        if (cleanedStyle) nextAttribs.style = cleanedStyle;
        else delete nextAttribs.style;
      }
      return { tagName, attribs: nextAttribs };
    },
    img: (tagName, attribs) => {
      const nextAttribs = { ...attribs };
      if (typeof nextAttribs.src === 'string') {
        const safeSrc = sanitizeUrl(nextAttribs.src, true);
        if (safeSrc) {
          nextAttribs.src = safeSrc;
        } else {
          delete nextAttribs.src;
        }
      }
      if (typeof nextAttribs.style === 'string') {
        const cleanedStyle = sanitizeStyleValue(nextAttribs.style);
        if (cleanedStyle) nextAttribs.style = cleanedStyle;
        else delete nextAttribs.style;
      }
      return { tagName, attribs: nextAttribs };
    },
    iframe: (tagName, attribs) => {
      const nextAttribs = { ...attribs };
      if (typeof nextAttribs.src !== 'string' || !isAllowedIframeSrc(nextAttribs.src)) {
        delete nextAttribs.src;
      } else {
        nextAttribs.src = nextAttribs.src.trim();
      }
      if (typeof nextAttribs.style === 'string') {
        const cleanedStyle = sanitizeStyleValue(nextAttribs.style);
        if (cleanedStyle) nextAttribs.style = cleanedStyle;
        else delete nextAttribs.style;
      }
      return { tagName, attribs: nextAttribs };
    },
  },
};

/**
 * Sanitize untrusted/CMS HTML before passing to dangerouslySetInnerHTML.
 * Preserves legitimate Quill / table / layout markup while blocking XSS vectors via AST HTML parsing.
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return '';
  return sanitizeHtmlLib(String(html), SANITIZE_OPTIONS);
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
