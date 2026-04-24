"use client";

import countryMeta from "../globe/countryMeta";

export default function CountryLeaderboard({ data }) {
  const countries = Object.entries(data.country_stats || {})
    .filter(([code]) => code !== "Unknown")
    .map(([code, stats]) => {
      const total =
        stats.wins + stats.losses + stats.draws;

      const winrate = Math.round(
        (stats.wins / total) * 100
      );

      const score =
        winrate * Math.log(total + 1);

      return {
        code,
        total,
        winrate,
        score,
        name: countryMeta[code]?.name || code,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-xl font-bold mb-4">
        Best Matchups
      </h3>

      <div className="space-y-4">
        {countries.map((c, i) => (
          <div
            key={c.code}
            className="flex justify-between border-b border-white/5 pb-3"
          >
            <div>
              <p className="font-medium">
                #{i + 1} {c.name}
              </p>

              <p className="text-sm text-zinc-400">
                {c.total} games
              </p>
            </div>

            <p className="font-bold text-green-400">
              {c.winrate}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}