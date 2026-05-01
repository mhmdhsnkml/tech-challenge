import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function main() {
  console.log('Running drizzle-kit push...');
  try {
    await execAsync('npx drizzle-kit push --config=drizzle.config.ts');
    console.log('Schema pushed successfully');
  } catch (error) {
    console.error('Error pushing schema:', error);
    process.exit(1);
  }

  console.log('Running seed with force...');
  try {
    await execAsync('tsx src/db/seed.ts --force');
    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Error running seed:', error);
    process.exit(1);
  }

  console.log('Starting dev server with tsx watch...');
  try {
    await execAsync('npx tsx watch src/server.ts');
  } catch (error) {
    console.error('Error starting dev server:', error);
    process.exit(1);
  }
}

main();
