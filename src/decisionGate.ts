export type EvidenceState = "VERIFIED" | "MISSING" | "CONFLICTING";

export type GateDecision =
  | { status: "ALLOW"; reason: "ALL_REQUIRED_EVIDENCE_VERIFIED" }
  | { status: "BLOCK"; reason: "CONFLICTING_EVIDENCE" }
  | { status: "UNKNOWN"; reason: "REQUIRED_EVIDENCE_MISSING" };

export function evaluateGate(states: EvidenceState[]): GateDecision {
  if (!Array.isArray(states) || states.length === 0) {
    return { status: "UNKNOWN", reason: "REQUIRED_EVIDENCE_MISSING" };
  }
  if (states.includes("CONFLICTING")) {
    return { status: "BLOCK", reason: "CONFLICTING_EVIDENCE" };
  }
  if (Array.from(states).some((state) => state !== "VERIFIED")) {
    return { status: "UNKNOWN", reason: "REQUIRED_EVIDENCE_MISSING" };
  }
  return { status: "ALLOW", reason: "ALL_REQUIRED_EVIDENCE_VERIFIED" };
}
