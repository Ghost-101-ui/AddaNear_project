import AuthPanel from "@/components/AuthPanel";
import Navbar from "@/components/Navbar";

export default function LoginPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto grid min-h-[calc(100vh-73px)] max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
        <div>
          <div className="mb-6 h-26 w-26 overflow-hidden rounded-[1.25rem] bg-black p-1.5 shadow-glow flex items-center justify-center">
            <img src="/logo.png" alt="AddaNear Logo" className="h-full w-full object-contain" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-honey">AddaNear Auth</p>
          <h1 className="mt-4 text-5xl font-black leading-tight text-cream">Save places, review finds, unlock city badges.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/60">
            Supabase handles email and Google login while AddaNear keeps your profile, favorites, badges, and Taste Hunt progress in sync.
          </p>
        </div>
        <AuthPanel />
      </section>
    </main>
  );
}
