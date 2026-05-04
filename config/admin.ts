/**
 * Dedicated configuration for administrative users.
 */
export const ADMIN_EMAILS = [
  "shouravrahman006@gmail.com",
];

/**
 * Checks if a given email is in the admin list.
 */
export const isAdmin = (email?: string | null) => {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email);
};
