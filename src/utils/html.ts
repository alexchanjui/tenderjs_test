// src/utils/html.ts
import sanitizeHtml from "sanitize-html";

/**
 * 清理富文字內容，只保留允許的標籤與屬性
 */
export const sanitizeRichText = (html: string): string => {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "h2",
      "h3",
      "h4",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "ul",
      "ol",
      "li",
      "blockquote",
      "hr",
      "a",
      "img",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "title", "width", "height"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    allowProtocolRelative: false,
  }).trim();
};

/**
 * 確認富文字是否包含實際文字
 *
 * 空段落、換行、空白與只有圖片的內容，不算有效文字。
 */
export const hasRichTextContent = (html: string | null | undefined): boolean => {
  if (!html) return false;

  let textContent = "";

  sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
    textFilter: (text) => {
      textContent += text;
      return text;
    },
  });

  return textContent.replace(/[\s\u200B-\u200D\uFEFF]/gu, "").length > 0;
};
