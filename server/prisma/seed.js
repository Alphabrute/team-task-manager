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

  const [admin, member1, member2] = await Promise.all(
    [
      { name: "Admin User", email: "admin@example.com" },
      { name: "Member One", email: "member1@example.com" },
      { name: "Member Two", email: "member2@example.com" }
    ].map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          password: hashedPassword
        },
        create: {
          ...user,
          password: hashedPassword
        }
      })
    )
  );

  const projectData = {
    name: "Ethara AI Launch Plan",
    description: "Sample project for coordinating assessment-ready team tasks.",
    createdById: admin.id
  };

  const existingProject = await prisma.project.findFirst({
    where: {
      name: "Ethara AI Launch Plan",
      createdById: admin.id
    }
  });

  const project = existingProject
    ? await prisma.project.update({
        where: { id: existingProject.id },
        data: projectData
      })
    : await prisma.project.create({ data: projectData });

  await Promise.all([
    prisma.projectMember.upsert({
      where: {
        userId_projectId: {
          userId: admin.id,
          projectId: project.id
        }
      },
      update: { role: "ADMIN" },
      create: { userId: admin.id, projectId: project.id, role: "ADMIN" }
    }),
    prisma.projectMember.upsert({
      where: {
        userId_projectId: {
          userId: member1.id,
          projectId: project.id
        }
      },
      update: { role: "MEMBER" },
      create: { userId: member1.id, projectId: project.id, role: "MEMBER" }
    }),
    prisma.projectMember.upsert({
      where: {
        userId_projectId: {
          userId: member2.id,
          projectId: project.id
        }
      },
      update: { role: "MEMBER" },
      create: { userId: member2.id, projectId: project.id, role: "MEMBER" }
    })
  ]);

  const sampleTasks = [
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
  ];

  for (const taskData of sampleTasks) {
    const existingTask = await prisma.task.findFirst({
      where: {
        projectId: project.id,
        title: taskData.title
      }
    });

    if (existingTask) {
      await prisma.task.update({
        where: { id: existingTask.id },
        data: taskData
      });
    } else {
      await prisma.task.create({ data: taskData });
    }
  }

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
