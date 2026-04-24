import ResultsDonut from "./ResultsDonut";
import ColorBiasChart from "./ColorBiasChart";
import CountryLeaderboard from "./CountryLeaderboard";

export default function ChartsSection({ data }) {
  return (
    <section className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
      <ResultsDonut data={data} />
      <ColorBiasChart data={data} />
      <CountryLeaderboard data={data} />
    </section>
  );
}