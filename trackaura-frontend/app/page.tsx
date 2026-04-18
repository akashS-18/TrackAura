import Link from "next/link";
import { AnimatedLogo } from "../components/common/AnimatedLogo";
import { Button } from "../components/common/Button";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)]">
      <nav className="w-full px-6 py-4 flex items-center justify-between z-10 backdrop-blur-md bg-[var(--background)]/80 border-b border-[var(--border)]">
        <AnimatedLogo size={44} showText={true} textClassName="text-2xl" />
        <div className="flex gap-4 items-center">
          <Link href="/login">
            <Button variant="ghost" className="font-semibold text-gray-300 hover:text-white">Login</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-[var(--accent)] text-white hover:shadow-ai-glow transition-shadow">Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center -mt-16 text-center px-4">
        <div className="animate-fade-in space-y-8 max-w-3xl flex flex-col items-center">
          <div className="inline-block rounded-full bg-[var(--elevated)] px-4 py-1.5 text-sm font-medium text-[var(--accent)] shadow-ai-glow mb-4 animate-slide-up">
            ✨ Elevate your daily routine
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-brand tracking-tight leading-tight pb-2">
            Build consistency.<br />Track your aura.
          </h1>
          
          <p className="text-lg md:text-xl text-[var(--muted)] max-w-2xl mx-auto leading-relaxed">
            A premium habit tracking dashboard that helps you build discipline, visualize progress, maintain streaks, and earn XP.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-8">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto text-lg bg-[var(--accent)] text-white hover:shadow-ai-glow hover:-translate-y-1 transition-all">
                Start Tracking for Free
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg border-[var(--border)] bg-[var(--card)] hover:bg-[var(--elevated)] hover:-translate-y-1 transition-transform">
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-10 w-72 h-72 bg-[var(--accent)] opacity-10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-green-500 opacity-10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      </main>
    </div>
  );
}
