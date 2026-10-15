// استفاده:  node scripts/hash-staff-password.mjs "رمز-دلخواه"
import { hashPassword } from "../lib/staff-auth/password-hash.mjs";

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('رمز را به‌عنوان آرگومان بدهید (حداقل ۸ نویسه):\n  node scripts/hash-staff-password.mjs "my-strong-password"');
  process.exit(1);
}

console.log(hashPassword(password));
