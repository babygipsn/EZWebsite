import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash("admin1234", 10);
  const custPass = await bcrypt.hash("customer1234", 10);

  const admin = await prisma.user.upsert({
    where: { email: "team@ezwebsite.app" },
    update: {},
    create: {
      email: "team@ezwebsite.app",
      name: "EZWebsite Team",
      passwordHash: adminPass,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "sam@acme.coffee" },
    update: {},
    create: {
      email: "sam@acme.coffee",
      name: "Sam Rivera",
      passwordHash: custPass,
      role: "CUSTOMER",
    },
  });

  // Only seed demo projects once.
  const existing = await prisma.project.count({ where: { customerId: customer.id } });
  if (existing === 0) {
    const p1 = await prisma.project.create({
      data: {
        customerId: customer.id,
        businessName: "Acme Coffee Roasters",
        industry: "Cafe / food & drink",
        goal: "Show our menu, location and hours, and let people book a table.",
        pages: "Home, Menu, About, Gallery, Contact",
        styleNotes: "Warm and cozy, earth tones, lots of photos.",
        contactInfo: "hello@acme.coffee · (555) 123-4567 · 12 Bean St, Portland",
        status: "SUBMITTED",
      },
    });
    await prisma.projectEvent.create({
      data: { projectId: p1.id, kind: "created", detail: 'Request submitted for "Acme Coffee Roasters".' },
    });

    const p2 = await prisma.project.create({
      data: {
        customerId: customer.id,
        businessName: "Harbor Yoga Studio",
        industry: "Health & wellness",
        goal: "Promote classes and let people sign up for a free trial.",
        pages: "Home, Classes, Schedule, Pricing, Contact",
        styleNotes: "Calm, airy, sage green and cream.",
        contactInfo: "hi@harboryoga.com · (555) 987-6543",
        status: "IN_REVIEW",
        hoursSpent: 3.5,
        difficulty: 2,
        generatedHtml: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbor Yoga Studio</title><style>body{margin:0;font-family:system-ui;color:#1f2937}.hero{background:linear-gradient(135deg,#7c9885,#5b7763);color:#fff;padding:5rem 1.5rem;text-align:center}.hero h1{font-size:2.5rem;margin:.2rem}main{max-width:820px;margin:auto;padding:2rem 1.5rem}section{padding:2rem 0;border-bottom:1px solid #eee}h2{color:#5b7763}</style></head><body><div class="hero"><h1>Harbor Yoga Studio</h1><p>Breathe. Move. Belong.</p></div><main><section id="classes"><h2>Classes</h2><p>Vinyasa, restorative, and beginner-friendly flows every day of the week.</p></section><section id="trial"><h2>Free trial</h2><p>Your first class is on us. Email hi@harboryoga.com to book.</p></section><section id="contact"><h2>Contact</h2><p>hi@harboryoga.com · (555) 987-6543</p></section></main></body></html>`,
        aiNotes: "Generated in STUB mode (no ANTHROPIC_API_KEY set).",
      },
    });
    await prisma.projectEvent.createMany({
      data: [
        { projectId: p2.id, kind: "created", detail: 'Request submitted for "Harbor Yoga Studio".' },
        { projectId: p2.id, kind: "generated", detail: "First draft generated." },
      ],
    });
    await prisma.message.create({
      data: {
        projectId: p2.id,
        authorId: admin.id,
        body: "Hi Sam! Here's a first draft of your yoga studio site. Let me know what you'd like to change.",
      },
    });
  }

  console.log("Seed complete.");
  console.log("  Admin:    team@ezwebsite.app / admin1234");
  console.log("  Customer: sam@acme.coffee / customer1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
