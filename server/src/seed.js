import dotenv from 'dotenv';
import { connectDB, disconnectDB } from './config/db.js';
import User from './models/User.js';
import Application from './models/Application.js';

dotenv.config();

const daysFromNow = (offsetDays, hour = 11, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const demoEmail = 'demo@placetrack.dev';

const seedApplications = (userId) => [
  {
    user: userId,
    company: 'Frigga Cloud',
    role: 'Software Developer Intern',
    status: 'Technical Interview',
    jobType: 'Internship',
    workMode: 'Remote',
    location: 'India (Remote)',
    packageLpa: 6.0,
    applicationDate: daysFromNow(-10),
    interviewDate: daysFromNow(2, 14, 30),
    interviewRound: 'Full-Stack MERN Technical Discussion',
    deadline: daysFromNow(1, 23, 59),
    jobUrl: 'https://example.com/careers/frigga-cloud',
    recruiterName: 'Placement Team',
    recruiterEmail: 'talent@friggacloud.example',
    notes: 'Present PlaceTrack architecture, REST API validations, and MongoDB schema design.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-10), note: 'Submitted application and resume' },
      { status: 'Online Assessment', changedAt: daysFromNow(-6), note: 'Received practical MERN challenge' },
      { status: 'Technical Interview', changedAt: daysFromNow(-1), note: 'Shortlisted for technical round' },
    ],
  },
  {
    user: userId,
    company: 'Razorpay',
    role: 'SDE Intern (Backend)',
    status: 'Online Assessment',
    jobType: 'PPO / Internship + FT',
    workMode: 'Hybrid',
    location: 'Bengaluru',
    packageLpa: 18.0,
    applicationDate: daysFromNow(-8),
    interviewDate: daysFromNow(3, 18, 0),
    interviewRound: 'HackerRank DSA & SQL Test',
    deadline: daysFromNow(3, 18, 0),
    jobUrl: 'https://example.com/careers/razorpay',
    recruiterName: 'Ananya Nair',
    recruiterEmail: 'ananya@razorpay.example',
    notes: 'Revise graph algorithms, indexing in SQL/NoSQL, and rate limiting basics.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-8), note: 'Applied via campus portal' },
      { status: 'Online Assessment', changedAt: daysFromNow(-4), note: 'Assessment link received' },
    ],
  },
  {
    user: userId,
    company: 'Atlassian',
    role: 'Software Engineer Graduate',
    status: 'HR Interview',
    jobType: 'Full-time',
    workMode: 'Hybrid',
    location: 'Bengaluru',
    packageLpa: 28.5,
    applicationDate: daysFromNow(-21),
    interviewDate: daysFromNow(5, 11, 0),
    interviewRound: 'Values & Culture Fit Round',
    jobUrl: 'https://example.com/careers/atlassian',
    recruiterName: 'Rohan Mehta',
    recruiterEmail: 'rohan@atlassian.example',
    notes: 'Prepare STAR stories about team projects, debugging under pressure, and ownership.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-21), note: 'Employee referral submission' },
      { status: 'Online Assessment', changedAt: daysFromNow(-16), note: 'Cleared coding round (2/2)' },
      { status: 'Technical Interview', changedAt: daysFromNow(-9), note: 'Cleared system design & coding rounds' },
      { status: 'HR Interview', changedAt: daysFromNow(-2), note: 'Final values round scheduled' },
    ],
  },
  {
    user: userId,
    company: 'Zoho',
    role: 'Software Developer',
    status: 'Selected',
    jobType: 'Full-time',
    workMode: 'On-site',
    location: 'Chennai',
    packageLpa: 8.5,
    applicationDate: daysFromNow(-30),
    interviewRound: 'Offer Confirmed',
    recruiterName: 'Karthik S',
    recruiterEmail: 'karthik@zoho.example',
    notes: 'Received official offer letter. Need to respond before end of month.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-30), note: 'On-campus drive registration' },
      { status: 'Online Assessment', changedAt: daysFromNow(-26), note: 'Aptitude + C/Java programming' },
      { status: 'Technical Interview', changedAt: daysFromNow(-19), note: 'Low-level design round completed' },
      { status: 'HR Interview', changedAt: daysFromNow(-14), note: 'Compensation discussion complete' },
      { status: 'Selected', changedAt: daysFromNow(-11), note: 'Offer letter received!' },
    ],
  },
  {
    user: userId,
    company: 'Persistent Systems',
    role: 'Graduate Trainee Engineer',
    status: 'Selected',
    jobType: 'Full-time',
    workMode: 'Hybrid',
    location: 'Pune',
    packageLpa: 7.2,
    applicationDate: daysFromNow(-35),
    notes: 'Backup on-campus offer secured.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-35), note: 'Applied via TPO' },
      { status: 'Selected', changedAt: daysFromNow(-18), note: 'Final selection list published' },
    ],
  },
  {
    user: userId,
    company: 'Postman',
    role: 'API Platform Intern',
    status: 'Applied',
    jobType: 'Internship',
    workMode: 'Remote',
    location: 'Bengaluru (Remote)',
    packageLpa: 12.0,
    applicationDate: daysFromNow(-2),
    deadline: daysFromNow(7, 23, 59),
    jobUrl: 'https://example.com/careers/postman',
    notes: 'Submitted portfolio with REST API test suite.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-2), note: 'Applied through careers page' },
    ],
  },
  {
    user: userId,
    company: 'BrowserStack',
    role: 'Software Engineer Intern',
    status: 'Applied',
    jobType: 'PPO / Internship + FT',
    workMode: 'Hybrid',
    location: 'Mumbai',
    packageLpa: 14.0,
    applicationDate: daysFromNow(-4),
    notes: 'Waiting for initial resume screening update.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-4), note: 'Applied online' },
    ],
  },
  {
    user: userId,
    company: 'Infosys',
    role: 'Specialist Programmer',
    status: 'Rejected',
    jobType: 'Full-time',
    workMode: 'On-site',
    location: 'Pune',
    packageLpa: 9.5,
    applicationDate: daysFromNow(-28),
    notes: 'Need to practice dynamic programming edge cases and time management.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-28), note: 'HackWithInfy registration' },
      { status: 'Online Assessment', changedAt: daysFromNow(-22), note: 'Completed 2 of 3 problems' },
      { status: 'Rejected', changedAt: daysFromNow(-17), note: 'Did not clear cutoff for final round' },
    ],
  },
  {
    user: userId,
    company: 'Swiggy',
    role: 'Frontend Developer Intern',
    status: 'Rejected',
    jobType: 'Internship',
    workMode: 'Hybrid',
    location: 'Bengaluru',
    packageLpa: 10.0,
    applicationDate: daysFromNow(-24),
    notes: 'Improve React performance optimization answers (memoization, virtualization).',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-24), note: 'Applied via LinkedIn' },
      { status: 'Technical Interview', changedAt: daysFromNow(-15), note: 'Machine coding round' },
      { status: 'Rejected', changedAt: daysFromNow(-12), note: 'Feedback: strengthen state management depth' },
    ],
  },
  {
    user: userId,
    company: 'Meesho',
    role: 'Full Stack Engineer (Intern)',
    status: 'Technical Interview',
    jobType: 'PPO / Internship + FT',
    workMode: 'Hybrid',
    location: 'Bengaluru',
    packageLpa: 16.0,
    applicationDate: daysFromNow(-12),
    interviewDate: daysFromNow(8, 16, 0),
    interviewRound: 'Round 2: Problem Solving & React UI',
    notes: 'Review debouncing, custom hooks, and MongoDB aggregation pipelines.',
    statusHistory: [
      { status: 'Applied', changedAt: daysFromNow(-12), note: 'Submitted via referral' },
      { status: 'Online Assessment', changedAt: daysFromNow(-7), note: 'Passed online coding round' },
      { status: 'Technical Interview', changedAt: daysFromNow(-3), note: 'Scheduled Round 2 interview' },
    ],
  },
];

const runSeed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placetrack';
  await connectDB(uri);

  let user = await User.findOne({ email: demoEmail });
  if (!user) {
    user = await User.create({
      name: 'Demo Student',
      email: demoEmail,
      password: 'Password@123',
      college: 'Sample Institute of Technology',
      branch: 'Computer Science & Engineering',
      graduationYear: 2027,
    });
  }

  await Application.deleteMany({ user: user._id });
  const records = seedApplications(user._id);
  await Application.insertMany(records);

  console.log(`Seeded ${records.length} applications for ${demoEmail} (password: Password@123)`);
  await disconnectDB();
};

runSeed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
