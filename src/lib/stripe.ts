import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const PLANS = {
  FREE: {
    name: "Free",
    price: 0,
    priceId: null,
    limits: { assetsMax: 10, eventsPerMonth: 1_000, teamMembers: 2 },
    features: ["10 assets", "1,000 events/month", "2 team members", "7-day retention"],
  },
  PRO: {
    name: "Pro",
    price: 49,
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    limits: { assetsMax: 100, eventsPerMonth: 100_000, teamMembers: 10 },
    features: ["100 assets", "100,000 events/month", "10 team members", "90-day retention", "Email alerts", "Slack integration"],
  },
  ENTERPRISE: {
    name: "Enterprise",
    price: 199,
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID,
    limits: { assetsMax: Infinity, eventsPerMonth: Infinity, teamMembers: Infinity },
    features: ["Unlimited assets", "Unlimited events", "Unlimited members", "1-year retention", "SLA + priority support", "Compliance reports (SOC 2, ISO 27001)"],
  },
} as const;
