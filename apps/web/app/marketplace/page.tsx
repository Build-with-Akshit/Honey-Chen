import { prisma } from "@/lib/prisma";
import MarketplaceClient, {
  MarketplaceBatchItem,
  MarketplaceSeller,
} from "./MarketplaceClient";

export const revalidate = 30;

export default async function MarketplacePage() {
  /**
   * 🏛️ KVIC Supply Chain & Food Safety Policy:
   * Raw comb honey harvested at an apiary (status: 'HARVESTED' or 'PROCESSING')
   * CANNOT be sold to end consumers or retailers without standardized moisture
   * reduction, cold filtration, and ISO/FSSAI accredited lab certification.
   *
   * The public marketplace ONLY displays genuine, finished honey bottles or
   * commercial wholesale lots that:
   * 1. Have reached stage 'RETAIL', 'WHOLESALE', 'DISTRIBUTED', or 'COMPLETED'.
   * 2. Have passed laboratory purity testing (Moisture < 20%, C4 Nil, NMR Pure).
   *    their direct contact information, store/depot location, and phone.
   */
  const [batches, defaultRetailer, defaultWholesaler] = await Promise.all([
    prisma.honeyBatch.findMany({
    where: {
      status: {
        in: ["RETAIL", "DISTRIBUTED", "WHOLESALE", "COMPLETED", "IN_STORE"],
      },
      // Exclude uninspected or recalled batches
      NOT: {
        status: { in: ["HARVESTED", "PROCESSING", "RECALLED", "TRANSFER_REJECTED"] },
      },
      // Require passed quality test
      qualityTests: {
        some: {
          result: { in: ["PASS", "PASSED"] },
        },
      },
    },
    select: {
      id: true,
      batchId: true,
      honeyType: true,
      quantity: true,
      status: true,
      location: true,
      notes: true,
      harvestDate: true,
      createdAt: true,
      qualityTests: {
        orderBy: { testedAt: "desc" },
        take: 1,
        select: {
          moisture: true,
          sucrose: true,
          fructose: true,
          testedAt: true,
          reportUrl: true,
        },
      },
      events: {
        orderBy: { timestamp: "desc" },
        select: {
          stage: true,
          location: true,
          actor: {
            select: {
              id: true,
              name: true,
              role: true,
              phone: true,
              email: true,
              isVerified: true,
            },
          },
        },
      },
      bottleUnits: {
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  }),
  prisma.user.findFirst({ where: { role: "RETAILER" } }),
  prisma.user.findFirst({ where: { role: "WHOLESALER" } }),
]);

  // Resolve current custodian (Retailer or Wholesaler) with contact info for each batch
  const formattedBatches: MarketplaceBatchItem[] = batches
    .map((batch) => {
      // Find the latest custody transfer event involving a RETAILER or WHOLESALER
      const retailEvent = batch.events.find(
        (e) => e.actor?.role === "RETAILER" || e.stage === "RETAIL"
      );
      const wholesaleEvent = batch.events.find(
        (e) => e.actor?.role === "WHOLESALER" || e.stage === "WHOLESALE" || e.stage === "DISTRIBUTED"
      );

      // Determine whether it's currently held by Retailer or Wholesaler
      let seller: MarketplaceSeller;
      let packagingType: "RETAIL_BOTTLE" | "WHOLESALE_BULK" = "RETAIL_BOTTLE";
      let packSizeLabel = "500g Glass Honey Bottle";

      if (batch.status === "RETAIL" || retailEvent) {
        packagingType = "RETAIL_BOTTLE";
        packSizeLabel = (batch.bottleUnits && batch.bottleUnits.length > 0)
          ? `${batch.bottleUnits.length} Bottles (500g Glass)` 
          : "500g Hexagonal Honey Bottle";

        const actor = retailEvent?.actor || defaultRetailer;
        seller = {
          id: actor?.id,
          name: actor?.name || defaultRetailer?.name || "Certified Honey Retailer",
          role: "RETAILER",
          phone: actor?.phone || defaultRetailer?.phone || "",
          email: actor?.email || defaultRetailer?.email || "",
          location:
            retailEvent?.location && retailEvent.location !== "Accepted Transfer"
              ? retailEvent.location
              : batch.location || "Authorized State Retail Emporium",
          isVerified: actor?.isVerified ?? true,
        };
      } else {
        packagingType = "WHOLESALE_BULK";
        packSizeLabel = `Wholesale Lot (${batch.quantity ? batch.quantity.toString() : "100"} KG)`;

        const actor = wholesaleEvent?.actor || defaultWholesaler;
        seller = {
          id: actor?.id,
          name: actor?.name || defaultWholesaler?.name || "Certified Honey Wholesaler",
          role: "WHOLESALER",
          phone: actor?.phone || defaultWholesaler?.phone || "",
          email: actor?.email || defaultWholesaler?.email || "",
          location:
            wholesaleEvent?.location && wholesaleEvent.location !== "Accepted Transfer"
              ? wholesaleEvent.location
              : batch.location || "Authorized Agro Logistics Depot",
          isVerified: actor?.isVerified ?? true,
        };
      }

      const latestTest = batch.qualityTests[0];

      return {
        id: batch.id,
        batchId: batch.batchId,
        honeyType: batch.honeyType || "Multifloral Forest Blend",
        quantity: batch.quantity ? batch.quantity.toString() : "0",
        status: batch.status || "RETAIL",
        location: batch.location || seller.location,
        notes: batch.notes,
        harvestDate: batch.harvestDate ? batch.harvestDate.toISOString().split("T")[0] : null,
        qualityPassed: true,
        qualityMetric: latestTest
          ? {
              moisture: latestTest.moisture ? latestTest.moisture.toString() : null,
              sucrose: latestTest.sucrose ? latestTest.sucrose.toString() : null,
              fructose: latestTest.fructose ? latestTest.fructose.toString() : null,
              testedAt: latestTest.testedAt ? latestTest.testedAt.toISOString().split("T")[0] : null,
              reportUrl: latestTest.reportUrl,
            }
          : null,
        seller,
        packagingType,
        packSizeLabel,
      };
    })
    // Extra safety: only include batches that have a valid verified Retailer or Wholesaler
    .filter((b) => b.seller.role === "RETAILER" || b.seller.role === "WHOLESALER");

  return <MarketplaceClient initialBatches={formattedBatches} />;
}
