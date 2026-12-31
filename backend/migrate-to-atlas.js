const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Local MongoDB URI
const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/trispace';

// Use the app's own schemas so no field is lost
const UserSchema = require('./models/User').schema;
const PropertySchema = require('./models/Property').schema;

async function migrateToAtlas() {
  let localConnection = null;
  let atlasConnection = null;

  try {
    console.log('🔄 Starting migration from Local MongoDB to Atlas...\n');

    // Connect to local MongoDB
    console.log('📍 Connecting to local MongoDB...');
    localConnection = await mongoose.createConnection(LOCAL_MONGO_URI);
    console.log('✅ Connected to local MongoDB\n');

    // Create models for local connection
    const LocalUser = localConnection.model('User', UserSchema);
    const LocalProperty = localConnection.model('Property', PropertySchema);

    // Get users from local database
    console.log('📥 Fetching users from local database...');
    const users = await LocalUser.find({});
    console.log(`✅ Found ${users.length} users\n`);

    if (users.length === 0) {
      console.log('⚠️  No users found in local database to migrate.');
      process.exit(0);
    }

    // Connect to Atlas
    console.log('🌐 Connecting to MongoDB Atlas...');
    atlasConnection = await mongoose.createConnection(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas\n');

    // Create models for atlas connection
    const AtlasUser = atlasConnection.model('User', UserSchema);
    const AtlasProperty = atlasConnection.model('Property', PropertySchema);

    // Migrate users
    console.log('📤 Migrating users to Atlas...');
    // Local user id -> Atlas user id, so properties keep the right owner
    const userIds = new Map();
    for (let user of users) {
      const userExists = await AtlasUser.findOne({ email: user.email });
      
      if (userExists) {
        userIds.set(String(user._id), userExists._id);
        console.log(`⏭️  ${user.email} - Already exists in Atlas, skipping...`);
        continue;
      }

      const newUser = new AtlasUser({
        _id: user._id,
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone,
        role: user.role,
        favorites: user.favorites,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });

      await newUser.save();
      userIds.set(String(user._id), newUser._id);
      console.log(`✅ Migrated user: ${user.email}`);
    }

    // Migrate properties
    console.log('\n📥 Fetching properties from local database...');
    const properties = await LocalProperty.find({});
    console.log(`✅ Found ${properties.length} properties\n`);

    if (properties.length > 0) {
      console.log('📤 Migrating properties to Atlas...');
      for (let property of properties) {
        const propExists = await AtlasProperty.findOne({ _id: property._id });
        
        if (propExists) {
          console.log(`⏭️  Property ${property.title} - Already exists, skipping...`);
          continue;
        }

        const data = property.toObject();
        const newProperty = new AtlasProperty({
          ...data,
          owner: userIds.get(String(property.owner)) || property.owner,
          // Older listings only have the single 'image' field
          images: data.images?.length ? data.images : [data.image].filter(Boolean),
        });

        // Some old listings have no image, which the current schema would refuse
        await newProperty.save({ validateBeforeSave: false });
        console.log(`✅ Migrated property: ${property.title}`);
      }
    }

    console.log('\n✅ Migration completed successfully!');
    console.log(`📊 Migrated ${users.length} users and ${properties.length} properties to MongoDB Atlas`);

  } catch (error) {
    console.error('❌ Migration error:', error.message);
    process.exit(1);
  } finally {
    if (localConnection) await localConnection.close();
    if (atlasConnection) await atlasConnection.close();
    process.exit(0);
  }
}

migrateToAtlas();
