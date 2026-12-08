require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const HUB_SEEDS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Distribution Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Regional Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    let inserted = 0;
    let existing = 0;

    for (const hub of HUB_SEEDS) {
      // Idempotent upsert by unique (name, city) to avoid duplicates on re-run
      // eslint-disable-next-line no-await-in-loop
      const result = await Hub.updateOne(
        { name: hub.name, city: hub.city },
        { $setOnInsert: hub },
        { upsert: true }
      );
      if (result.upsertedCount > 0) {
        inserted += 1;
      } else {
        existing += 1;
      }
    }

    console.log('Hub seed completed:');
    console.log(`- Inserted: ${inserted}`);
    console.log(`- Already existed: ${existing}`);
    console.log(`- Total hubs in collection: ${await Hub.countDocuments()}`);
  } catch (err) {
    console.error('Hub seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
