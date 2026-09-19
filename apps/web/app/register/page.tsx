import { getPublicStats } from "@/lib/public-stats";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function RegisterPage() {
  const initialStats = await getPublicStats();
  return <RegisterForm initialStats={initialStats} />;
}
