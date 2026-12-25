const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hashWithSalt(secret: string, salt: string): string {
  const input = `${salt}::${secret}::rifqah_v1`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      h1 ^= code + round;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (code << 1) ^ round;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
  }
  return `${salt}$${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}

export function generateSalt(): string {
  const partA = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
  const partB = Date.now().toString(16);
  return `${partA}${partB}`;
}

export function verifySaltedHash(secret: string, storedHash: string): boolean {
  const sep = storedHash.indexOf("$");
  if (sep <= 0) return false;
  const salt = storedHash.slice(0, sep);
  return hashWithSalt(secret, salt) === storedHash;
}

export interface SignUpErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function validateSignUp(name: string, email: string, password: string): SignUpErrors {
  const errors: SignUpErrors = {};
  if (name.trim().length < 2) {
    errors.name = "يرجى كتابة الاسم (حرفان على الأقل).";
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "يرجى كتابة بريد إلكتروني صحيح.";
  }
  if (password.length < 8) {
    errors.password = "يجب أن تتكون كلمة المرور من ٨ أحرف على الأقل.";
  }
  return errors;
}

export function validateSignIn(email: string, password: string): { email?: string; password?: string } {
  const errors: { email?: string; password?: string } = {};
  if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "يرجى كتابة بريد إلكتروني صحيح.";
  }
  if (password.length === 0) {
    errors.password = "يرجى كتابة كلمة المرور.";
  }
  return errors;
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
