const logger = require('./logger');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Post = require('../models/Post');

const seedDatabase = async () => {
  try {
    await connectDB();
    logger.info('Connected to database');

    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});
    logger.info('Cleared existing data');

    // Create sample users
    const users = await User.create([
      {
        firstName: 'John',
        lastName: 'Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'SecurePass123',
        bio: 'Software developer and tech enthusiast',
        verified: true,
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        username: 'janesmith',
        email: 'jane@example.com',
        password: 'SecurePass123',
        bio: 'Product manager and designer',
        verified: true,
      },
      {
        firstName: 'Alice',
        lastName: 'Johnson',
        username: 'alicejohnson',
        email: 'alice@example.com',
        password: 'SecurePass123',
        bio: 'Data scientist',
      },
      {
        firstName: 'Bob',
        lastName: 'Williams',
        username: 'bobwilliams',
        email: 'bob@example.com',
        password: 'SecurePass123',
        bio: 'Entrepreneur and investor',
      },
    ]);
    logger.info(`Created ${users.length} sample users`);

    // Create sample posts
    const posts = await Post.create([
      {
        content: 'Just launched our new feature! Excited to share it with everyone.',
        author: users[0]._id,
        likes: [users[1]._id, users[2]._id],
        likesCount: 2,
      },
      {
        content: 'Working on an exciting project. Can\'t wait to show you all what we\'ve been building!',
        author: users[1]._id,
        likes: [users[0]._id],
        likesCount: 1,
      },
      {
        content: 'Learning new technologies every day. The future of tech is amazing!',
        author: users[2]._id,
        likes: [],
        likesCount: 0,
      },
    ]);
    logger.info(`Created ${posts.length} sample posts`);

    // Update users post count
    for (let i = 0; i < users.length; i++) {
      const postCount = posts.filter(p => p.author.toString() === users[i]._id.toString()).length;
      users[i].postsCount = postCount;
      await users[i].save();
    }

    logger.info('Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    logger.error('Error seeding database:', err);
    process.exit(1);
  }
};

seedDatabase();
