require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { calculateCharge } = require('../utils/calculateCharge');

const seedDatabase = async () => {
  try {
    await connectDB();

    // Drop legacy User collection if present from earlier revision
    const collections = await mongoose.connection.db.listCollections({ name: 'User' }).toArray();
    if (collections.length > 0) {
      await mongoose.connection.db.dropCollection('User');
    }

    await Promise.all([
      Parcel.deleteMany({}),
      Hub.deleteMany({}),
      Customer.deleteMany({}),
    ]);

    const customers = await Customer.create([
      {
        name: 'Aarav Sharma',
        email: 'customer@swiftparcel.dev',
        password: 'Password@123',
        phone: '+91 9876543210',
        role: 'customer',
      },
      {
        name: 'Priya Nair',
        email: 'priya.nair@swiftparcel.dev',
        password: 'Password@123',
        phone: '+91 9823456781',
        role: 'customer',
      },
      {
        name: 'Rohan Mehta',
        email: 'rohan.mehta@swiftparcel.dev',
        password: 'Password@123',
        phone: '+91 9811223344',
        role: 'customer',
      },
      {
        name: 'Vikram Singh',
        email: 'agent@swiftparcel.dev',
        password: 'Password@123',
        phone: '+91 9765432109',
        role: 'agent',
      },
      {
        name: 'Neha Kulkarni',
        email: 'neha.agent@swiftparcel.dev',
        password: 'Password@123',
        phone: '+91 9755443322',
        role: 'agent',
      },
      {
        name: 'Siddharth Verma',
        email: 'admin@swiftparcel.dev',
        password: 'Password@123',
        phone: '+91 9900112233',
        role: 'admin',
      },
    ]);

    const [aarav, priya, rohan, vikram, neha] = customers;

    const hubs = await Hub.create([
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
      {
        name: 'Mumbai Central Logistics Hub',
        city: 'Mumbai',
        pincode: '400008',
        isOperational: true,
      },
      {
        name: 'Delhi NCR Sorting Center',
        city: 'New Delhi',
        pincode: '110037',
        isOperational: true,
      },
      {
        name: 'Bengaluru Tech Park Hub',
        city: 'Bengaluru',
        pincode: '560001',
        isOperational: true,
      },
    ]);

    const [ahmHub, suratHub, _vadodaraHub, mumbaiHub, delhiHub, blrHub] = hubs;

    const parcelSeeds = [
      {
        trackingId: 'SP1765180000101',
        customerId: aarav._id,
        originHubId: ahmHub._id,
        destinationCity: 'Surat',
        weightKg: 2.0,
        serviceType: 'standard',
        charge: calculateCharge(2.0, 'standard'),
        status: 'booked',
        lastUpdatedBy: aarav._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Ahmedabad Central Hub' },
        ],
      },
      {
        trackingId: 'SP1765180000102',
        customerId: aarav._id,
        originHubId: suratHub._id,
        destinationCity: 'Mumbai',
        weightKg: 2.0,
        serviceType: 'express',
        charge: calculateCharge(2.0, 'express'),
        status: 'in-transit',
        lastUpdatedBy: vikram._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Surat Distribution Hub' },
          { status: 'in-transit', updatedBy: vikram._id, note: 'Dispatched via express corridor' },
        ],
      },
      {
        trackingId: 'SP1765180000103',
        customerId: aarav._id,
        originHubId: blrHub._id,
        destinationCity: 'Hyderabad',
        weightKg: 4.5,
        serviceType: 'express',
        charge: calculateCharge(4.5, 'express'),
        status: 'out-for-delivery',
        lastUpdatedBy: neha._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Bengaluru Tech Park Hub' },
          { status: 'in-transit', updatedBy: vikram._id, note: 'Arrived at Hyderabad sorting facility' },
          { status: 'out-for-delivery', updatedBy: neha._id, note: 'Assigned to final-mile van' },
        ],
      },
      {
        trackingId: 'SP1765180000104',
        customerId: aarav._id,
        originHubId: delhiHub._id,
        destinationCity: 'Jaipur',
        weightKg: 1.5,
        serviceType: 'standard',
        charge: calculateCharge(1.5, 'standard'),
        status: 'delivered',
        lastUpdatedBy: vikram._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Delhi NCR Sorting Center' },
          { status: 'in-transit', updatedBy: vikram._id, note: 'Linehaul transit' },
          { status: 'out-for-delivery', updatedBy: vikram._id, note: 'Out for delivery in Jaipur' },
          { status: 'delivered', updatedBy: vikram._id, note: 'Delivered and signed by recipient' },
        ],
      },
      {
        trackingId: 'SP1765180000105',
        customerId: aarav._id,
        originHubId: mumbaiHub._id,
        destinationCity: 'Pune',
        weightKg: 3.0,
        serviceType: 'standard',
        charge: calculateCharge(3.0, 'standard'),
        status: 'cancelled',
        lastUpdatedBy: aarav._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Mumbai Central Logistics Hub' },
          { status: 'cancelled', updatedBy: aarav._id, note: 'Cancelled by customer' },
        ],
      },
      {
        trackingId: 'SP1765180000106',
        customerId: priya._id,
        originHubId: mumbaiHub._id,
        destinationCity: 'Ahmedabad',
        weightKg: 5.0,
        serviceType: 'express',
        charge: calculateCharge(5.0, 'express'),
        status: 'booked',
        lastUpdatedBy: priya._id,
        statusHistory: [
          { status: 'booked', updatedBy: priya._id, note: 'Booked at Mumbai Central Logistics Hub' },
        ],
      },
      {
        trackingId: 'SP1765180000107',
        customerId: rohan._id,
        originHubId: delhiHub._id,
        destinationCity: 'Chandigarh',
        weightKg: 1.0,
        serviceType: 'standard',
        charge: calculateCharge(1.0, 'standard'),
        status: 'delivered',
        lastUpdatedBy: neha._id,
        statusHistory: [
          { status: 'booked', updatedBy: rohan._id, note: 'Booked at Delhi NCR Sorting Center' },
          { status: 'in-transit', updatedBy: neha._id, note: 'In transit' },
          { status: 'out-for-delivery', updatedBy: neha._id, note: 'Out for delivery' },
          { status: 'delivered', updatedBy: neha._id, note: 'Delivered' },
        ],
      },
    ];

    await Parcel.insertMany(parcelSeeds);

    console.log('Seed completed successfully:');
    console.log(`- Customers created: ${customers.length}`);
    console.log(`- Hubs created: ${hubs.length}`);
    console.log(`- Parcels created: ${parcelSeeds.length}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
