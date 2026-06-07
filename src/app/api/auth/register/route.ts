import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWelcomeEmail } from "@/lib/email";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { generateSlug } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  orgName: z.string().min(2),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, orgName } = schema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const slug = generateSlug(orgName);

    const { user } = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: { name, email, passwordHash },
      });

      let orgSlug = slug;
      let counter = 1;
      while (await tx.organization.findUnique({ where: { slug: orgSlug } })) {
        orgSlug = `${slug}-${counter++}`;
      }

      const org = await tx.organization.create({
        data: { name: orgName, slug: orgSlug },
      });

      await tx.member.create({
        data: { userId: newUser.id, organizationId: org.id, role: "ADMIN" },
      });

      return { user: newUser, org };
    });

    // Non-blocking welcome email
    sendWelcomeEmail({ to: email, name, orgName }).catch(console.error);

    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? "Validation error" }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
