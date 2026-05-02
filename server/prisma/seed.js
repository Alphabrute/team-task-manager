import bcrypt from "bcrypt";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const [admin, member1, member2] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword
      }
    }),
    prisma.user.create({
      data: {
        name: "Member One",
        email: "member1@example.com",
        password: hashedPassword
      }
    }),
    prisma.user.create({
      data: {
        name: "Member Two",
        email: "member2@example.com",
        password: hashedPassword
      }
    })
  ]);

  const project = await prisma.project.create({
    data: {
      name: "Ethara AI Launch Plan",
      description: "Sample project for coordinating assessment-ready team tasks.",
      createdById: admin.id,
      members: {
        create: [
          { userId: admin.id, role: "ADMIN" },
          { userId: member1.id, role: "MEMBER" },
          { userId: member2.id, role: "MEMBER" }
        ]
      }
    }
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Finalize project brief",
        description: "Confirm scope, role rules, and acceptance criteria.",
        dueDate: daysFromNow(-2),
        priority: "HIGH",
        status: "IN_PROGRESS",
        projectId: project.id,
        assignedToId: admin.id,
        createdById: admin.id
      },
      {
        title: "Design dashboard metrics",
        description: "Prepare task counts, overdue views, and user workload cards.",
        dueDate: daysFromNow(2),
        priority: "HIGH",
        status: "TODO",
        projectId: project.id,
        assignedToId: member1.id,
        createdById: admin.id
      },
      {
        title: "Build member workflow",
        description: "Ensure members only see assigned tasks and can update status.",
        dueDate: daysFromNow(4),
        priority: "MEDIUM",
        status: "TODO",
        projectId: project.id,
        assignedToId: member2.id,
        createdById: admin.id
      },
      {
        title: "Record demo walkthrough",
        description: "Show login, project creation, member management, and task updates.",
        dueDate: daysFromNow(6),
        priority: "MEDIUM",
        status: "TODO",
        projectId: project.id,
        assignedToId: member1.id,
        createdById: admin.id
      },
      {
        title: "Prepare deployment notes",
        description: "Document Railway setup and required environment variables.",
        dueDate: daysFromNow(-1),
        priority: "LOW",
        status: "DONE",
        projectId: project.id,
        assignedToId: member2.id,
        createdById: admin.id
      }
    ]
  });

  console.log("Database seeded successfully");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
