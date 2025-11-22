import { NextResponse } from "next/server";
import { getChannelStatuses } from "@/lib/channelConfig";

export async function GET() {
  return NextResponse.json({ channels: getChannelStatuses() });
}
