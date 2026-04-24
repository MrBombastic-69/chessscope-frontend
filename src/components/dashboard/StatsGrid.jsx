import StatCard from "./StatCard";

export default function StatsGrid({ data }) {

  function formatTimeControl(tc) {
    if (!tc) return "Unknown";

    if (tc.includes("+")) {
      const [base, inc] = tc.split("+");

      return `${Math.floor(Number(base) / 60)}+${inc}`;
    }

    return `${Math.floor(Number(tc) / 60)}`;
  }
  
  const stats = [
    ["Games Analyzed", data.games_analyzed],
    ["Winrate", `${data.winrate}%`],
    ["Wins", data.wins],
    ["Losses", data.losses],
    ["Draws", data.draws],
    ["Playtime", `${data.estimated_playtime_hours.toFixed(1)} hrs`],
    [
  "Favorite Format",formatTimeControl(data.favorite_time_control),],
    ["White Games", data.white_games],
    ["Black Games", data.black_games],
    ["Best Country", data.best_country],
    ["Worst Country", data.worst_country],
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {stats.map(([label, value]) => (
        <StatCard key={label} label={label} value={value} />
      ))}
    </section>
  );
}