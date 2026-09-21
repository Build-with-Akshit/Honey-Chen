import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dev Super Admin Control Center — HoneyChain",
  description: "Internal development control plane and universal entity inspector for HoneyChain.",
  robots: { index: false, follow: false },
};

export default function DevLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 antialiased selection:bg-amber-500 selection:text-black">
      {children}
    </div>
  );
}
