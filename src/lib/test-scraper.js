const { testScraper } = require('./scraper');

async function runTest() {
  console.log('Testing scraper...');
  await testScraper();
  console.log('Test completed');
}

runTest().catch(console.error);