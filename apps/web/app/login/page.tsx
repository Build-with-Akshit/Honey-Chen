import { prisma } from "@/lib/prisma";
import LoginForm, { DbUserAccount } from "./LoginForm";
import { getPublicStats } from "@/lib/public-stats";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const [initialStats, rawUsers] = await Promise.all([
    getPublicStats().catch(() => null),
    prisma.user.findMany({
      where: {
        role: {
          in: [
            "BEEKEEPER",
            "PROCESSOR",
            "LAB",
            "DISTRIBUTOR",
            "WHOLESALER",
            "RETAILER",
            "ADMIN",
          ],
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        walletAddress: true,
      },
      orderBy: { id: "asc" },
    }).catch(() => []),
  ]);

  return <LoginForm initialStats={initialStats || undefined} initialAccounts={rawUsers as DbUserAccount[]} />;
}
