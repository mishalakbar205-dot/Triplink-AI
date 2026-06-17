// seed.js
// Seeds MongoDB with sample Pakistani tourist places
// Run: node src/seed.js

require('./config/env');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Place = require('./models/Place');

const { samplePlaces } = require('./data/samplePlaces');

// ── Seed Function ──
const seedDatabase = async () => {
    try {
        await connectDB();

        // Check how many places already exist
        const existingCount = await Place.countDocuments();
        console.log(`📊 Existing places in database: ${existingCount}`);

        if (existingCount >= 20) {
            console.log('✅ Database already has enough places. Skipping seed.');
            process.exit(0);
        }

        // Insert only places that don't already exist (by name)
        let inserted = 0;
        let skipped = 0;

        for (const place of samplePlaces) {
            const exists = await Place.findOne({ name: place.name, city: place.city });
            if (exists) {
                skipped++;
                continue;
            }
            await Place.create(place);
            inserted++;
        }

        console.log('');
        console.log('🌱 ================================');
        console.log(`🌱  Seed Complete!`);
        console.log(`🌱  Inserted: ${inserted} places`);
        console.log(`🌱  Skipped:  ${skipped} (already exist)`);
        console.log(`🌱  Total:    ${await Place.countDocuments()} places`);
        console.log('🌱 ================================');
        console.log('');

        process.exit(0);

    } catch (error) {
        console.error('❌ Seed error:', error.message);
        process.exit(1);
    }
};

seedDatabase();
