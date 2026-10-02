import { prisma } from "@/lib/prisma";

export interface BeeSpeciesOption {
  value: string;
  label: string;
}

export interface ClusterMetadata {
  clusterId: number;
  clusterName: string;
  district: string;
  state: string;
  agroClimaticZone: string;
  sectors: string[];
  floralSources: string[];
  beeSpecies: BeeSpeciesOption[];
  frameSpecs: string[];
}

const DEFAULT_BEE_SPECIES: BeeSpeciesOption[] = [
  { value: "Apis cerana indica", label: "Apis cerana indica (Indian Native Honey Bee — KVIC Standard)" },
  { value: "Apis mellifera", label: "Apis mellifera (Italian Bee — High Commercial Yield)" },
  { value: "Tetragonula iridipennis", label: "Tetragonula iridipennis (Stingless Bee / Dammer — High Medicinal GI)" },
];

const DEFAULT_FRAME_SPECS = [
  "8-Frame Langstroth Brood Box (KVIC Honey Mission Standard)",
  "10-Frame Commercial Honey Super Box",
  "4-Frame Swarm / Nuc Colony Box",
];

interface RegionalAgroProfile {
  zoneName: string;
  sectors: string[];
  floralSources: string[];
  beeSpecies?: BeeSpeciesOption[];
}

const REGIONAL_PROFILES: Record<string, RegionalAgroProfile> = {
  kashmir: {
    zoneName: "Western Himalayan Temperate Valley (High Altitude)",
    sectors: [
      "North Saffron & Apple Ridge Node",
      "Pine Foothill Sector #A",
      "Acacia Valley Station #1",
      "High-Altitude Terrace Node",
      "Central Apiary Hub - Pulwama",
      "Pampore Saffron Belt Node",
    ],
    floralSources: [
      "Kashmir Acacia / Robina",
      "Wild Himalayan Multiflora",
      "Saffron Meadow Flora",
      "Apple Blossom (Kashmir)",
      "Clover & Alpine Wildflower",
    ],
    beeSpecies: [
      { value: "Apis cerana indica", label: "Apis cerana indica (Kashmir Hill Native — Cold Tolerant)" },
      { value: "Apis mellifera", label: "Apis mellifera (Italian Commercial Yield)" },
      { value: "Tetragonula iridipennis", label: "Tetragonula iridipennis (Stingless Bee / Dammer — Medicinal)" },
    ],
  },
  shimla: {
    zoneName: "High Hill Apple & Conifer Temperate Zone",
    sectors: [
      "Apple Orchard Node #1 (Upper Valley)",
      "Apple Orchard Node #2 (Kotgarh)",
      "Pine Forest Edge Sector",
      "Valley Stream Apiary Station",
      "Kotkhai High Basin Node",
      "Kangra Tea & Flora Ridge",
    ],
    floralSources: [
      "Shimla Apple Blossom",
      "Wild Himalayan Multiflora",
      "Plectranthus (Solap)",
      "Cedar & Pine Honeydew",
      "Kullu Cherry Blossom",
    ],
  },
  kangra: {
    zoneName: "Sub-Himalayan Valley & Sub-Tropical Foothill Zone",
    sectors: [
      "Kangra Valley Tea Border Node",
      "Pine Forest Edge Sector",
      "Valley Stream Apiary Station",
      "Chamba Foothill Node #2",
    ],
    floralSources: [
      "Shimla Apple Blossom",
      "Wild Himalayan Multiflora",
      "Plectranthus (Solap)",
      "Mustard Valley Flora",
    ],
  },
  muzaffarpur: {
    zoneName: "Middle Gangetic Sub-Humid Alluvial Zone",
    sectors: [
      "Shahi Litchi Grove Sector Alpha",
      "China Litchi Orchard Node #3",
      "Burhi Gandak Riverbed Station",
      "Bochahan Apiary Base",
      "Kanti Solar Farm Node",
      "Saraiya Honey Node",
    ],
    floralSources: [
      "Muzaffarpur Litchi",
      "China Litchi Blossom",
      "Mango Blossom (Malbhog)",
      "Mustard Winter Flora",
      "Jamun (Blackberry) Blossom",
    ],
    beeSpecies: [
      { value: "Apis mellifera", label: "Apis mellifera (Litchi High-Flow Commercial Strain)" },
      { value: "Apis cerana indica", label: "Apis cerana indica (Indian Native Standard)" },
      { value: "Tetragonula iridipennis", label: "Tetragonula iridipennis (Stingless Dammer Bee)" },
    ],
  },
  sundarbans: {
    zoneName: "Coastal Saline Mangrove Delta Biosphere",
    sectors: [
      "Mangrove Tidal Fringe Node #1",
      "Sundarbans Core Buffer Station",
      "Matla Estuary Apiary Sector",
      "Hingalganj Coastal Platform",
      "Gosaba Island Organic Node",
      "Kumirmari Forest Edge Node",
    ],
    floralSources: [
      "Sundarbans Mangrove Multiflora (Khalisha / Goran)",
      "Sundari Tree Blossom",
      "Hental & Bani Mangrove Flora",
      "Wild Coastal Multiflora",
    ],
    beeSpecies: [
      { value: "Apis cerana indica", label: "Apis cerana indica (Mangrove Biosphere Adapted)" },
      { value: "Apis dorsata", label: "Apis dorsata (Giant Rock Bee / Wild Delta Native)" },
      { value: "Tetragonula iridipennis", label: "Tetragonula iridipennis (Stingless Dammer Bee)" },
    ],
  },
  ramnagar: {
    zoneName: "Terai-Bhabhar Foothill Forest Transition Zone",
    sectors: [
      "Corbett Buffer Forest Station #1",
      "Kosi Riverbank Apiary Node",
      "Sal Forest Foothill Sector",
      "Mohaan Hilltop Organic Post",
      "Ramnagar Terai Farm Sector",
    ],
    floralSources: [
      "Wild Himalayan Multiflora",
      "Muzaffarpur Litchi",
      "Eucalyptus Flora",
      "Sheesham Blossom",
      "Mustard Flower (Sarson)",
    ],
  },
  sonipat: {
    zoneName: "North-Western Indo-Gangetic Alluvial Plain",
    sectors: [
      "Mustard Field North Sector",
      "Orchard Sector Node #1",
      "Orchard Sector Node #2",
      "Canal Side Apiary Station",
      "Forest Edge Organic Node",
      "Central Apiary Base Station #3",
      "Murthal Agro Station #4",
    ],
    floralSources: [
      "Mustard Flower (Sarson)",
      "Eucalyptus Flora",
      "Beri / Sidr (Ziziphus)",
      "Sunflower Blossom",
      "Wild Himalayan Multiflora",
    ],
  },
};

/**
 * Identify agro-climatic regional profile by matching district, state, or cluster name.
 */
export function matchRegionalAgroProfile(district: string, state: string, clusterName: string): RegionalAgroProfile {
  const haystack = `${district} ${state} ${clusterName}`.toLowerCase();

  for (const [key, profile] of Object.entries(REGIONAL_PROFILES)) {
    if (haystack.includes(key)) {
      return profile;
    }
  }

  // Fallback profile for general Indian apiary clusters
  return {
    zoneName: "National Central Apiary Basin (KVIC Mission Standard)",
    sectors: [
      "Orchard Sector Node #1",
      "Orchard Sector Node #2",
      "Mustard Field North Sector",
      "Canal Side Apiary Station",
      "Forest Edge Organic Node",
      "Central Apiary Base Station #3",
    ],
    floralSources: [
      "Mustard Flower (Sarson)",
      "Eucalyptus Flora",
      "Wild Himalayan Multiflora",
      "Kashmir Acacia / Robina",
      "Shimla Apple Blossom",
      "Muzaffarpur Litchi",
    ],
  };
}

/**
 * Dynamically resolves cluster metadata by querying real PostgreSQL/Supabase database records
 * and merging live active hive locations with certified KVIC agro-climatic profiles.
 */
export async function getDynamicClusterMetadata(clusterId?: number): Promise<ClusterMetadata> {
  let targetCluster = null;

  if (clusterId && !isNaN(clusterId)) {
    targetCluster = await prisma.cluster.findUnique({
      where: { id: clusterId },
      include: {
        hives: {
          where: { status: { not: "DELETED" } },
          select: { location: true, flowerSource: true, beeColonyType: true },
        },
      },
    });
  }

  if (!targetCluster) {
    targetCluster = await prisma.cluster.findFirst({
      include: {
        hives: {
          where: { status: { not: "DELETED" } },
          select: { location: true, flowerSource: true, beeColonyType: true },
        },
      },
      orderBy: { id: "asc" },
    });
  }

  if (!targetCluster) {
    // Graceful fallback if no clusters yet in DB
    return {
      clusterId: 1,
      clusterName: "Central Apiary Cluster",
      district: "National",
      state: "India",
      agroClimaticZone: "KVIC Certified Honey Mission Basin",
      sectors: REGIONAL_PROFILES.sonipat.sectors,
      floralSources: REGIONAL_PROFILES.sonipat.floralSources,
      beeSpecies: DEFAULT_BEE_SPECIES,
      frameSpecs: DEFAULT_FRAME_SPECS,
    };
  }

  const regional = matchRegionalAgroProfile(
    targetCluster.district || "",
    targetCluster.state || "",
    targetCluster.name || ""
  );

  // 1. Extract live sectors registered in the cloud database for this cluster
  const liveSectors: string[] = [];
  const liveFlowers: string[] = [];

  for (const hive of targetCluster.hives) {
    if (hive.location) {
      // Typical format: "Cluster Name • Sector Name"
      const parts = hive.location.split(" • ");
      const sector = (parts.length > 1 ? parts[1] : parts[0]).trim();
      if (sector && !liveSectors.includes(sector)) {
        liveSectors.push(sector);
      }
    }
    if (hive.flowerSource && !liveFlowers.includes(hive.flowerSource.trim())) {
      liveFlowers.push(hive.flowerSource.trim());
    }
  }

  // 2. Merge database-discovered sectors with certified regional sectors (preserving order & uniqueness)
  const mergedSectors = Array.from(new Set([...liveSectors, ...regional.sectors]));
  const mergedFlowers = Array.from(new Set([...liveFlowers, ...regional.floralSources]));

  return {
    clusterId: targetCluster.id,
    clusterName: targetCluster.name,
    district: targetCluster.district,
    state: targetCluster.state,
    agroClimaticZone: regional.zoneName,
    sectors: mergedSectors,
    floralSources: mergedFlowers,
    beeSpecies: regional.beeSpecies || DEFAULT_BEE_SPECIES,
    frameSpecs: DEFAULT_FRAME_SPECS,
  };
}
