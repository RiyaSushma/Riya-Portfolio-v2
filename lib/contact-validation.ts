/** Shared by the contact form (client) and /api/contact (server), so both enforce the same rules. */
export type Field = "name" | "email" | "message";

export const MSG_MAX = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_BAD = /[\d<>@#$%^&*()_=+[\]{}|\\/:;"~`!?]/;

export function validate(field: Field, raw: string): string | undefined {
  const v = raw.trim();
  if (field === "name") {
    if (!v) return "Please enter your name.";
    if (v.length < 2) return "Name must be at least 2 characters.";
    if (v.length > 60) return "Name must be 60 characters or fewer.";
    if (NAME_BAD.test(v)) return "Name can't contain numbers or special characters.";
  }
  if (field === "email") {
    if (!v) return "Please enter your email address.";
    if (v.length > 100) return "Email must be 100 characters or fewer.";
    if (!EMAIL_RE.test(v)) return "Enter a valid email, like you@example.com.";
  }
  if (field === "message") {
    if (!v) return "Please write a message.";
    if (v.length < 10) return "Message must be at least 10 characters.";
    if (v.length > MSG_MAX) return `Message must be ${MSG_MAX} characters or fewer.`;
  }
  return undefined;
}
