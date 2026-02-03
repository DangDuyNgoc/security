import { Sidebar } from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-soc-bg text-white font-sans selection:bg-soc-blue selection:text-black">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen relative">
        {/* Background Effects */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-soc-blue/5 to-transparent pointer-events-none" />
        </div>

        <div className="relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}

