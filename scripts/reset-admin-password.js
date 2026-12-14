import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from '../server/db.js';

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.RESET_ADMIN_PASSWORD || '';
if (!email || password.length < 12) {
  console.error('Set ADMIN_EMAIL and RESET_ADMIN_PASSWORD (minimum 12 characters) in your environment.');
  process.exit(1);
}
try {
  const [result] = await db.execute(
    'UPDATE users SET password_hash=? WHERE email=? AND role=\'admin\'',
    [await bcrypt.hash(password, 12), email]
  );
  if (!result.affectedRows) throw new Error('Administrator account not found. Check ADMIN_EMAIL.');
  console.log(`Password updated for ${email}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
