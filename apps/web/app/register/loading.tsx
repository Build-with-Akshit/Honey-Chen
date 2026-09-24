export default function RegisterLoading() {
  return (
    <div className="min-h-screen bg-[#FAF5EB] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-amber-900/10 p-8 shadow-sm space-y-6 animate-pulse">
        <div className="space-y-2 text-center">
          <div className="h-7 w-44 rounded-lg bg-amber-200/60 mx-auto" />
          <div className="h-4 w-60 rounded bg-amber-900/10 mx-auto" />
        </div>
        <div className="space-y-4">
          <div className="h-12 w-full rounded-xl bg-amber-50/70" />
          <div className="h-12 w-full rounded-xl bg-amber-50/70" />
          <div className="h-12 w-full rounded-xl bg-amber-50/70" />
          <div className="h-11 w-full rounded-xl bg-amber-500/30" />
        </div>
      </div>
    </div>
  );
}
