import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  visual: ReactNode;
}

const AuthLayout = ({ children, visual }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#080504] relative overflow-hidden font-body">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Left Visual Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 lg:p-20 border-r border-white/5">
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--accent)) 1px, transparent 0)', backgroundSize: '48px 48px' }} />
        <div className="relative z-10 w-full max-w-xl animate-in fade-in zoom-in-95 duration-1000">
          {visual}
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-20 relative z-10">
        <div className="w-full max-w-xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-[#110c0a]/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 sm:p-10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
            {children}
          </div>

          <div className="flex justify-center gap-6 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="h-6 w-24 bg-gradient-to-r from-transparent via-foreground/20 to-transparent rounded shadow-inner" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
