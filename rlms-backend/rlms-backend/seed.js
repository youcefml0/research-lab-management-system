require('dotenv').config();
const crypto = require('crypto');
const mongoose = require('mongoose');
const Researcher = require('./models/Researcher');
const Team = require('./models/Team');
const Publication = require('./models/Publication');
const News = require('./models/News');

const createSeedPassword = () => crypto.randomBytes(32).toString('hex');

const seedData = async () => {
  try {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Database seeding is disabled in production.');
    }

    const adminEmail = process.env.SEED_ADMIN_EMAIL;
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    const allowReset = process.env.ALLOW_DB_RESET === 'true';

    if (!adminEmail || !adminPassword || adminPassword.length < 12) {
      throw new Error('Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 12 characters in .env.');
    }

    if (allowReset && process.env.NODE_ENV !== 'development') {
      throw new Error('Database reset is allowed only when NODE_ENV=development.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const existingData = await Promise.all([
      Researcher.exists({}),
      Team.exists({}),
      Publication.exists({}),
      News.exists({})
    ]);

    if (existingData.some(Boolean) && !allowReset) {
      throw new Error('Database already contains data. Set ALLOW_DB_RESET=true with NODE_ENV=development only to replace it.');
    }

    if (allowReset) {
      await Researcher.deleteMany({});
      await Team.deleteMany({});
      await Publication.deleteMany({});
      await News.deleteMany({});
      console.log('Existing data cleared after explicit development reset.');
    }

    // 2. Create Researchers
    const researchers = await Researcher.create([
      {
        fullName: 'Dr. John Smith',
        email: adminEmail,
        password: adminPassword,
        role: 'Admin',
        title: 'Director of Research',
        specialization: 'Artificial Intelligence',
        bio: 'Expert in neural networks and deep learning.',
        profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=1974'
      },
      {
        fullName: 'Dr. Sarah Chen',
        email: 'sarah.chen@lab.com',
        password: createSeedPassword(),
        role: 'Doctor',
        title: 'Senior Scientist',
        specialization: 'Computer Vision',
        bio: 'Focusing on medical imaging and autonomous systems.',
        profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=1974'
      },
      {
        fullName: 'Prof. Robert Miller',
        email: 'robert.miller@lab.com',
        password: createSeedPassword(),
        role: 'Professor',
        title: 'Lead Investigator',
        specialization: 'Quantum Computing',
        bio: 'Pioneering quantum algorithms for chemistry.',
        profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=2070'
      },
      {
        fullName: 'Alice Johnson',
        email: 'alice.j@lab.com',
        password: createSeedPassword(),
        role: 'PhD Student',
        title: 'PhD Student',
        specialization: 'NLP',
        bio: 'Researching Large Language Models and ethics.'
      },
      {
        fullName: 'Dr. Elena Rodriguez',
        email: 'elena.r@lab.com',
        password: createSeedPassword(),
        role: 'Doctor',
        title: 'Research Fellow',
        specialization: 'Biotechnology',
        bio: 'Advancing CRISPR technology and gene editing.'
      },
      {
        fullName: 'David Wang',
        email: 'david.wang@lab.com',
        password: createSeedPassword(),
        role: 'PhD Student',
        title: 'Research Assistant',
        specialization: 'Robotics',
        bio: 'Designing human-robot interaction systems.'
      },
      {
        fullName: 'Dr. Michael Brown',
        email: 'michael.b@lab.com',
        password: createSeedPassword(),
        role: 'Doctor',
        title: 'Assistant Professor',
        specialization: 'Cybersecurity',
        bio: 'Securing IoT devices and critical infrastructure.'
      },
      {
        fullName: 'Lisa Taylor',
        email: 'lisa.t@lab.com',
        password: createSeedPassword(),
        role: 'PhD Student',
        title: 'Postdoc Researcher',
        specialization: 'Nanotechnology',
        bio: 'Synthesizing carbon nanotubes for electronics.'
      }
    ]);
    console.log('Researchers seeded.');

    // 3. Create Teams
    const teams = await Team.create([
      {
        teamName: 'AI & Machine Learning',
        researchFocus: 'Neural Networks, Deep Learning, and NLP',
        description: 'Pioneering the next generation of intelligent systems that can learn and adapt in complex environments.',
        leader: researchers[0]._id,
        members: [researchers[1]._id, researchers[3]._id, researchers[5]._id],
        icon: 'psychology',
        activeProjects: [
          { name: 'Ethical Neural Network Optimization', description: 'Improving model fairness and transparency for clinical AI systems.' },
          { name: 'NLP for Research Summaries', description: 'Building automated literature review tools for researchers.' }
        ],
        themes: ['Artificial Intelligence', 'Machine Learning', 'Ethics']
      },
      {
        teamName: 'Quantum Systems',
        researchFocus: 'Quantum Hardware and Algorithms',
        description: 'Exploring the frontiers of quantum mechanics to build computers that solve impossible problems.',
        leader: researchers[2]._id,
        members: [researchers[7]._id],
        icon: 'bolt',
        activeProjects: [
          { name: '128-Qubit Processor Integration', description: 'Deploying scalable quantum compute infrastructure for advanced simulations.' }
        ],
        themes: ['Quantum Computing', 'Quantum Hardware', 'Algorithms']
      },
      {
        teamName: 'Bio-Digital Lab',
        researchFocus: 'Bioinformatics and Gene Editing',
        description: 'Merging biology with computer science to accelerate medical breakthroughs and genetic research.',
        leader: researchers[4]._id,
        members: [researchers[1]._id, researchers[5]._id],
        icon: 'biotech',
        activeProjects: [
          { name: 'CRISPR Gene Therapy Pipeline', description: 'Designing safer gene-editing workflows for targeted therapies.' }
        ],
        themes: ['Biotechnology', 'Bioinformatics', 'Gene Editing']
      }
    ]);
    console.log('Teams seeded.');

    // Update researchers with teamId
    await Researcher.findByIdAndUpdate(researchers[0]._id, { teamId: teams[0]._id }); // Admin in AI team
    await Researcher.findByIdAndUpdate(researchers[1]._id, { teamId: teams[0]._id }); // Sarah Chen in AI team
    await Researcher.findByIdAndUpdate(researchers[2]._id, { teamId: teams[1]._id }); // Robert Miller in Quantum team
    await Researcher.findByIdAndUpdate(researchers[3]._id, { teamId: teams[0]._id }); // Alice Johnson in AI team
    await Researcher.findByIdAndUpdate(researchers[4]._id, { teamId: teams[2]._id }); // Elena Rodriguez in Bio-Digital team
    await Researcher.findByIdAndUpdate(researchers[5]._id, { teamId: teams[0]._id }); // David Wang in AI team
    await Researcher.findByIdAndUpdate(researchers[6]._id, { teamId: teams[2]._id }); // Michael Brown in Bio-Digital team
    await Researcher.findByIdAndUpdate(researchers[7]._id, { teamId: teams[1]._id }); // Lisa Taylor in Quantum team

    console.log('Researcher team assignments updated.');

    // 4. Create Publications
    await Publication.create([
      {
        title: 'Deep Learning for Medical Diagnosis',
        authors: [researchers[0]._id, researchers[1]._id],
        year: 2026,
        publisher: 'Nature Medicine',
        pdfLink: 'https://example.com/paper1.pdf',
        team: teams[0]._id,
        createdBy: researchers[0]._id,
        tags: ['Artificial Intelligence', 'Machine Learning'],
        status: 'Approved',
        doi: '10.1101/2026.01.01',
        citations: 42
      },
      {
        title: 'Quantum Advantage in Chemistry Simulations',
        authors: [researchers[2]._id],
        year: 2025,
        publisher: 'Science',
        pdfLink: 'https://example.com/paper2.pdf',
        team: teams[1]._id,
        createdBy: researchers[2]._id,
        tags: ['Quantum Computing', 'Algorithms'],
        status: 'Approved',
        doi: '10.1126/science.abc1234',
        citations: 128
      },
      {
        title: 'CRISPR-Cas9: A New Era of Gene Editing',
        authors: [researchers[4]._id, researchers[1]._id],
        year: 2026,
        publisher: 'Cell',
        pdfLink: 'https://example.com/paper3.pdf',
        team: teams[2]._id,
        createdBy: researchers[4]._id,
        tags: ['Biotechnology', 'Bioinformatics'],
        status: 'Approved',
        doi: '10.1016/j.cell.2026.05.001',
        citations: 15
      }
    ]);
    console.log('Publications seeded.');

    // 5. Create News
    await News.create([
      {
        headline: 'Lab Wins Global AI Innovation Award',
        category: 'Award',
        fullStory: 'Our AI & Machine Learning team has been recognized for their groundbreaking work on ethical neural networks.',
        image: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&q=80&w=2070',
        date: new Date()
      },
      {
        headline: 'New Quantum Processor Installed',
        category: 'Upgrade',
        fullStory: 'The lab has successfully installed a 128-qubit quantum processor, the most powerful in the region.',
        image: 'https://images.unsplash.com/photo-1519389403723-8fb761d15291?auto=format&fit=crop&q=80&w=2070',
        date: new Date(Date.now() - 86400000 * 5)
      }
    ]);
    console.log('News seeded.');

    console.log('Database seeding completed successfully! 🚀');
    console.log('Admin account created using SEED_ADMIN_EMAIL.');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
