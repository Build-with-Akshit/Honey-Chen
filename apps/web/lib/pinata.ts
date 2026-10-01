/**
 * Pinata IPFS Gateway Helper
 * Handles resolving CIDs to dedicated Pinata Gateways or local streaming proxies.
 */

export function getPinataGatewayUrl(cidOrUrl: string | null | undefined): string | null {
  if (!cidOrUrl) return null;

  let rawGateway = process.env.NEXT_PUBLIC_PINATA_GATEWAY?.trim().replace(/\/$/, "");
  if (rawGateway && !rawGateway.startsWith("http://") && !rawGateway.startsWith("https://")) {
    rawGateway = `https://${rawGateway}`;
  }

  // If it's already a full HTTP(S) URL
  if (cidOrUrl.startsWith("http://") || cidOrUrl.startsWith("https://")) {
    // If it points to the deprecated/throttled public gateway, swap with user's dedicated gateway
    if (cidOrUrl.includes("gateway.pinata.cloud/ipfs/")) {
      const cid = cidOrUrl.split("gateway.pinata.cloud/ipfs/")[1];
      if (rawGateway) {
        return `${rawGateway}/ipfs/${cid}`;
      }
      return `/api/ipfs/${cid}`;
    }
    return cidOrUrl;
  }

  // If it's a CID (Qm... or bafy...)
  const cleanCid = cidOrUrl.trim();
  if (rawGateway) {
    return `${rawGateway}/ipfs/${cleanCid}`;
  }

  // Fallback to in-app streaming proxy
  return `/api/ipfs/${cleanCid}`;
}
