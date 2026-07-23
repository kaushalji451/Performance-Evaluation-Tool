import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Company, User, FeedbackCycle, Feedback } from '../models';
import { Role, FeedbackCycleStatus, FeedbackParameter } from '../types';

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/performance_evaluation';

const seedCompanies = async () => {
  const companies = await Company.insertMany([
    { name: 'Ashoka Textiles' },
    { name: 'Bright Path Consulting' },
  ]);
  console.log(`Seeded ${companies.length} companies`);
  return companies;
};

const seedAshokaTextiles = async (companyId: string) => {
  const coo = await User.create({
    companyId,
    name: 'COO',
    email: 'coo@ashokatextiles.com',
    password: 'password123',
    role: Role.HR,
    isActive: true,
  });

  const rohan = await User.create({
    companyId,
    name: 'Rohan',
    email: 'rohan@ashokatextiles.com',
    password: 'password123',
    role: Role.MANAGER,
    managerId: coo._id.toString(),
    isActive: true,
  });

  const priya = await User.create({
    companyId,
    name: 'Priya',
    email: 'priya@ashokatextiles.com',
    password: 'password123',
    role: Role.MANAGER,
    managerId: rohan._id.toString(),
    isActive: true,
  });

  const employeeNames = [
    'Employee1',
    'Employee2',
    'Employee3',
    'Employee4',
    'Employee5',
    'Employee6',
  ];

  const employees = [];
  for (let i = 0; i < employeeNames.length; i++) {
    const emp = await User.create({
      companyId,
      name: employeeNames[i],
      email: `${employeeNames[i].toLowerCase()}@ashokatextiles.com`,
      password: 'password123',
      role: Role.EMPLOYEE,
      managerId: priya._id.toString(),
      isActive: true,
    });
    employees.push(emp);
  }

  console.log(`Created COO, Rohan, Priya, and ${employees.length} employees for Ashoka Textiles`);

  return { coo, rohan, priya, employees };
};

const seedBrightPath = async (companyId: string) => {
  const founder = await User.create({
    companyId,
    name: 'Founder',
    email: 'founder@brightpath.com',
    password: 'password123',
    role: Role.HR,
    isActive: true,
  });

  const employeeNames = [
    'Employee1',
    'Employee2',
    'Employee3',
    'Employee4',
    'Employee5',
    'Employee6',
    'Employee7',
    'Employee8',
  ];

  const employees = [];
  for (let i = 0; i < employeeNames.length; i++) {
    const emp = await User.create({
      companyId,
      name: employeeNames[i],
      email: `${employeeNames[i].toLowerCase()}@brightpath.com`,
      password: 'password123',
      role: Role.EMPLOYEE,
      managerId: founder._id.toString(),
      isActive: true,
    });
    employees.push(emp);
  }

  console.log(`Created Founder and ${employees.length} employees for Bright Path Consulting`);

  return { founder, employees };
};

const generateFeedbackItems = () => {
  const parameters = [
    FeedbackParameter.OWNERSHIP,
    FeedbackParameter.COMMUNICATION,
    FeedbackParameter.QUALITY_OF_WORK,
    FeedbackParameter.COLLABORATION,
    FeedbackParameter.INITIATIVE,
  ];
  const comments = [
    'Excellent work, consistently delivers high quality.',
    'Good communication skills, keeps team informed.',
    'Takes ownership of tasks and sees them through.',
    'Great collaborator, always willing to help.',
    'Shows initiative and suggests improvements.',
    'Solid performance with room for growth.',
    'Meets expectations in most areas.',
    'Strong team player with positive attitude.',
    'Demonstrates leadership qualities.',
    'Reliable and consistent in delivery.',
  ];

  return parameters.map((param, index) => ({
    parameter: param,
    score: Math.floor(Math.random() * 3) + 3,
    comment: comments[index % comments.length],
  }));
};

const seedFeedback = async (
  companyId: string,
  cycleId: string,
  managerId: string,
  employeeIds: string[]
) => {
  for (const employeeId of employeeIds) {
    await Feedback.create({
      companyId,
      cycleId,
      managerId,
      employeeId,
      submitted: true,
      submittedAt: new Date(),
      feedbackItems: generateFeedbackItems(),
    });
  }
  console.log(`Seeded ${employeeIds.length} feedback entries`);
};

const runSeed = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await mongoose.connection.db!.dropDatabase();
    console.log('Dropped existing database');

    const companies = await seedCompanies();

    const ashoka = companies.find((c) => c.name === 'Ashoka Textiles')!;
    const brightPath = companies.find((c) => c.name === 'Bright Path Consulting')!;

    const ashokaData = await seedAshokaTextiles(ashoka._id.toString());
    const brightData = await seedBrightPath(brightPath._id.toString());

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const ashokaCycle = await FeedbackCycle.create({
      companyId: ashoka._id.toString(),
      month: currentMonth,
      year: currentYear,
      status: FeedbackCycleStatus.OPEN,
    });

    const brightCycle = await FeedbackCycle.create({
      companyId: brightPath._id.toString(),
      month: currentMonth,
      year: currentYear,
      status: FeedbackCycleStatus.OPEN,
    });

    await seedFeedback(
      ashoka._id.toString(),
      ashokaCycle._id.toString(),
      ashokaData.rohan._id.toString(),
      [ashokaData.priya._id.toString()]
    );

    await seedFeedback(
      ashoka._id.toString(),
      ashokaCycle._id.toString(),
      ashokaData.priya._id.toString(),
      ashokaData.employees.map((e) => e._id.toString())
    );

    await seedFeedback(
      brightPath._id.toString(),
      brightCycle._id.toString(),
      brightData.founder._id.toString(),
      brightData.employees.map((e) => e._id.toString())
    );

    console.log('\nSeed completed successfully!');
    console.log('\nLogin credentials:');
    console.log('--- Ashoka Textiles ---');
    console.log('HR (COO): coo@ashokatextiles.com / password123');
    console.log('Manager (Rohan): rohan@ashokatextiles.com / password123');
    console.log('Manager (Priya): priya@ashokatextiles.com / password123');
    console.log('Employee1: employee1@ashokatextiles.com / password123');
    console.log('\n--- Bright Path Consulting ---');
    console.log('HR (Founder): founder@brightpath.com / password123');
    console.log('Employee1: employee1@brightpath.com / password123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

runSeed();
