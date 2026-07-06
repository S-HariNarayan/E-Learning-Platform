/**
 * Migration: Sync isPaid field with price > 0
 * Run: node backend/scripts/fixIsPaidField.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');

async function fixIsPaidField() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Set isPaid=true where price > 0 but isPaid is currently false
  const paidResult = await Course.updateMany(
    { price: { $gt: 0 }, isPaid: false },
    { $set: { isPaid: true } }
  );

  // Set isPaid=false where price === 0 but isPaid is currently true
  const freeResult = await Course.updateMany(
    { price: 0, isPaid: true },
    { $set: { isPaid: false } }
  );

  console.log(`✅ Fixed ${paidResult.modifiedCount} courses: set isPaid=true where price > 0`);
  console.log(`✅ Fixed ${freeResult.modifiedCount} courses: set isPaid=false where price == 0`);
  process.exit(0);
}

fixIsPaidField().catch(err => { console.error(err); process.exit(1); });
