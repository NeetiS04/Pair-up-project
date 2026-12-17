const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Activity = require('../models/Activity');
const PartnerRequest = require('../models/PartnerRequest');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

dotenv.config();

const daysFromNow = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(12, 0, 0, 0);
  return d;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Activity.deleteMany({}),
      PartnerRequest.deleteMany({}),
      Review.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    console.log('Cleared existing collections...');

    const usersData = [
      {
        name: 'Aarav Sharma',
        email: 'aarav@pairup.dev',
        password: 'password123',
        location: 'Bengaluru, Indiranagar',
        bio: 'Full-stack dev by day, badminton & weekend trail runner by dawn. Always up for acoustic jams, co-op gaming, or exploring hidden coffee spots.',
        interests: ['Sports', 'Fitness', 'Gaming', 'Music', 'Travel'],
        skills: ['Badminton', '5K Running', 'Acoustic Guitar', 'React & Node'],
        experienceLevel: 'Intermediate',
        availability: ['Weekends', 'Weekday Evenings', 'Early Mornings'],
        preferences: {
          groupSize: 'Small Group (2-5)',
          partnerVibe: 'Friendly & Consistent',
          lookingFor: 'Regular sports & fitness accountability partners',
        },
        averageRating: 4.9,
        reviewCount: 2,
      },
      {
        name: 'Maya Patel',
        email: 'maya@pairup.dev',
        password: 'password123',
        location: 'Bengaluru, Koramangala',
        bio: 'Product designer obsessed with sunrise hikes, yoga flows, indie cinema, and learning Japanese. Looking for reliable weekend adventure buddies!',
        interests: ['Travel', 'Fitness', 'Learning', 'Entertainment'],
        skills: ['Vinyasa Yoga', 'Trekking', 'UI/UX Critique', 'Photography'],
        experienceLevel: 'Intermediate',
        availability: ['Weekends', 'Early Mornings'],
        preferences: {
          groupSize: 'Small Group (2-5)',
          partnerVibe: 'Energetic & Curious',
          lookingFor: 'Weekend trek & language study partners',
        },
        averageRating: 4.8,
        reviewCount: 1,
      },
      {
        name: 'Rohan Verma',
        email: 'rohan@pairup.dev',
        password: 'password123',
        location: 'Bengaluru, Indiranagar',
        bio: 'Competitive badminton & football enthusiast. Also host late-night board game and FIFA sessions with snacks.',
        interests: ['Sports', 'Gaming', 'Entertainment', 'Fitness'],
        skills: ['Badminton', 'Football', 'Valorant', 'Chess'],
        experienceLevel: 'Advanced',
        availability: ['Weekday Evenings', 'Weekends'],
        preferences: {
          groupSize: 'Any',
          partnerVibe: 'Competitive yet Fun',
          lookingFor: 'Badminton doubles partner & gaming squad',
        },
        averageRating: 4.7,
        reviewCount: 1,
      },
      {
        name: 'Sneha Nair',
        email: 'sneha@pairup.dev',
        password: 'password123',
        location: 'Mumbai, Bandra',
        bio: 'Indie vocalist & piano player hosting casual jam circles, open-mic nights, and book club meetups.',
        interests: ['Music', 'Entertainment', 'Learning', 'Travel'],
        skills: ['Vocals', 'Keyboard', 'Songwriting', 'Public Speaking'],
        experienceLevel: 'Pro',
        availability: ['Weekends', 'Weekday Evenings'],
        preferences: {
          groupSize: 'Small Group (2-5)',
          partnerVibe: 'Creative & Chill',
          lookingFor: 'Musicians for weekend jam sessions',
        },
        averageRating: 5.0,
        reviewCount: 1,
      },
      {
        name: 'Kabir Mehta',
        email: 'kabir@pairup.dev',
        password: 'password123',
        location: 'Bengaluru, HSR Layout',
        bio: 'AI grad student & marathon trainee. Looking for study accountability partners for system design and Sunday morning 10K runs.',
        interests: ['Learning', 'Fitness', 'Sports', 'Gaming'],
        skills: ['Python & ML', 'Half Marathon', 'Table Tennis', 'System Design'],
        experienceLevel: 'Intermediate',
        availability: ['Early Mornings', 'Weekends', 'Flexible'],
        preferences: {
          groupSize: '1-on-1',
          partnerVibe: 'Focused & Supportive',
          lookingFor: 'Running & tech study buddies',
        },
        averageRating: 4.6,
        reviewCount: 1,
      },
      {
        name: 'Ananya Roy',
        email: 'ananya@pairup.dev',
        password: 'password123',
        location: 'Delhi, Hauz Khas',
        bio: 'Backpacker, street food explorer, and weekend stand-up comedy fan. Always planning the next road trip!',
        interests: ['Travel', 'Entertainment', 'Music', 'Learning'],
        skills: ['Trip Planning', 'Travel Vlogging', 'Sketching', 'Spanish'],
        experienceLevel: 'Beginner',
        availability: ['Weekends', 'Flexible'],
        preferences: {
          groupSize: 'Large Group (6+)',
          partnerVibe: 'Spontaneous & Social',
          lookingFor: 'Travel companions & movie buddies',
        },
        averageRating: 0,
        reviewCount: 0,
      },
    ];

    const users = [];
    for (const u of usersData) {
      const created = await User.create(u);
      users.push(created);
    }

    const [aarav, maya, rohan, sneha, kabir, ananya] = users;

    const activitiesData = [
      {
        title: 'Sunday Morning Badminton Doubles',
        description:
          'Friendly yet fast-paced badminton doubles session at Indiranagar Indoor Arena. Feather shuttles provided. Great way to stay active and meet regular court partners!',
        category: 'Sports',
        location: 'Bengaluru, Indiranagar',
        date: daysFromNow(3),
        time: '07:30 AM',
        maxParticipants: 4,
        participants: [aarav._id, rohan._id],
        experienceLevel: 'Intermediate',
        budget: 'Low ($5 - $10)',
        creator: aarav._id,
        status: 'upcoming',
      },
      {
        title: 'Sunrise Nandi Hills Trek & Coffee',
        description:
          'Early morning road trip and trail hike up Nandi Hills followed by filter coffee and breakfast on the way back. Carpool seats available from Koramangala.',
        category: 'Travel',
        location: 'Bengaluru, Nandi Hills',
        date: daysFromNow(5),
        time: '05:00 AM',
        maxParticipants: 6,
        participants: [maya._id, aarav._id, kabir._id],
        experienceLevel: 'Beginner',
        budget: 'Low ($10 - $20)',
        creator: maya._id,
        status: 'upcoming',
      },
      {
        title: 'Cubbon Park 5K Tempo Run & Stretch',
        description:
          'Community 5K morning run through shaded Cubbon Park trails with a guided cool-down stretch. All paces welcome—nobody runs alone!',
        category: 'Fitness',
        location: 'Bengaluru, Cubbon Park',
        date: daysFromNow(2),
        time: '06:30 AM',
        maxParticipants: 10,
        participants: [kabir._id, maya._id],
        experienceLevel: 'Any',
        budget: 'Free',
        creator: kabir._id,
        status: 'upcoming',
      },
      {
        title: 'Co-Op Board Games & Mario Kart Night',
        description:
          'Unwind on Friday night with Catan, Codenames, and Mario Kart tournaments. Snacks and mocktails on the table—bring your competitive spirit!',
        category: 'Gaming',
        location: 'Bengaluru, Indiranagar',
        date: daysFromNow(4),
        time: '07:30 PM',
        maxParticipants: 6,
        participants: [rohan._id, aarav._id],
        experienceLevel: 'Any',
        budget: 'Low ($5 - $15)',
        creator: rohan._id,
        status: 'upcoming',
      },
      {
        title: 'Full-Stack & System Design Peer Study Jam',
        description:
          'Focused 2-hour coworking & whiteboard architecture session for students and devs preparing for product engineering roles. Bring your laptop and a topic!',
        category: 'Learning',
        location: 'Bengaluru, HSR Layout',
        date: daysFromNow(6),
        time: '11:00 AM',
        maxParticipants: 5,
        participants: [kabir._id, aarav._id],
        experienceLevel: 'Intermediate',
        budget: 'Free',
        creator: kabir._id,
        status: 'upcoming',
      },
      {
        title: 'Sunset Acoustic Jam & Indie Song Circle',
        description:
          'Bring an acoustic guitar, ukulele, cajon, or just your voice! Casual rooftop jam covering indie pop, classic rock, and original acoustic pieces.',
        category: 'Music',
        location: 'Mumbai, Bandra',
        date: daysFromNow(7),
        time: '05:30 PM',
        maxParticipants: 8,
        participants: [sneha._id],
        experienceLevel: 'Beginner',
        budget: 'Free',
        creator: sneha._id,
        status: 'upcoming',
      },
      {
        title: 'Indie Film Screening & Director Discussion',
        description:
          'Watching a curated award-winning indie drama followed by a lively roundtable discussion over artisanal hot chocolate.',
        category: 'Entertainment',
        location: 'Delhi, Hauz Khas',
        date: daysFromNow(8),
        time: '06:00 PM',
        maxParticipants: 8,
        participants: [ananya._id],
        experienceLevel: 'Any',
        budget: 'Moderate ($15 - $25)',
        creator: ananya._id,
        status: 'upcoming',
      },
      {
        title: 'Weekend Turf Football 5v5 Match',
        description:
          'High-energy 5v5 turf football under floodlights. Looking for reliable wingers and defenders for weekly matches.',
        category: 'Sports',
        location: 'Bengaluru, Koramangala',
        date: daysFromNow(9),
        time: '08:00 PM',
        maxParticipants: 10,
        participants: [rohan._id, kabir._id],
        experienceLevel: 'Intermediate',
        budget: 'Low ($8 - $12)',
        creator: rohan._id,
        status: 'upcoming',
      },
      {
        title: 'Evening Acoustic Guitar & Songwriting Meetup',
        description:
          'Completed community jam session in Indiranagar where we practiced chord progressions and acoustic arrangements.',
        category: 'Music',
        location: 'Bengaluru, Indiranagar',
        date: daysFromNow(-4),
        time: '06:30 PM',
        maxParticipants: 4,
        participants: [aarav._id, maya._id],
        experienceLevel: 'Beginner',
        budget: 'Free',
        creator: aarav._id,
        status: 'completed',
      },
    ];

    const activities = await Activity.insertMany(activitiesData);
    const completedJam = activities[activities.length - 1];
    const badmintonActivity = activities[0];
    const trekActivity = activities[1];

    // Partner Requests (Accepted, Pending, Rejected)
    await PartnerRequest.insertMany([
      {
        sender: aarav._id,
        receiver: maya._id,
        activity: trekActivity._id,
        message: 'Hey Maya! Saw your Nandi Hills trek and would love to pair up for weekend hikes & jams.',
        status: 'accepted',
      },
      {
        sender: rohan._id,
        receiver: aarav._id,
        activity: badmintonActivity._id,
        message: 'Aarav, let us team up for Indiranagar badminton doubles and Friday game nights!',
        status: 'accepted',
      },
      {
        sender: kabir._id,
        receiver: aarav._id,
        message: 'Hey Aarav! Looking for a running and system design study partner around HSR/Indiranagar.',
        status: 'pending',
      },
      {
        sender: sneha._id,
        receiver: aarav._id,
        message: 'Would love to collaborate on an acoustic cover next time you visit Mumbai!',
        status: 'pending',
      },
      {
        sender: aarav._id,
        receiver: ananya._id,
        message: 'Hey Ananya! Planning a Himachal trip next month—let us connect if you are around.',
        status: 'pending',
      },
      {
        sender: ananya._id,
        receiver: rohan._id,
        message: 'Interested in joining your next gaming tournament remotely!',
        status: 'rejected',
      },
    ]);

    // Reviews
    await Review.insertMany([
      {
        reviewer: maya._id,
        reviewee: aarav._id,
        activity: completedJam._id,
        rating: 5,
        comment:
          'Aarav is super punctual, welcoming, and brings great energy to every session. Our acoustic meetup was effortless and fun!',
      },
      {
        reviewer: rohan._id,
        reviewee: aarav._id,
        activity: badmintonActivity._id,
        rating: 5,
        comment:
          'Awesome badminton doubles partner! Great court communication and always keeps the vibe positive.',
      },
      {
        reviewer: aarav._id,
        reviewee: maya._id,
        activity: completedJam._id,
        rating: 5,
        comment:
          'Maya is super organized and thoughtful—already looking forward to the Nandi Hills sunrise trek!',
      },
      {
        reviewer: aarav._id,
        reviewee: rohan._id,
        activity: badmintonActivity._id,
        rating: 5,
        comment:
          'Top-tier badminton player and an even better host for Friday board game nights.',
      },
      {
        reviewer: maya._id,
        reviewee: kabir._id,
        rating: 5,
        comment:
          'Kabir keeps everyone motivated on morning 5K runs without making beginners feel left behind.',
      },
      {
        reviewer: ananya._id,
        reviewee: sneha._id,
        rating: 5,
        comment:
          'Sneha creates such a warm, creative space at her music jam circles. Highly recommend pairing up!',
      },
    ]);

    // Chat Messages between accepted partners
    await Message.insertMany([
      {
        sender: maya._id,
        receiver: aarav._id,
        content: 'Hey Aarav! Excited for the Nandi Hills trek this weekend. Are you bringing your camera?',
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
      },
      {
        sender: aarav._id,
        receiver: maya._id,
        content: 'Hey Maya! Definitely bringing it. Should we meet near Indiranagar metro at 4:50 AM?',
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
      },
      {
        sender: maya._id,
        receiver: aarav._id,
        content: '4:50 AM works great! Kabir is joining us too. See you Saturday morning!',
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 45),
      },
      {
        sender: rohan._id,
        receiver: aarav._id,
        content: 'Court 3 is booked for Sunday 7:30 AM. Ready to defend our doubles streak?',
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 120),
      },
      {
        sender: aarav._id,
        receiver: rohan._id,
        content: 'Always ready! Bringing fresh Yonex shuttles.',
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 90),
      },
    ]);

    // Notifications for Aarav
    await Notification.insertMany([
      {
        user: aarav._id,
        type: 'partner_request',
        title: 'New Partner Request',
        message: 'Kabir Mehta sent you a partner request.',
        link: '/requests',
        relatedUser: kabir._id,
        read: false,
      },
      {
        user: aarav._id,
        type: 'partner_request',
        title: 'New Partner Request',
        message: 'Sneha Nair sent you a partner request.',
        link: '/requests',
        relatedUser: sneha._id,
        read: false,
      },
      {
        user: aarav._id,
        type: 'new_message',
        title: 'New Message',
        message: 'Maya Patel sent you a message about the Nandi Hills trek.',
        link: `/chat?partner=${maya._id}`,
        relatedUser: maya._id,
        read: false,
      },
      {
        user: aarav._id,
        type: 'new_review',
        title: 'New Partner Review',
        message: 'Maya Patel left you a 5-star review.',
        link: `/profile/${aarav._id}`,
        relatedUser: maya._id,
        read: true,
      },
    ]);

    console.log('Database seeded successfully!');
    console.log('Demo Login -> Email: aarav@pairup.dev | Password: password123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
