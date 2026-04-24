import { getApiUrl } from "@/lib/chessscopeApi";

export async function GET(req, { params }) {
  const { username } = await params;

  const res = await fetch(
    getApiUrl(
      `/analyze/${encodeURIComponent(username)}`
    ),
    { cache: "no-store" }
  );

  const data = await res.json();

  return Response.json(data, { status: res.status });
}
