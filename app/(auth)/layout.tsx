export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[540px] rounded-xl border border-line bg-card px-4 py-10 shadow-fx sm:px-8 sm:py-12 lg:px-12">
        {children}
      </div>
    </main>
  )
}
