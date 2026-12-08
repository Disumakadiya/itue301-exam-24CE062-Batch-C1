require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kapoor',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Kulkarni',
    specialization: 'Neurology',
    consultationFee: 900,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany(SEED_DOCTORS);
    console.log(`Seeded ${doctors.length} doctors (1 with isAvailable: false)`);

    const passwordHash = await bcrypt.hash('password123', 10);

    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: passwordHash,
        phone: '9876543210',
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );

    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Riya Patel',
        email: 'patient@medislot.com',
        password: passwordHash,
        phone: '9876501234',
        role: 'patient',
      },
      { upsert: true, new: true, runValidators: true }
    );

    await User.findOneAndUpdate(
      { email: 'admin@medislot.com' },
      {
        name: 'MediSlot Admin',
        email: 'admin@medislot.com',
        password: passwordHash,
        phone: '9876509999',
        role: 'admin',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seeded doctor account: doctor@medislot.com / password123 (role: doctor)');
    console.log('Seeded patient account: patient@medislot.com / password123 (role: patient)');
    console.log('Seeded admin account: admin@medislot.com / password123 (role: admin)');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
