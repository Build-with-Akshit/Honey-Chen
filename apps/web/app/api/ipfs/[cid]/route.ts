import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ cid: string }> }
) {
  try {
    const { cid } = await params;
    const cleanCid = decodeURIComponent(cid || "").trim();

    if (!cleanCid) {
      return NextResponse.json({ error: "Missing CID" }, { status: 400 });
    }

    let dedicatedGateway = process.env.NEXT_PUBLIC_PINATA_GATEWAY?.trim().replace(/\/$/, "");
    if (dedicatedGateway && !dedicatedGateway.startsWith("http://") && !dedicatedGateway.startsWith("https://")) {
      dedicatedGateway = `https://${dedicatedGateway}`;
    }

    // 1. If dedicated gateway is configured, redirect directly to it
    if (dedicatedGateway) {
      return NextResponse.redirect(`${dedicatedGateway}/ipfs/${cleanCid}`, 302);
    }

    // 2. Otherwise try multiple IPFS gateways
    const candidateGateways = [
      `https://ipfs.io/ipfs/${cleanCid}`,
      `https://dweb.link/ipfs/${cleanCid}`,
      `https://cloudflare-ipfs.com/ipfs/${cleanCid}`,
      `https://w3s.link/ipfs/${cleanCid}`,
      `https://gateway.pinata.cloud/ipfs/${cleanCid}`,
    ];

    for (const gwUrl of candidateGateways) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const upstreamRes = await fetch(gwUrl, {
          signal: controller.signal,
          headers: {
            "User-Agent": "HoneyChain/1.0 (Decentralized Authenticity Network)",
          },
        });
        clearTimeout(timeoutId);

        if (upstreamRes.ok && upstreamRes.body) {
          const contentType = upstreamRes.headers.get("content-type") || "application/pdf";
          return new NextResponse(upstreamRes.body as any, {
            status: 200,
            headers: {
              "Content-Type": contentType,
              "Cache-Control": "public, max-age=86400, immutable",
            },
          });
        }
      } catch (e) {
        // Continue to next candidate
      }
    }

    return NextResponse.json(
      {
        error: "Pinata file is pinned but dedicated gateway URL is required.",
        hint: "Add NEXT_PUBLIC_PINATA_GATEWAY=https://<your-subdomain>.mypinata.cloud in apps/web/.env",
        cid: cleanCid,
      },
      { status: 502 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to resolve IPFS CID" }, { status: 500 });
  }
}
