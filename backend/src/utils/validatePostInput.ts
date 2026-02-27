import sanitizeHtml from "sanitize-html";
import validator from "validator";

export function validateAndSanitizePostInput(input: {
  title?: string;
  content?: string;
  image_url?: string;
}) {
  const errors: string[] = [];
  const cleaned: { title?: string; content?: string; image_url?: string } = {};

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) errors.push("Title is required");
    if (title.length > 100) errors.push("Title must be 100 characters or less");
    cleaned.title = sanitizeHtml(title);
  }

  if (input.content !== undefined) {
    const content = input.content.trim();
    if (content.length > 1000) errors.push("Content must be 1000 characters or less");
    cleaned.content = sanitizeHtml(content, {
      allowedTags: ["b", "i", "em", "strong", "a", "p"],
      allowedAttributes: { a: ["href"] }
    });
  }

  if (input.image_url !== undefined) {
    const url = input.image_url.trim();
    if (url && !validator.isURL(url)) errors.push("Invalid image URL");
    cleaned.image_url = sanitizeHtml(url);
  }

  return { errors, cleaned };
}
