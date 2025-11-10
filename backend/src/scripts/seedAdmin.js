import bcrypt from 'bcryptjs';
import { connectMongo } from '../config/db.js';
import { User } from '../models/User.js';

async function main() {
  await connectMongo();
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const name = process.env.ADMIN_NAME || 'Admin';
  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 10);
    user = await User.create({ name, email, passwordHash, role: 'Admin' });
    console.log('Created admin user:', email);
  } else {
    console.log('Admin already exists:', email);
  }
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
