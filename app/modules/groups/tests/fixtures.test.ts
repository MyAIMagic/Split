import { describe, expect, it } from "vitest";
import { createGroup } from "../index";
import { fixedDeps, groupsOf } from "./fixtures";

describe("groupsOf", () => {
  it("fails the test when an arranged step is refused", () => {
    expect(() => groupsOf(createGroup([], " ", fixedDeps()))).toThrow(
      "Refused: A Group needs a name."
    );
  });
});
