require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { calculateCharge } = require('../utils/calculateCharge');

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Parcel.deleteMany({}),
      Hub.deleteMany({}),
      User.deleteMany({}),
    ]);

    const users = await User.create([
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

    const [aarav, priya, rohan, vikram, neha] = users;

    const hubs = await Hub.create([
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
      {
        name: 'Pune West Express Terminal',
        city: 'Pune',
        pincode: '411004',
        isOperational: true,
      },
      {
        name: 'Hyderabad Deccan Dispatch Hub',
        city: 'Hyderabad',
        pincode: '500001',
        isOperational: true,
      },
      {
        name: 'Chennai Port Freight Node',
        city: 'Chennai',
        pincode: '600001',
        isOperational: true,
      },
      {
        name: 'Ahmedabad West Annex',
        city: 'Ahmedabad',
        pincode: '380009',
        isOperational: false,
      },
    ]);

    const [mumbaiHub, delhiHub, blrHub, puneHub, hydHub, chennaiHub] = hubs;

    const parcelSeeds = [
      {
        trackingId: 'SP-20261208-A1B2C3',
        customerId: aarav._id,
        originHubId: mumbaiHub._id,
        destinationCity: 'Bengaluru',
        weightKg: 2.0,
        serviceType: 'standard',
        charge: calculateCharge(2.0, 'standard'),
        status: 'booked',
        lastUpdatedBy: aarav._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Mumbai Central Logistics Hub' },
        ],
      },
      {
        trackingId: 'SP-20261208-D4E5F6',
        customerId: aarav._id,
        originHubId: puneHub._id,
        destinationCity: 'New Delhi',
        weightKg: 2.0,
        serviceType: 'express',
        charge: calculateCharge(2.0, 'express'),
        status: 'in-transit',
        lastUpdatedBy: vikram._id,
        statusHistory: [
          { status: 'booked', updatedBy: aarav._id, note: 'Booked at Pune West Express Terminal' },
          { status: 'in-transit', updatedBy: vikram._id, note: 'Dispatched on Pune-Delhi air cargo' },
        ],
      },
      {
        trackingId: 'SP-20261207-G7H8I9',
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
        trackingId: 'SP-20261205-J1K2L3',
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
        trackingId: 'SP-20261206-M4N5O6',
        customerId: aarav._id,
        originHubId: mumbaiHub._id,
        destinationCity: 'Surat',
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
        trackingId: 'SP-20261208-P7Q8R9',
        customerId: priya._id,
        originHubId: chennaiHub._id,
        destinationCity: 'Kochi',
        weightKg: 5.0,
        serviceType: 'express',
        charge: calculateCharge(5.0, 'express'),
        status: 'booked',
        lastUpdatedBy: priya._id,
        statusHistory: [
          { status: 'booked', updatedBy: priya._id, note: 'Booked at Chennai Port Freight Node' },
        ],
      },
      {
        trackingId: 'SP-20261207-S1T2U3',
        customerId: priya._id,
        originHubId: hydHub._id,
        destinationCity: 'Mumbai',
        weightKg: 6.0,
        serviceType: 'standard',
        charge: calculateCharge(6.0, 'standard'),
        status: 'delivered',
        lastUpdatedBy: neha._id,
        statusHistory: [
          { status: 'booked', updatedBy: priya._id, note: 'Booked at Hyderabad Deccan Dispatch Hub' },
          { status: 'in-transit', updatedBy: neha._id, note: 'In transit to Mumbai' },
          { status: 'out-for-delivery', updatedBy: neha._id, note: 'Out for delivery' },
          { status: 'delivered', updatedBy: neha._id, note: 'Delivered to Mumbai office' },
        ],
      },
      {
        trackingId: 'SP-20261208-V4W5X6',
        customerId: rohan._id,
        originHubId: delhiHub._id,
        destinationCity: 'Chandigarh',
        weightKg: 1.2,
        serviceType: 'express',
        charge: calculateCharge(1.2, 'express'),
        status: 'in-transit',
        lastUpdatedBy: vikram._id,
        statusHistory: [
          { status: 'booked', updatedBy: rohan._id, note: 'Booked at Delhi NCR Sorting Center' },
          { status: 'in-transit', updatedBy: vikram._id, note: 'Dispatched via express corridor' },
        ],
      },
    ];

    await Parcel.insertMany(parcelSeeds);

    console.log('Seed completed successfully:');
    console.log(`- Users created: ${users.length}`);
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
