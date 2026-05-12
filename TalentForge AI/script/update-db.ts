import { execSync } from 'child_process';

try {
  console.log('Running database schema push...');
  execSync('npm run db:push', { stdio: 'inherit', cwd: process.cwd() });
  console.log('Database schema updated successfully');
} catch (error) {
  console.error('Failed to update database schema:', error);
  process.exit(1);
}