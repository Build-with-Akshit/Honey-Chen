/**
 * Honey Chain — Merkle Tree Utilities for Unit Serialization
 *
 * Implements OpenZeppelin-compatible Merkle Tree generation & verification.
 * Used to branch 1 bulk harvest master batch (Parent) into N serialized retail
 * jars (Children) and anchor all units onto blockchain with a single transaction.
 */

import { keccak256, concat, solidityPackedKeccak256 } from "ethers";

/**
 * OpenZeppelin-compatible pair hashing.
 * Sorts two 32-byte hashes numerically/lexicographically before hashing:
 *   a < b ? keccak256(concat([a, b])) : keccak256(concat([b, a]))
 */
export function hashPair(a: string, b: string): string {
  const bigA = BigInt(a);
  const bigB = BigInt(b);
  return bigA < bigB
    ? keccak256(concat([a, b]))
    : keccak256(concat([b, a]));
}

/**
 * Computes the cryptographic leaf hash for a single serialized jar unit.
 * Matches HoneyChain.sol `computeJarLeaf`:
 *   keccak256(abi.encodePacked(parentMetadataHash, jarSerial, unitWeightGrams))
 */
export function computeJarLeaf(
  parentMetadataHash: string,
  jarSerial: string,
  unitWeightGrams: number
): string {
  return solidityPackedKeccak256(
    ["bytes32", "string", "uint256"],
    [parentMetadataHash, jarSerial, unitWeightGrams]
  );
}

export interface JarUnitItem {
  serial: string;
  weightGrams: number;
}

export interface MerkleTreeResult {
  root: string;
  leaves: string[];
  proofs: Record<string, string[]>;
}

/**
 * Constructs a full Merkle Tree from an array of jar items and generates
 * the Merkle Root along with individual audit proofs for every jar.
 */
export function buildJarMerkleTree(
  parentMetadataHash: string,
  jars: JarUnitItem[]
): MerkleTreeResult {
  if (jars.length === 0) {
    return {
      root: "0x" + "0".repeat(64),
      leaves: [],
      proofs: {},
    };
  }

  const leaves = jars.map((jar) =>
    computeJarLeaf(parentMetadataHash, jar.serial, jar.weightGrams)
  );

  const levels: string[][] = [leaves];
  let current = leaves;

  while (current.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < current.length; i += 2) {
      if (i + 1 < current.length) {
        next.push(hashPair(current[i], current[i + 1]));
      } else {
        // OpenZeppelin promotes the unpaired odd leaf to the next level
        next.push(current[i]);
      }
    }
    levels.push(next);
    current = next;
  }

  const root = current[0];
  const proofs: Record<string, string[]> = {};

  for (let idx = 0; idx < jars.length; idx++) {
    const proof: string[] = [];
    let currentIdx = idx;

    for (let l = 0; l < levels.length - 1; l++) {
      const level = levels[l];
      const isRight = currentIdx % 2 === 1;
      const siblingIdx = isRight ? currentIdx - 1 : currentIdx + 1;

      if (siblingIdx < level.length) {
        proof.push(level[siblingIdx]);
      }
      currentIdx = Math.floor(currentIdx / 2);
    }

    proofs[jars[idx].serial] = proof;
  }

  return { root, leaves, proofs };
}

/**
 * Client-side or off-chain verification of a Merkle Proof.
 */
export function verifyJarMerkleProof(
  root: string,
  leaf: string,
  proof: string[]
): boolean {
  let computedHash = leaf;
  for (const sibling of proof) {
    computedHash = hashPair(computedHash, sibling);
  }
  return computedHash.toLowerCase() === root.toLowerCase();
}
