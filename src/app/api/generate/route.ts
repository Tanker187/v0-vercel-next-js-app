/**
 * @fileoverview Server-Side Replicate Image Generation Route
 * @author Shannon Joy Fletcher
 *
 * I implemented this route handler to invoke Replicate predictions securely on the server
 * using REPLICATE_API_TOKEN and poll prediction status cleanly.
 */
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const token = String(process.env.REPLICATE_API_TOKEN || "").trim();
  if (!token) {
    return NextResponse.json(
      { error: "REPLICATE_API_TOKEN is not configured in Vercel Environment Variables." },
      { status: 503 }
    );
  }

  let body: { prompt?: string; aspectRatio?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const prompt = String(body.prompt || "").trim();
  const aspectRatio = ["1:1", "16:9", "9:16"].includes(String(body.aspectRatio || ""))
    ? String(body.aspectRatio)
    : "1:1";

  if (!prompt) {
    return NextResponse.json({ error: "A generation prompt is required." }, { status: 400 });
  }

  const res = await fetch(
    "https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "wait=15"
      },
      body: JSON.stringify({
        input: {
          prompt,
          aspect_ratio: aspectRatio,
          num_outputs: 1
        }
      })
    }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.detail || `Replicate API returned HTTP ${res.status}` },
      { status: res.status }
    );
  }

  return NextResponse.json({
    id: data.id,
    status: data.status,
    output: data.output || null
  });
}

export async function GET(req: NextRequest) {
  const token = String(process.env.REPLICATE_API_TOKEN || "").trim();
  const id = req.nextUrl.searchParams.get("id")?.trim() || "";

  if (!token) {
    return NextResponse.json({ error: "REPLICATE_API_TOKEN is missing." }, { status: 503 });
  }
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return NextResponse.json({ error: "Valid prediction id is required." }, { status: 400 });
  }

  const res = await fetch(`https://api.replicate.com/v1/predictions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.detail || `Replicate status check failed (${res.status})` },
      { status: res.status }
    );
  }

  return NextResponse.json({
    id: data.id,
    status: data.status,
    output: data.output || null,
    error: data.error || null
  });
}
