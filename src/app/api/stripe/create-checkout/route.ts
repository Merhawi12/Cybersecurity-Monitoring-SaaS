import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe, PLANS } from "@/lib/stripe";
import { z } from "zod";

const schema = z.object({
  plan: z.union([z.literal("PRO"), z.literal("ENTERPRISE")]),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { plan } = schema.parse(body);

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, role: "ADMIN" },
    include: { organization: true, user: true },
  });
  if (!member) return NextResponse.json({ error: "Only admins can manage billing" }, { status: 403 });

  const org = member.organization;
  const priceId = PLANS[plan].priceId;
  if (!priceId) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

  // Get or create Stripe customer
  let customerId = org.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: member.user.email!,
      name: org.name,
      metadata: { organizationId: org.id },
    });
    customerId = customer.id;
    await prisma.organization.update({
      where: { id: org.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard/settings?billing=success`,
    cancel_url: `${appUrl}/dashboard/billing`,
    metadata: { organizationId: org.id, plan },
    subscription_data: { metadata: { organizationId: org.id, plan } },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
