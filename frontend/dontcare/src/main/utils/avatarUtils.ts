/**
 * Avatar utilities for generating default avatars and initials
 */

/**
 * Checks if a name contains Korean characters
 *
 * @param name - The name to check
 * @returns True if the name contains Korean characters
 */
function isKoreanName(name: string): boolean {
  // Check for Korean characters (Hangul Syllables: U+AC00 ~ U+D7AF)
  return /[\uAC00-\uD7AF]/.test(name);
}

/**
 * Generates initials from a user's name
 *
 * @param name - The user's full name
 * @returns The initials or default avatar
 *
 * @example
 * generateInitials('John Doe') // returns 'JD'
 * generateInitials('Maria') // returns 'MA'
 * generateInitials('') // returns 'U'
 * generateInitials('김철수') // returns '김'
 */
export function generateInitials(name: string): string {
  if (!name || typeof name !== 'string') {
    return 'U'; // Default for "User"
  }

  const trimmedName = name.trim();

  if (trimmedName.length === 0) {
    return 'U';
  }

  // For Korean names, return only the first character
  if (isKoreanName(trimmedName)) {
    return trimmedName.charAt(0);
  }

  // For non-Korean names, use the existing logic
  // Split by spaces and filter out empty strings
  const nameParts = trimmedName.split(/\s+/).filter((part) => part.length > 0);

  if (nameParts.length === 0) {
    return 'U';
  }

  if (nameParts.length === 1) {
    // Single name: take first 2 characters
    const singleName = nameParts[0];
    if (!singleName) return 'U';

    return singleName.length >= 2
      ? singleName.substring(0, 2).toUpperCase()
      : singleName.toUpperCase().padEnd(1, 'U');
  }

  // Multiple names: take first character of first two names
  const firstName = nameParts[0];
  const secondName = nameParts[1];

  if (!firstName || !secondName) {
    return firstName ? firstName.charAt(0).toUpperCase() : 'U';
  }

  const firstInitial = firstName.charAt(0);
  const secondInitial = secondName.charAt(0);

  return (firstInitial + secondInitial).toUpperCase();
}

/**
 * Creates a default avatar string from user information
 * Uses the name to generate initials, with fallback handling
 *
 * @param userName - The user's name
 * @returns Avatar string (initials)
 */
export function createDefaultAvatar(userName?: string): string {
  return generateInitials(userName || '');
}
