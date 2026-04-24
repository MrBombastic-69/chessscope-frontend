import DashboardHeader from "@/components/dashboard/DashboardHeader";
import StatsGrid from "@/components/dashboard/StatsGrid";
import ChartsSection from "@/components/dashboard/charts/ChartsSection";
import GlobeSection from "@/components/dashboard/globe/GlobeSection";
import { getApiUrl } from "@/lib/chessscopeApi";

async function getPlayerData(username) {
  try {
    const res = await fetch(
      getApiUrl(
        `/full/${encodeURIComponent(username)}`
      ),
      {
        cache: "no-store",
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch player data");
    }

    return await res.json();
  } catch (error) {
    return null;
  }
}

export default async function DashboardPage({ params }) {
  const { username } = await params;

  const data = await getPlayerData(username);

  if (!data) {
    return (
      <main className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center px-6">
        <div className="rounded-3xl border border-red-500/20 bg-white/5 p-8 text-center">
          <h1 className="text-3xl font-bold">Player Not Found</h1>
          <p className="text-zinc-400 mt-3">
            Could not analyze {username}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white px-6 py-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,#1e293b,transparent_40%),radial-gradient(circle_at_bottom_left,#312e81,transparent_35%)]" />

      <div className="max-w-7xl mx-auto space-y-8">
        <DashboardHeader username={username} />

        <StatsGrid data={data} />

        <ChartsSection data={data} />

        <GlobeSection data={data} />
      </div>
    </main>
  );
}
