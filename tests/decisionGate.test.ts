import { describe, expect, it } from "vitest";
import { evaluateGate, type EvidenceState } from "../src/decisionGate";

describe("evaluateGate", () => {
  it("allows verified evidence", () => {
    expect(evaluateGate(["VERIFIED", "VERIFIED"]).status).toBe("ALLOW");
  });
  it("returns unknown when evidence is missing", () => {
    expect(evaluateGate(["VERIFIED", "MISSING"]).status).toBe("UNKNOWN");
  });
  it("blocks conflicting evidence", () => {
    expect(evaluateGate(["VERIFIED", "CONFLICTING"]).status).toBe("BLOCK");
  });
});


describe("evaluateGate runtime boundary", () => {
  const tokens = ["VERIFIED", "MISSING", "CONFLICTING", "UNRECOGNIZED"] as const;
  const tuples: unknown[][] = [[]];
  for (const a of tokens) {
    tuples.push([a]);
    for (const b of tokens) {
      tuples.push([a, b]);
      for (const c of tokens) tuples.push([a, b, c]);
    }
  }
  const cases = tuples.map((states) => ({
    label: JSON.stringify(states),
    states,
    expected: states.includes("CONFLICTING") ? "BLOCK" :
      states.length > 0 && states.every((s) => s === "VERIFIED") ? "ALLOW" : "UNKNOWN",
  }));
  const malformed = [
    { label: "sparse evidence array", states: new Array(2) },
    { label: "verified token with a hole", states: [, "VERIFIED"] },
    { label: "null", states: null },
    { label: "undefined", states: undefined },
    { label: "not an array", states: {} },
  ];
  it.each([...cases, ...malformed.map((c) => ({ ...c, expected: "UNKNOWN" }))])(
    "fails closed for $label when evidence is incomplete or invalid",
    ({ states, expected }) => {
      expect(evaluateGate(states as EvidenceState[]).status).toBe(expected);
    },
  );
});
