import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// ── Models ──
import User from './src/models/User.js';
import Hostel from './src/models/Hostel.js';
import Maid from './src/models/Maid.js';
import Chef from './src/models/Chef.js';
import Tiffin from './src/models/Tiffin.js';
import Flat from './src/models/Flat.js';

// ── Helpers ──
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ── Realistic data pools ──
const firstNames = ['Aarav', 'Priya', 'Rohan', 'Sneha', 'Vikram', 'Ananya', 'Arjun'];
const lastNames  = ['Sharma', 'Patel', 'Gupta', 'Singh', 'Verma', 'Joshi', 'Yadav'];

const indoreLocations = [
  'Vijay Nagar, Indore', 'Palasia, Indore', 'Rau, Indore',
  'Bhawarkua, Indore', 'Sapna Sangeeta, Indore', 'MR-10, Indore',
  'Rajwada, Indore'
];

const hostelNames = [
  'Sunshine Boys PG', 'Green Valley Hostel', 'Royal Girls PG',
  'Comfort Stay Hostel', 'City Light PG', 'Star Living Hostel',
  'Urban Nest PG'
];

const maidNames = [
  'Sunita Devi', 'Kamla Bai', 'Rekha Yadav',
  'Pushpa Kumari', 'Geeta Devi', 'Meena Bai',
  'Savitri Devi'
];

const chefNames = [
  'Chef Rajan', 'Chef Meera', 'Chef Kunal',
  'Chef Anita', 'Chef Prakash', 'Chef Neeta',
  'Chef Sanjay'
];

const tiffinNames = [
  'Maa Ka Khana Tiffin', 'Ghar Ka Swad', 'Shree Tiffin Centre',
  'Annapurna Tiffins', 'Desi Bites Tiffin', 'Royal Meals',
  'Fresh n Hot Tiffin'
];

const flatNames = [
  'Green Park Apartment', 'Skyline Residency', 'Palm View Flat',
  'Sunrise Towers', 'City Heights', 'Lakewood Homes',
  'Royal Enclave'
];

const amenitiesList = ['WiFi', 'AC', 'Laundry', 'Parking', 'Gym', 'RO Water', 'Power Backup', 'CCTV', 'Geyser', 'Kitchen'];
const skillsList   = ['Cooking', 'Cleaning', 'Mopping', 'Utensils', 'Laundry', 'Ironing', 'Baby Care', 'Elder Care'];
const langsList    = ['Hindi', 'English', 'Marathi', 'Gujarati'];
const cuisinesList = ['North Indian', 'South Indian', 'Chinese', 'Continental', 'Rajasthani', 'Gujarati'];

// Stock images from Unsplash (free to use)
const hostelImages = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop',
];

const flatImages = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&h=400&fit=crop',
];

const maidImages = [
  'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop',
];

const chefImages = [
  'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600&h=400&fit=crop',
];

const tiffinImages = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop',
];

// ── Main seed function ──
async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing seed data (optional - only clears test phone numbers)
    console.log('\n🗑️  Clearing old seed data...');
    const testPhones = ['9900000001', '9900000002', '9900000003', '9900000004', '9900000005', '9900000006', '9900000007'];
    const existingUsers = await User.find({ phone: { $in: testPhones } });
    const existingUserIds = existingUsers.map(u => u._id);

    if (existingUserIds.length > 0) {
      await Hostel.deleteMany({ userId: { $in: existingUserIds } });
      await Maid.deleteMany({ userId: { $in: existingUserIds } });
      await Chef.deleteMany({ userId: { $in: existingUserIds } });
      await Tiffin.deleteMany({ userId: { $in: existingUserIds } });
      await Flat.deleteMany({ userId: { $in: existingUserIds } });
      await User.deleteMany({ phone: { $in: testPhones } });
      console.log(`   Removed ${existingUserIds.length} old test users and their listings`);
    }

    // ── Create 7 users ──
    console.log('\n👤 Creating 7 test users...');
    const users = [];
    for (let i = 0; i < 7; i++) {
      const user = await User.create({
        name: `${firstNames[i]} ${lastNames[i]}`,
        phone: testPhones[i],
        city: 'Indore',
        role: 'provider',
        isPhoneVerified: true,
        authMethod: 'otp'
      });
      users.push(user);
      console.log(`   ✅ User ${i + 1}: ${user.name} (${user.phone})`);
    }

    // ── Create Hostels (one per user) ──
    console.log('\n🏠 Creating 7 Hostels...');
    for (let i = 0; i < 7; i++) {
      const genders = ['male', 'female', 'co-ed'];
      const sharingTypes = ['Single', 'Double', 'Triple', 'Quad'];
      const imgSet = [hostelImages[i % hostelImages.length], hostelImages[(i + 1) % hostelImages.length], hostelImages[(i + 2) % hostelImages.length]];
      
      const hostel = await Hostel.create({
        userId: users[i]._id,
        name: hostelNames[i],
        phone: users[i].phone,
        location: indoreLocations[i],
        rent: randInt(3000, 12000),
        roomsAvailable: randInt(1, 15),
        amenities: amenitiesList.sort(() => 0.5 - Math.random()).slice(0, randInt(3, 7)),
        gender: pick(genders),
        foodIncluded: Math.random() > 0.5,
        images: imgSet,
        featuredImage: imgSet[0],
        description: `A comfortable and affordable ${hostelNames[i]} located in the heart of ${indoreLocations[i]}. Clean rooms, friendly environment, and all essential amenities available.`,
        sharingType: pick(sharingTypes),
        attachedBathroom: Math.random() > 0.5 ? 'Yes' : 'No',
        deposit: randInt(2000, 10000),
        furnishing: pick(['Fully Furnished', 'Semi Furnished', 'Unfurnished']),
        floor: `${randInt(1, 5)}th Floor`,
        available: 'Immediately',
        offers: Math.random() > 0.5 ? `${randInt(5, 20)}% off first month` : '',
        rules: 'No smoking, No loud music after 10 PM'
      });
      console.log(`   ✅ Hostel: ${hostel.name} — ₹${hostel.rent}/mo — ${hostel.location}`);
    }

    // ── Create Maids (one per user) ──
    console.log('\n🧹 Creating 7 Maids...');
    for (let i = 0; i < 7; i++) {
      const maid = await Maid.create({
        userId: users[i]._id,
        name: maidNames[i],
        phone: users[i].phone,
        location: indoreLocations[i],
        cookingType: pick(['veg', 'non-veg']),
        price: randInt(3000, 8000),
        experience: randInt(1, 15),
        availability: pick(['morning', 'evening', 'both']),
        image: pick(maidImages),
        gender: pick(['Female', 'Male']),
        age: `${randInt(22, 50)}`,
        idProof: 'Aadhaar Card',
        workingHours: `${randInt(6, 8)}AM - ${randInt(1, 3)}PM`,
        description: `Experienced and reliable domestic helper. ${randInt(1, 15)} years of experience in cooking, cleaning, and household chores.`,
        tasks: 'Cooking, Cleaning, Mopping, Utensils',
        skills: skillsList.sort(() => 0.5 - Math.random()).slice(0, randInt(2, 5)),
        languages: langsList.sort(() => 0.5 - Math.random()).slice(0, randInt(1, 3))
      });
      console.log(`   ✅ Maid: ${maid.name} — ₹${maid.price}/mo — ${maid.location}`);
    }

    // ── Create Chefs (one per user) ──
    console.log('\n👨‍🍳 Creating 7 Chefs...');
    const cuisineEnums = ['indian', 'chinese', 'italian', 'continental', 'multi-cuisine'];
    for (let i = 0; i < 7; i++) {
      const chef = await Chef.create({
        userId: users[i]._id,
        name: chefNames[i],
        phone: users[i].phone,
        location: indoreLocations[i],
        cuisine: pick(cuisineEnums),
        price: randInt(5000, 20000),
        experience: randInt(2, 20),
        availability: pick(['morning', 'evening', 'both', 'full-time']),
        image: pick(chefImages),
        dietary: pick(['Veg Only', 'Non-Veg', 'Both']),
        certifications: Math.random() > 0.5 ? 'FSSAI Certified' : '',
        description: `Professional chef specializing in delicious home-style and restaurant-quality meals. ${randInt(2, 20)} years of culinary experience.`,
        signatureDishes: 'Paneer Butter Masala, Biryani, Dal Makhani',
        specialties: cuisinesList.sort(() => 0.5 - Math.random()).slice(0, randInt(2, 4))
      });
      console.log(`   ✅ Chef: ${chef.name} — ₹${chef.price}/mo — ${chef.cuisine} — ${chef.location}`);
    }

    // ── Create Tiffins (one per user) ──
    console.log('\n🍱 Creating 7 Tiffins...');
    for (let i = 0; i < 7; i++) {
      const tiffin = await Tiffin.create({
        userId: users[i]._id,
        name: tiffinNames[i],
        phone: users[i].phone,
        location: indoreLocations[i],
        foodType: pick(['veg', 'non-veg', 'both']),
        price: randInt(1500, 5000),
        deliveryAvailable: Math.random() > 0.3,
        mealType: pick(['lunch', 'dinner', 'both']),
        image: pick(tiffinImages),
        featuredImage: pick(tiffinImages),
        owner: `${firstNames[i]} ${lastNames[i]}`,
        fssai: Math.random() > 0.5 ? `FSSAI${randInt(10000000, 99999999)}` : '',
        operatingHours: '11:00 AM - 9:00 PM',
        priceMeal: `₹${randInt(60, 150)}/meal`,
        trial: Math.random() > 0.5 ? 'Free trial available' : 'No trial',
        menu: 'Dal, Rice, Roti, Sabzi, Salad, Papad',
        rules: 'Order before 10 AM, No cancellation after 11 AM',
        cuisines: cuisinesList.sort(() => 0.5 - Math.random()).slice(0, randInt(2, 4)),
        meals: ['Lunch', 'Dinner'].slice(0, randInt(1, 2))
      });
      console.log(`   ✅ Tiffin: ${tiffin.name} — ₹${tiffin.price}/mo — ${tiffin.location}`);
    }

    // ── Create Flats (one per user) ──
    console.log('\n🏢 Creating 7 Flats...');
    const bhkOptions = ['1RK', '1BHK', '2BHK', '3BHK', '4BHK'];
    const furnishedOptions = ['fully-furnished', 'semi-furnished', 'unfurnished'];
    for (let i = 0; i < 7; i++) {
      const imgSet = [flatImages[i % flatImages.length], flatImages[(i + 1) % flatImages.length], flatImages[(i + 2) % flatImages.length]];
      
      const flat = await Flat.create({
        userId: users[i]._id,
        name: flatNames[i],
        phone: users[i].phone,
        location: indoreLocations[i],
        rent: randInt(5000, 25000),
        bhk: pick(bhkOptions),
        furnished: pick(furnishedOptions),
        deposit: randInt(10000, 50000),
        availableFrom: new Date(),
        images: imgSet,
        featuredImage: imgSet[0],
        description: `Spacious and well-maintained ${flatNames[i]} in a prime location. Close to markets, schools, and transport.`,
        area: `${randInt(400, 1500)} sq.ft`,
        bathrooms: `${randInt(1, 3)}`,
        balconies: `${randInt(0, 2)}`,
        preferences: pick(['Family', 'Bachelor', 'Any']),
        noticePeriod: `${randInt(1, 3)} month`,
        floor: `${randInt(1, 10)}th Floor`,
        available: 'Immediately',
        rules: 'No pets, Maintain cleanliness',
        amenities: amenitiesList.sort(() => 0.5 - Math.random()).slice(0, randInt(3, 6))
      });
      console.log(`   ✅ Flat: ${flat.name} — ₹${flat.rent}/mo — ${flat.bhk} — ${flat.location}`);
    }

    // ── Summary ──
    console.log('\n' + '═'.repeat(50));
    console.log('🎉 SEED COMPLETE!');
    console.log('═'.repeat(50));
    console.log(`   👤 Users:   7`);
    console.log(`   🏠 Hostels: 7`);
    console.log(`   🧹 Maids:   7`);
    console.log(`   👨‍🍳 Chefs:   7`);
    console.log(`   🍱 Tiffins: 7`);
    console.log(`   🏢 Flats:   7`);
    console.log(`   📊 Total:   35 listings`);
    console.log('═'.repeat(50));
    console.log('\n🌐 Refresh http://localhost:3000 to see the data!\n');

  } catch (error) {
    console.error('❌ Seed failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
