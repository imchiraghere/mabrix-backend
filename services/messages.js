export const AUTH_MESSAGES = Object.freeze({
  EMAIL_PASSWORD_REQUIRED: "Email and password are required.",
  USER_NOT_FOUND: "This user email does not exist, please check and try again.",
  INVALID_CREDENTIALS: "Invalid credentials. Please use valid credentials.",
  ACCOUNT_REVOKED: "Account access has been revoked. Please contact your administrator.",
  EMAIL_EXISTS: "Email already exists.",
  CANNOT_DELETE_SELF: "You cannot delete your own account.",
  CURRENT_NEW_PASSWORD_REQUIRED: "Current and new password are required.",
  CURRENT_PASSWORD_MISMATCH: "Current password does not match.",
  PASSWORD_CHANGED_SUCCESS: "Password changed successfully.",
  TOKEN_REQUIRED: "Authentication token required.",
  INVALID_TOKEN: "Invalid or expired token.",
  ACCESS_DENIED: "Access denied. You do not have permission to perform this action.",
});

export const USER_MESSAGES = Object.freeze({
  NOT_FOUND: "User not found.",
  REQUIRED_FIELDS: "Name, email and password are required.",
});

export const FILE_MESSAGES = Object.freeze({
  NO_FILE_UPLOADED: "No file was uploaded.",
  INVALID_FILE_FIELD: "Invalid file field.",
  FILE_URL_REQUIRED: "file_url parameter is required.",
  UNSUPPORTED_TYPE: "Unsupported file type. Please upload supported file type(s).",
  UPLOAD_SUCCESS: "File uploaded successfully.",
  NOT_FOUND: "File not found.",
  FILE_TOO_LARGE: "File is larger than the allowed size for this type.",
  PROCESS_NOT_FOUND: "Processing job not found.",
  PROCESS_NOT_READY: "Processing is not finished yet.",
  PROCESS_NOT_SUPPORTED: "This file cannot be processed. Only images and videos can be processed.",
  INVALID_PROCESS_MODE: "Invalid processing mode for this file type.",
  PROCESS_CANCELLED: "Processing cancelled.",
  PROCESS_FAILED: "Could not process this file. Please upload the actual file instead.",
});

export const PAGE_MESSAGES = Object.freeze({
  NOT_FOUND: "Page not found.",
  INVALID_PAGE_KEY: "Invalid page key.",
  INVALID_SECTION: "Invalid section.",
});

export const SETTINGS_MESSAGES = Object.freeze({
  NOT_FOUND: "Settings not found.",
  INVALID_SECTION: "Invalid settings section.",
  INVALID_VALUES: "Please correct these settings",
});

export const BLOG_MESSAGES = Object.freeze({
  NOT_FOUND: "Blog not found.",
  SLUG_EXISTS: "A blog with this slug already exists.",
});

export const PRODUCT_MESSAGES = Object.freeze({
  NOT_FOUND: "Product not found.",
  SLUG_EXISTS: "A product with this slug already exists.",
});

export const SCHEME_MESSAGES = Object.freeze({
  NOT_FOUND: "Scheme not found.",
  SLUG_EXISTS: "A scheme with this slug already exists.",
});

export const PORTFOLIO_MESSAGES = Object.freeze({
  NOT_FOUND: "Portfolio project not found.",
});

export const TESTIMONIAL_MESSAGES = Object.freeze({
  NOT_FOUND: "Testimonial not found.",
});

export const POPUP_MESSAGES = Object.freeze({
  NOT_FOUND: "Popup not found.",
});

export const MOMENT_MESSAGES = Object.freeze({
  NOT_FOUND: "Capturing moment not found.",
  INVALID_MEDIA_TYPE: "media_type must be 'photo' or 'video'.",
});

export const BULK_MESSAGES = Object.freeze({
  ITEMS_REQUIRED: "items array is required.",
});
