const ALLOWED_IMAGE_PREFIXES = ["data:image/", "http://", "https://"];

function isPersistableImage(value) {
  if (typeof value !== "string") return false;

  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("blob:")) return false;

  return ALLOWED_IMAGE_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

export function sanitizeImageFields(payload = {}) {
  const sanitized = { ...payload };

  if ("image" in sanitized) {
    sanitized.image = isPersistableImage(sanitized.image) ? sanitized.image.trim() : "";
  }

  if ("images" in sanitized) {
    sanitized.images = Array.isArray(sanitized.images)
      ? sanitized.images.filter(isPersistableImage).map((value) => value.trim())
      : [];
  }

  if ("featuredImage" in sanitized) {
    sanitized.featuredImage = isPersistableImage(sanitized.featuredImage)
      ? sanitized.featuredImage.trim()
      : "";
  }

  return sanitized;
}
