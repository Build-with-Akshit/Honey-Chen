import { getPublicStats } from "@/lib/public-stats";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function LoginPage() {
  const initialStats = await getPublicStats();
  return <LoginForm initialStats={initialStats} />;
}
