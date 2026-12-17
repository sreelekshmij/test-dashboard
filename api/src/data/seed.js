const { connectDatabase, disconnectDatabase } = require('../config/database');
const Usage = require('../models/usage.model');
const source = require('./service-usage.json');
const { normalizeUsage } = require('../services/normalize.service');

async function seed() {
  const { records, quality } = normalizeUsage(source);
  console.log('Source data quality:', quality);
  await connectDatabase();
  await Usage.init();
  // Upsert the supplied dataset without deleting other records.
  const result = await Usage.bulkWrite(records.map((record) => ({
    updateOne: {
      filter: { service: record.service, date: record.date, region: record.region },
      update: { $set: record },
      upsert: true
    }
  })));
  console.log(`Inserted ${result.upsertedCount} records; matched ${result.matchedCount} existing records.`);
}

seed().catch((error) => {
  console.error('Import failed. Check MONGODB_URI and database access.', error.name);
  process.exitCode = 1;
}).finally(disconnectDatabase);
