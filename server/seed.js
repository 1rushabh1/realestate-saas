/**
 * Seed Script — creates demo admin, agent, properties and leads
 * Run: node server/seed.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/realestate_saas';

async function seed() {
  console.log('🌱 Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected!\n');

  const User = require('./models/User');
  const Property = require('./models/Property');
  const Lead = require('./models/Lead');

  // Clear existing demo data
  console.log('🗑  Clearing existing demo data...');

  await User.deleteMany({
    email: {
      $in: [
        'admin@demo.com',
        'agent@demo.com',
        'agent2@demo.com',
      ],
    },
  });

  await Property.deleteMany({});
  await Lead.deleteMany({});

  // =========================================
  // CREATE USERS
  // =========================================

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'demo123',
    role: 'admin',
    agency: 'PropEstate HQ',
    phone: '+91 9000000001',
    revenueTarget: 100000000,
    revenueAchieved: 35000000,
  });

  console.log(
    '👑 Admin created: admin@demo.com / demo123'
  );

  const agent = await User.create({
    name: 'Priya Sharma',
    email: 'agent@demo.com',
    password: 'demo123',
    role: 'agent',
    agency: 'Sharma Realty',
    phone: '+91 9876543210',
    revenueTarget: 50000000,
    revenueAchieved: 18500000,
  });

  console.log(
    '🏠 Agent created: agent@demo.com / demo123'
  );

  const agent2 = await User.create({
    name: 'Rahul Verma',
    email: 'agent2@demo.com',
    password: 'demo123',
    role: 'agent',
    agency: 'Verma Properties',
    phone: '+91 9876543211',
    revenueTarget: 40000000,
    revenueAchieved: 22000000,
  });

  // =========================================
  // PROPERTIES DATA
  // =========================================

  const propertiesData = [
    // 1
    {
      title: '3BHK Sea-View Apartment in Bandra',
      description:
        'Stunning sea-view apartment with premium finishes. Located in the heart of Bandra West, this spacious 3BHK features modern amenities, a large balcony with Mumbai skyline views, and is minutes from shopping, dining, and schools.',
      type: 'apartment',
      listingType: 'sale',
      price: 28500000,
      status: 'active',

      address: {
        street: '14 Linking Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        lat: 19.0596,
        lng: 72.8295,
      },

      bedrooms: 3,
      bathrooms: 2,
      area: 1450,
      floor: 12,
      totalFloors: 20,
      facing: 'west',
      age: 3,

      amenities: {
        parking: true,
        gym: true,
        pool: true,
        security: true,
        powerBackup: true,
        lift: true,
        airConditioning: true,
        furnished: 'semi-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800',
          isPrimary: true,
        },
      ],

      isFeatured: true,
      tags: ['sea view', 'premium', 'bandra'],
    },

    // 2
    {
      title: 'Spacious 4BHK Villa in Whitefield',
      description:
        'Beautiful independent villa with private garden and pool. Perfect for families looking for luxury living in Bangalore tech corridor.',
      type: 'villa',
      listingType: 'sale',
      price: 62000000,
      status: 'active',

      address: {
        street: '7 Palm Grove, Whitefield',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560066',
        lat: 12.9716,
        lng: 77.75,
      },

      bedrooms: 4,
      bathrooms: 4,
      area: 4200,
      floor: 0,
      totalFloors: 2,
      facing: 'north',
      age: 5,

      amenities: {
        parking: true,
        pool: true,
        garden: true,
        security: true,
        powerBackup: true,
        vastu: true,
        furnished: 'fully-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
          isPrimary: true,
        },
      ],

      isFeatured: true,
      tags: ['villa', 'pool', 'whitefield'],
    },

    // 3
    {
      title: 'Modern 2BHK Flat in Powai',
      description:
        'Contemporary apartment with lake views in Powai. Walking distance to Hiranandani Gardens.',
      type: 'apartment',
      listingType: 'rent',
      price: 65000,
      priceUnit: 'per_month',
      status: 'active',

      address: {
        street: 'Hiranandani Gardens',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400076',
        lat: 19.1176,
        lng: 72.906,
      },

      bedrooms: 2,
      bathrooms: 2,
      area: 1100,
      floor: 8,
      totalFloors: 15,
      facing: 'east',
      age: 7,

      amenities: {
        parking: true,
        gym: true,
        security: true,
        powerBackup: true,
        lift: true,
        modularKitchen: true,
        furnished: 'semi-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
          isPrimary: true,
        },
      ],

      tags: ['lake view', 'powai', 'hiranandani'],
    },

    // 4
    {
      title: '1BHK Studio near Koramangala',
      description:
        'Perfect starter home or investment property near Koramangala.',
      type: 'apartment',
      listingType: 'rent',
      price: 28000,
      priceUnit: 'per_month',
      status: 'active',

      address: {
        street: '5th Block, Koramangala',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560095',
        lat: 12.9352,
        lng: 77.6245,
      },

      bedrooms: 1,
      bathrooms: 1,
      area: 650,
      floor: 3,
      totalFloors: 8,
      facing: 'south',
      age: 4,

      amenities: {
        parking: false,
        gym: false,
        security: true,
        wifi: true,
        lift: true,
        modularKitchen: true,
        furnished: 'fully-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
          isPrimary: true,
        },
      ],

      tags: ['koramangala', 'furnished', 'studio'],
    },

    // 5
    {
      title: 'Commercial Office Space in Andheri',
      description:
        'Premium Grade-A office space in Andheri East.',
      type: 'office',
      listingType: 'rent',
      price: 180000,
      priceUnit: 'per_month',
      status: 'active',

      address: {
        street: 'Chakala, MIDC',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400093',
        lat: 19.1148,
        lng: 72.8687,
      },

      bedrooms: 0,
      bathrooms: 3,
      area: 3500,
      floor: 6,
      totalFloors: 12,
      age: 2,

      amenities: {
        parking: true,
        security: true,
        powerBackup: true,
        lift: true,
        wifi: true,
        airConditioning: true,
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
          isPrimary: true,
        },
      ],

      tags: ['office', 'commercial', 'andheri'],
    },

    // 6
    {
      title: 'Residential Plot in ECR Chennai',
      description:
        'DTCP-approved residential plot on East Coast Road.',
      type: 'plot',
      listingType: 'sale',
      price: 8500000,
      status: 'active',

      address: {
        street: 'East Coast Road',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600041',
        lat: 12.9165,
        lng: 80.2609,
      },

      area: 2400,
      facing: 'east',
      age: 0,

      amenities: {
        waterSupply: true,
        vastu: true,
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
          isPrimary: true,
        },
      ],

      tags: ['plot', 'ECR', 'investment'],
    },

    // =========================================
    // NEW 10 PROPERTIES
    // =========================================

    // 7
    {
      title: 'Luxury Penthouse in Worli',
      description:
        'Ultra luxury penthouse with panoramic Arabian Sea views and private terrace.',
      type: 'apartment',
      listingType: 'sale',
      price: 125000000,
      status: 'active',

      address: {
        street: 'Worli Sea Face',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400018',
        lat: 19.0176,
        lng: 72.8174,
      },

      bedrooms: 5,
      bathrooms: 5,
      area: 5200,
      floor: 35,
      totalFloors: 40,
      facing: 'west',
      age: 2,

      amenities: {
        parking: true,
        gym: true,
        pool: true,
        security: true,
        lift: true,
        furnished: 'fully-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
          isPrimary: true,
        },
      ],

      isFeatured: true,
      tags: ['luxury', 'penthouse', 'worli'],
    },

    // 8
    {
      title: 'Affordable 2BHK in Pune Hinjewadi',
      description:
        'Affordable apartment near IT parks with excellent connectivity.',
      type: 'apartment',
      listingType: 'sale',
      price: 7200000,
      status: 'active',

      address: {
        street: 'Phase 2 Hinjewadi',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411057',
        lat: 18.5912,
        lng: 73.7389,
      },

      bedrooms: 2,
      bathrooms: 2,
      area: 950,
      floor: 7,
      totalFloors: 14,
      facing: 'east',
      age: 1,

      amenities: {
        parking: true,
        gym: true,
        security: true,
        lift: true,
        furnished: 'semi-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800',
          isPrimary: true,
        },
      ],

      tags: ['pune', 'hinjewadi', 'IT park'],
    },

    // 9
    {
      title: 'Farmhouse near Lonavala',
      description:
        'Beautiful farmhouse surrounded by greenery and mountains.',
      type: 'villa',
      listingType: 'sale',
      price: 31000000,
      status: 'active',

      address: {
        street: 'Old Mumbai Pune Highway',
        city: 'Lonavala',
        state: 'Maharashtra',
        pincode: '410401',
        lat: 18.7546,
        lng: 73.4062,
      },

      bedrooms: 4,
      bathrooms: 3,
      area: 5000,
      floor: 0,
      totalFloors: 1,
      facing: 'north',
      age: 6,

      amenities: {
        parking: true,
        garden: true,
        pool: true,
        furnished: 'fully-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
          isPrimary: true,
        },
      ],

      tags: ['farmhouse', 'lonavala', 'nature'],
    },

    // 10
    {
      title: '3BHK Smart Home in Hyderabad',
      description:
        'AI-enabled smart home with premium interiors.',
      type: 'apartment',
      listingType: 'sale',
      price: 17500000,
      status: 'active',

      address: {
        street: 'Gachibowli',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500032',
        lat: 17.4401,
        lng: 78.3489,
      },

      bedrooms: 3,
      bathrooms: 3,
      area: 1850,
      floor: 10,
      totalFloors: 22,
      facing: 'east',
      age: 1,

      amenities: {
        parking: true,
        gym: true,
        pool: true,
        security: true,
        wifi: true,
        furnished: 'semi-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
          isPrimary: true,
        },
      ],

      tags: ['smart home', 'hyderabad'],
    },

    // 11
    {
      title: 'Beachside Villa in Goa',
      description:
        'Luxury beachside villa with private access to beach.',
      type: 'villa',
      listingType: 'sale',
      price: 78000000,
      status: 'active',

      address: {
        street: 'Candolim Beach',
        city: 'Goa',
        state: 'Goa',
        pincode: '403515',
        lat: 15.517,
        lng: 73.7624,
      },

      bedrooms: 5,
      bathrooms: 5,
      area: 4800,
      floor: 0,
      totalFloors: 2,
      facing: 'west',
      age: 4,

      amenities: {
        parking: true,
        pool: true,
        garden: true,
        security: true,
        furnished: 'fully-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800',
          isPrimary: true,
        },
      ],

      tags: ['goa', 'beach villa', 'luxury'],
    },

    // 12
    {
      title: 'Retail Shop in Delhi Connaught Place',
      description:
        'Prime retail showroom space in Connaught Place.',
      type: 'office',
      listingType: 'rent',
      price: 250000,
      priceUnit: 'per_month',
      status: 'active',

      address: {
        street: 'Connaught Place',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110001',
        lat: 28.6315,
        lng: 77.2167,
      },

      bathrooms: 1,
      area: 1200,
      floor: 1,
      totalFloors: 5,
      age: 3,

      amenities: {
        security: true,
        airConditioning: true,
        powerBackup: true,
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
          isPrimary: true,
        },
      ],

      tags: ['retail', 'shop', 'connaught place'],
    },

    // 13
    {
      title: 'Budget 1RK in Navi Mumbai',
      description:
        'Compact and affordable 1RK for students and bachelors.',
      type: 'apartment',
      listingType: 'rent',
      price: 12000,
      priceUnit: 'per_month',
      status: 'active',

      address: {
        street: 'Vashi Sector 17',
        city: 'Navi Mumbai',
        state: 'Maharashtra',
        pincode: '400703',
        lat: 19.076,
        lng: 72.9986,
      },

      bedrooms: 1,
      bathrooms: 1,
      area: 350,
      floor: 2,
      totalFloors: 7,
      age: 8,

      amenities: {
        security: true,
        lift: true,
        furnished: 'semi-furnished',
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800',
          isPrimary: true,
        },
      ],

      tags: ['budget', '1RK', 'navi mumbai'],
    },

    // 14
    {
      title: 'Lake View Villa in Udaipur',
      description:
        'Royal style villa overlooking the lake in Udaipur.',
      type: 'villa',
      listingType: 'sale',
      price: 54000000,
      status: 'active',

      address: {
        street: 'Lake Pichola',
        city: 'Udaipur',
        state: 'Rajasthan',
        pincode: '313001',
        lat: 24.576,
        lng: 73.6833,
      },

      bedrooms: 4,
      bathrooms: 4,
      area: 3900,
      floor: 0,
      totalFloors: 2,
      age: 5,

      amenities: {
        parking: true,
        garden: true,
        pool: true,
        security: true,
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=800',
          isPrimary: true,
        },
      ],

      tags: ['udaipur', 'lake view', 'villa'],
    },

    // 15
    {
      title: 'Co-working Space in Gurgaon',
      description:
        'Fully managed co-working office with conference rooms.',
      type: 'office',
      listingType: 'rent',
      price: 95000,
      priceUnit: 'per_month',
      status: 'active',

      address: {
        street: 'Cyber City',
        city: 'Gurgaon',
        state: 'Haryana',
        pincode: '122002',
        lat: 28.494,
        lng: 77.089,
      },

      bathrooms: 2,
      area: 1800,
      floor: 8,
      totalFloors: 16,
      age: 2,

      amenities: {
        wifi: true,
        security: true,
        airConditioning: true,
        lift: true,
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
          isPrimary: true,
        },
      ],

      tags: ['coworking', 'office', 'gurgaon'],
    },

    // 16
    {
      title: 'Luxury Duplex in Kolkata',
      description:
        'Spacious duplex apartment with premium interiors.',
      type: 'apartment',
      listingType: 'sale',
      price: 23000000,
      status: 'active',

      address: {
        street: 'Salt Lake Sector V',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700091',
        lat: 22.5726,
        lng: 88.3639,
      },

      bedrooms: 4,
      bathrooms: 4,
      area: 2800,
      floor: 18,
      totalFloors: 25,
      age: 3,

      amenities: {
        parking: true,
        gym: true,
        pool: true,
        security: true,
      },

      photos: [
        {
          url: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800',
          isPrimary: true,
        },
      ],

      tags: ['duplex', 'luxury', 'kolkata'],
    },
  ];

  // =========================================
  // ASSIGN AGENTS
  // =========================================

  const agentIds = [
    agent._id,
    agent._id,
    agent._id,
    agent2._id,
    agent2._id,
    agent._id,
    agent2._id,
    agent._id,
    agent2._id,
    agent._id,
    agent2._id,
    agent._id,
    agent2._id,
    agent._id,
    agent2._id,
    agent._id,
  ];

  const createdProperties = [];

  for (let i = 0; i < propertiesData.length; i++) {
    const property = await Property.create({
      ...propertiesData[i],
      agent: agentIds[i],
    });

    createdProperties.push(property);

    console.log(
      `🏠 Property Created: ${property.title}`
    );
  }

  // =========================================
  // LEADS
  // =========================================

  const leadsData = [
    {
      name: 'Arun Kumar',
      email: 'arun@example.com',
      phone: '+91 9811223344',
      stage: 'new',
      priority: 'hot',
      source: 'website',
      message:
        'Interested in the Bandra apartment.',
    },

    {
      name: 'Sneha Patel',
      email: 'sneha@example.com',
      phone: '+91 9822334455',
      stage: 'contacted',
      priority: 'warm',
      source: 'referral',
      message:
        'Looking for 3BHK in Mumbai.',
    },

    {
      name: 'Vikram Singh',
      email: 'vikram@example.com',
      phone: '+91 9833445566',
      stage: 'site_visit',
      priority: 'hot',
      source: 'portal',
      message:
        'Interested in Whitefield villa.',
    },

    {
      name: 'Meena Rajan',
      email: 'meena@example.com',
      phone: '+91 9844556677',
      stage: 'negotiation',
      priority: 'hot',
      source: 'website',
      message:
        'Negotiating on price.',
    },
  ];

  for (let i = 0; i < leadsData.length; i++) {
    const lead = await Lead.create({
      ...leadsData[i],

      property: createdProperties[i]._id,

      agent:
        i % 2 === 0
          ? agent._id
          : agent2._id,

      activities: [
        {
          type: 'note',
          description: leadsData[i].message,
          createdBy:
            i % 2 === 0
              ? agent._id
              : agent2._id,
          createdAt: new Date(),
        },
      ],
    });

    await Property.findByIdAndUpdate(
      createdProperties[i]._id,
      {
        $inc: { enquiriesCount: 1 },
      }
    );

    console.log(
      `🎯 Lead Created: ${lead.name}`
    );
  }

  // =========================================
  // UPDATE REVENUE
  // =========================================

  await User.findByIdAndUpdate(agent._id, {
    revenueAchieved: 28500000,
  });

  await User.findByIdAndUpdate(agent2._id, {
    revenueAchieved: 22000000,
  });

  console.log('\n=================================');
  console.log('✅ Seed Complete!');
  console.log('=================================');

  console.log('\n👑 Admin Login');
  console.log('Email: admin@demo.com');
  console.log('Password: demo123');

  console.log('\n🏠 Agent Login');
  console.log('Email: agent@demo.com');
  console.log('Password: demo123');

  console.log('\n🏠 Agent2 Login');
  console.log('Email: agent2@demo.com');
  console.log('Password: demo123');

  console.log('\n=================================\n');

  await mongoose.disconnect();

  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});