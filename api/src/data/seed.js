const { connectDatabase, disconnectDatabase } = require('../config/database');
const Usage = require('../models/usage.model');
const { createSampleRows } = require('./sample');
const { normalizeUsage } = require('../services/normalize.service');

async function seed() {
  const { records, quality } = normalizeUsage(createSampleRows());
  await connectDatabase();
  await Usage.init();
  // Insert missing sample records only. Existing records are preserved.
  const result = await Usage.bulkWrite(records.map((record) => ({
    updateOne: {
      filter: { service: record.service, date: record.date },
      update: { $setOnInsert: record },
      upsert: true,
      timestamps: false
    }
  })));
  console.log('Sample data quality:', quality);
  console.log(`Inserted ${result.upsertedCount} records; ${records.length - result.upsertedCount} already existed.`);
}

seed().catch((error) => {
  console.error('Seed failed. Check MONGODB_URI and database access.', error.name);
  process.exitCode = 1;
}).finally(disconnectDatabase);
