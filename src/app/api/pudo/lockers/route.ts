import { NextResponse } from "next/server";
import { fetchLockers } from "@/lib/pudo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") ?? undefined;
  try {
    const lockers = await fetchLockers({ city: city ?? undefined });
    return NextResponse.json({ lockers });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not load lockers" }, { status: 502 });
  }
}
