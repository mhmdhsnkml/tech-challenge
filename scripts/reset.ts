import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function main() {
  console.log('Stopping and removing docker containers...');
  try {
    await execAsync('docker compose down -v');
    console.log('Docker containers stopped and removed');
  } catch (error) {
    console.error('Error stopping docker containers:', error);
    process.exit(1);
  }

  console.log('Starting docker containers...');
  try {
    await execAsync('docker compose up -d');
    console.log('Docker containers started');
  } catch (error) {
    console.error('Error starting docker containers:', error);
    process.exit(1);
  }

  console.log('Waiting for postgres to be healthy...');
  await new Promise((resolve) => setTimeout(resolve, 5000));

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

  console.log('Database reset complete');
}

main();
