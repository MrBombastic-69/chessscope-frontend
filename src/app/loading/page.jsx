import AnalysisLoading from "@/components/loading/AnalysisLoading";

export default async function LoadingPage({ searchParams }) {
  const { user } = await searchParams;

  return <AnalysisLoading username={user || ""} />;
}
