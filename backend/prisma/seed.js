import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Seeds realistic two-sided marketplace data:
 * - 2 Clients, 3 Freelancers, 1 Admin
 * - 4 Freelancer Gigs
 * - 3 Client Job Requests
 * - 3 Proposals on open jobs
 * - 2 Completed Orders with Reviews (and pre-aggregated ratingAvg / reviewCount)
 */
async function main() {
  console.log('Seeding freelance marketplace database...');

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // Clean existing records in dependency order for idempotent re-seeding
  await prisma.review.deleteMany();
  await prisma.order.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.jobRequest.deleteMany();
  await prisma.gig.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Users
  const client1 = await prisma.user.create({
    data: {
      name: 'Alice Tan',
      email: 'alice.client@example.com',
      passwordHash,
      role: 'CLIENT',
      bio: 'Product Manager at a growing FinTech startup looking for cloud and full-stack talent.',
      skills: ['Product Management', 'FinTech', 'API Design'],
    },
  });

  const client2 = await prisma.user.create({
    data: {
      name: 'Budi Santoso',
      email: 'budi.client@example.com',
      passwordHash,
      role: 'CLIENT',
      bio: 'Founder of an e-commerce analytics SaaS platform.',
      skills: ['SaaS', 'Analytics', 'Growth'],
    },
  });

  const freelancer1 = await prisma.user.create({
    data: {
      name: 'Clara Wijaya',
      email: 'clara.freelancer@example.com',
      passwordHash,
      role: 'FREELANCER',
      bio: 'Senior Backend & Cloud Engineer specializing in Node.js, PostgreSQL, and Google Cloud Platform.',
      skills: ['Node.js', 'Express', 'PostgreSQL', 'Prisma', 'GCP', 'Docker'],
      ratingAvg: 5.0,
      reviewCount: 1,
      aiReviewSummary:
        '• Consistently delivers production-ready Node.js APIs ahead of schedule.\n• Strong security focus with clean documentation and tests.\n• Responsive communicator who explains architectural trade-offs clearly.',
    },
  });

  const freelancer2 = await prisma.user.create({
    data: {
      name: 'Dimas Pratama',
      email: 'dimas.freelancer@example.com',
      passwordHash,
      role: 'FREELANCER',
      bio: 'Full-stack TypeScript developer & UI/UX designer crafting fast SaaS dashboards.',
      skills: ['React', 'Next.js', 'TypeScript', 'TailwindCSS', 'Figma'],
      ratingAvg: 4.5,
      reviewCount: 1,
    },
  });

  const freelancer3 = await prisma.user.create({
    data: {
      name: 'Elena Rostova',
      email: 'elena.freelancer@example.com',
      passwordHash,
      role: 'FREELANCER',
      bio: 'Applied AI Engineer building Gemini & LLM-powered workflows and RAG pipelines.',
      skills: ['Python', 'Node.js', 'Gemini API', 'LLM', 'Cloud Run'],
      ratingAvg: 0,
      reviewCount: 0,
    },
  });

  await prisma.user.create({
    data: {
      name: 'Platform Admin',
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN',
      bio: 'Marketplace Operations Administrator.',
      skills: ['Moderation', 'Security'],
    },
  });

  // 2. Create Freelancer Gigs
  const gig1 = await prisma.gig.create({
    data: {
      freelancerId: freelancer1.id,
      title: 'I will build a secure Node.js & PostgreSQL REST API for Cloud Run',
      description:
        'Production-grade Express.js API with Prisma ORM, Zod validation, JWT RBAC, Swagger OpenAPI docs, and Docker containerization.',
      category: 'Backend Development',
      tags: ['nodejs', 'express', 'postgresql', 'prisma', 'gcp'],
      priceBasic: 250,
      priceStandard: 500,
      pricePremium: 950,
      deliveryDays: 5,
      isActive: true,
    },
  });

  const gig2 = await prisma.gig.create({
    data: {
      freelancerId: freelancer1.id,
      title: 'I will architect GCP IAM least-privilege & Cloud Tasks pipelines',
      description:
        'End-to-end GCP infrastructure hardening with isolated service accounts, Cloud Storage signed URLs, and OIDC-verified Cloud Tasks workers.',
      category: 'Cloud & DevOps',
      tags: ['gcp', 'iam', 'security', 'cloud-tasks', 'docker'],
      priceBasic: 300,
      priceStandard: 600,
      pricePremium: 1100,
      deliveryDays: 4,
      isActive: true,
    },
  });

  const gig3 = await prisma.gig.create({
    data: {
      freelancerId: freelancer2.id,
      title: 'I will design & build a modern Next.js SaaS admin dashboard',
      description:
        'Responsive Next.js + TailwindCSS frontend with clean component architecture, charts, and REST API integration.',
      category: 'Frontend Development',
      tags: ['nextjs', 'react', 'typescript', 'tailwindcss'],
      priceBasic: 200,
      priceStandard: 450,
      pricePremium: 850,
      deliveryDays: 6,
      isActive: true,
    },
  });

  await prisma.gig.create({
    data: {
      freelancerId: freelancer3.id,
      title: 'I will integrate Google Gemini AI workflows into your web app',
      description:
        'Structured JSON generation, semantic matching, and review summarization using @google/genai SDK.',
      category: 'AI & Machine Learning',
      tags: ['gemini', 'ai', 'nodejs', 'prompt-engineering'],
      priceBasic: 220,
      priceStandard: 480,
      pricePremium: 900,
      deliveryDays: 4,
      isActive: true,
    },
  });

  // 3. Create Client Job Requests
  const job1 = await prisma.jobRequest.create({
    data: {
      clientId: client1.id,
      title: 'Build Multi-Tenant Webhook Dispatcher Microservice',
      description:
        'We need a reliable Node.js service backed by PostgreSQL and Cloud Tasks to deliver signed webhooks to customer endpoints with retries.',
      category: 'Backend Development',
      requiredSkills: ['Node.js', 'PostgreSQL', 'Docker', 'GCP'],
      budgetMin: 400,
      budgetMax: 800,
      deadlineDays: 7,
      status: 'OPEN',
    },
  });

  const job2 = await prisma.jobRequest.create({
    data: {
      clientId: client2.id,
      title: 'AI-Powered Product Review Summarizer & Sentiment Dashboard',
      description:
        'Looking for an engineer to integrate Gemini 2.5 Flash to summarize weekly customer feedback and render insights in a React dashboard.',
      category: 'AI & Machine Learning',
      requiredSkills: ['Gemini API', 'Node.js', 'React'],
      budgetMin: 350,
      budgetMax: 700,
      deadlineDays: 10,
      status: 'OPEN',
    },
  });

  const job3 = await prisma.jobRequest.create({
    data: {
      clientId: client1.id,
      title: 'Landing Page Redesign for FinTech Onboarding',
      description:
        'Modernize our public onboarding flow with fast load times and accessible forms.',
      category: 'Frontend Development',
      requiredSkills: ['React', 'TailwindCSS', 'Figma'],
      budgetMin: 250,
      budgetMax: 500,
      deadlineDays: 5,
      status: 'COMPLETED',
    },
  });

  // 4. Create Proposals
  await prisma.proposal.create({
    data: {
      jobRequestId: job1.id,
      freelancerId: freelancer1.id,
      coverLetter:
        'I have built similar Cloud Tasks OIDC webhook dispatchers on Cloud Run. I can deliver the Prisma schema, retry worker, and full Swagger docs within 5 days.',
      proposedPrice: 600,
      deliveryDays: 5,
      status: 'PENDING',
    },
  });

  await prisma.proposal.create({
    data: {
      jobRequestId: job1.id,
      freelancerId: freelancer3.id,
      coverLetter:
        'Happy to help build the webhook dispatcher using Node.js, Zod validation, and clean unit-testable service layers.',
      proposedPrice: 550,
      deliveryDays: 6,
      status: 'PENDING',
    },
  });

  await prisma.proposal.create({
    data: {
      jobRequestId: job2.id,
      freelancerId: freelancer3.id,
      coverLetter:
        'I specialize in Gemini structured JSON outputs and can deliver the summarization pipeline plus API endpoints in 6 days.',
      proposedPrice: 520,
      deliveryDays: 6,
      status: 'PENDING',
    },
  });

  const acceptedProposalJob3 = await prisma.proposal.create({
    data: {
      jobRequestId: job3.id,
      freelancerId: freelancer2.id,
      coverLetter:
        'I can redesign and implement your FinTech onboarding flow in 4 days with responsive Tailwind components.',
      proposedPrice: 400,
      deliveryDays: 4,
      status: 'ACCEPTED',
    },
  });

  // 5. Create Completed Orders & Reviews
  const completedGigOrder = await prisma.order.create({
    data: {
      sourceType: 'GIG_DIRECT',
      gigId: gig1.id,
      clientId: client1.id,
      freelancerId: freelancer1.id,
      tier: 'STANDARD',
      totalPrice: 500,
      requirements: 'Need REST API boilerplate with JWT auth and Docker setup.',
      status: 'COMPLETED',
      deliveryNote: 'Delivered repository archive with OpenAPI docs and Postman collection.',
    },
  });

  await prisma.review.create({
    data: {
      orderId: completedGigOrder.id,
      gigId: gig1.id,
      clientId: client1.id,
      freelancerId: freelancer1.id,
      rating: 5,
      comment:
        'Exceptional code quality and clear documentation. Deployed smoothly on the first try!',
    },
  });

  const completedJobOrder = await prisma.order.create({
    data: {
      sourceType: 'JOB_PROPOSAL',
      jobRequestId: job3.id,
      proposalId: acceptedProposalJob3.id,
      clientId: client1.id,
      freelancerId: freelancer2.id,
      totalPrice: 400,
      requirements: 'Completed onboarding UI redesign from accepted proposal.',
      status: 'COMPLETED',
      deliveryNote: 'Delivered responsive Figma-to-React components.',
    },
  });

  await prisma.review.create({
    data: {
      orderId: completedJobOrder.id,
      jobRequestId: job3.id,
      clientId: client1.id,
      freelancerId: freelancer2.id,
      rating: 5,
      comment: 'Great visual polish and fast turnaround.',
    },
  });

  // Ensure freelancer2 rating matches seeded review (1 review of 5 -> 5.0)
  await prisma.user.update({
    where: { id: freelancer2.id },
    data: { ratingAvg: 5.0, reviewCount: 1 },
  });

  // Also create an active pending gig order for quick testing
  await prisma.order.create({
    data: {
      sourceType: 'GIG_DIRECT',
      gigId: gig3.id,
      clientId: client2.id,
      freelancerId: freelancer2.id,
      tier: 'BASIC',
      totalPrice: 200,
      requirements: 'Analytics overview page with 3 KPI cards and revenue chart.',
      status: 'PENDING',
    },
  });

  console.log('Seed completed successfully!');
  console.log('Sample Accounts (Password for all: Password123!):');
  console.log('  CLIENT:     alice.client@example.com');
  console.log('  CLIENT:     budi.client@example.com');
  console.log('  FREELANCER: clara.freelancer@example.com');
  console.log('  FREELANCER: dimas.freelancer@example.com');
  console.log('  FREELANCER: elena.freelancer@example.com');
  console.log('  ADMIN:      admin@example.com');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
