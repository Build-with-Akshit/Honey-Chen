import { describe, it, expect } from "vitest";
import {
  BATCH_STATUS_MAP,
  SUPPLY_CHAIN_STAGE_MAP,
  NETWORK_CONFIG,
  CONTRACT_ADDRESS,
} from "@/lib/contracts";

describe("contracts.ts", () => {
  describe("BATCH_STATUS_MAP", () => {
    it("maps all 9 batch statuses (0-8)", () => {
      expect(Object.keys(BATCH_STATUS_MAP)).toHaveLength(9);
      expect(BATCH_STATUS_MAP[0]).toBe("Created");
      expect(BATCH_STATUS_MAP[1]).toBe("Collected");
      expect(BATCH_STATUS_MAP[2]).toBe("Processing");
      expect(BATCH_STATUS_MAP[3]).toBe("Quality Tested");
      expect(BATCH_STATUS_MAP[4]).toBe("Quality Failed");
      expect(BATCH_STATUS_MAP[5]).toBe("Packaged");
      expect(BATCH_STATUS_MAP[6]).toBe("Distributed");
      expect(BATCH_STATUS_MAP[7]).toBe("Retail");
      expect(BATCH_STATUS_MAP[8]).toBe("Completed");
    });

    it("returns undefined for unknown status codes", () => {
      expect(BATCH_STATUS_MAP[99]).toBeUndefined();
      expect(BATCH_STATUS_MAP[-1]).toBeUndefined();
    });
  });

  describe("SUPPLY_CHAIN_STAGE_MAP", () => {
    it("maps all 7 supply chain stages (0-6)", () => {
      expect(Object.keys(SUPPLY_CHAIN_STAGE_MAP)).toHaveLength(7);
      expect(SUPPLY_CHAIN_STAGE_MAP[0]).toBe("Harvest");
      expect(SUPPLY_CHAIN_STAGE_MAP[1]).toBe("Collection");
      expect(SUPPLY_CHAIN_STAGE_MAP[2]).toBe("Processing");
      expect(SUPPLY_CHAIN_STAGE_MAP[3]).toBe("Lab Testing");
      expect(SUPPLY_CHAIN_STAGE_MAP[4]).toBe("Packaging");
      expect(SUPPLY_CHAIN_STAGE_MAP[5]).toBe("Distribution");
      expect(SUPPLY_CHAIN_STAGE_MAP[6]).toBe("Retail");
    });
  });

  describe("NETWORK_CONFIG", () => {
    it("has valid chainId", () => {
      expect(NETWORK_CONFIG.chainId).toBeGreaterThan(0);
      expect(typeof NETWORK_CONFIG.chainId).toBe("number");
    });

    it("has rpcUrl", () => {
      expect(NETWORK_CONFIG.rpcUrl).toBeTruthy();
      expect(NETWORK_CONFIG.rpcUrl).toMatch(/^https?:\/\//);
    });

    it("has matching chainIdHex", () => {
      const expected = `0x${NETWORK_CONFIG.chainId.toString(16)}`;
      expect(NETWORK_CONFIG.chainIdHex).toBe(expected);
    });
  });

  describe("CONTRACT_ADDRESS", () => {
    it("is a valid hex address or zero address", () => {
      expect(CONTRACT_ADDRESS).toMatch(/^0x[0-9a-fA-F]{40}$/);
    });
  });

  describe("Role Mapping & Blockchain Participant Sync", () => {
    it("maps stakeholder roles correctly to smart contract roles", async () => {
      const { mapUserRoleToContractRole, ROLE_HASH_MAP } = await import("@/lib/blockchain");
      expect(mapUserRoleToContractRole("BEEKEEPER")).toBe("BEEKEEPER_ROLE");
      expect(mapUserRoleToContractRole("PROCESSOR")).toBe("PROCESSOR_ROLE");
      expect(mapUserRoleToContractRole("LAB")).toBe("LAB_ROLE");
      expect(mapUserRoleToContractRole("DISTRIBUTOR")).toBe("DISTRIBUTOR_ROLE");
      expect(mapUserRoleToContractRole("WHOLESALER")).toBe("DISTRIBUTOR_ROLE");
      expect(mapUserRoleToContractRole("RETAILER")).toBe("RETAILER_ROLE");
      expect(mapUserRoleToContractRole("CONSUMER")).toBeNull();
      expect(mapUserRoleToContractRole("ADMIN")).toBeNull();

      expect(ROLE_HASH_MAP.BEEKEEPER_ROLE).toBeTruthy();
      expect(ROLE_HASH_MAP.PROCESSOR_ROLE).toBeTruthy();
      expect(ROLE_HASH_MAP.LAB_ROLE).toBeTruthy();
    });

    it("skips participant sync if wallet address is missing", async () => {
      const { syncParticipantRoleOnChain } = await import("@/lib/blockchain");
      const result = await syncParticipantRoleOnChain({
        walletAddress: null,
        role: "BEEKEEPER",
        name: "Test User",
      });
      expect(result.synced).toBe(false);
      expect(result.skipped).toBe(true);
      expect(result.reason).toContain("No wallet address");
    });

    it("skips participant sync if role does not require smart contract", async () => {
      const { syncParticipantRoleOnChain } = await import("@/lib/blockchain");
      const result = await syncParticipantRoleOnChain({
        walletAddress: "0x671eC471dd700609Cd344AA2d857Cb4eA427D800",
        role: "CONSUMER",
        name: "Test User",
      });
      expect(result.synced).toBe(false);
      expect(result.skipped).toBe(true);
    });
  });
});
