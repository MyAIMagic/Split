import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  addMember,
  createGroup,
  type Groups,
  type Outcome,
} from "~/modules/groups";
import { App } from "./App";

const deps = { now: () => 0, newId: () => crypto.randomUUID() };

function groupsOf(outcome: Outcome): Groups {
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome.groups;
}

function twoGroups(): Groups {
  let groups = groupsOf(createGroup([], "Goa trip", deps));
  groups = groupsOf(createGroup(groups, "Flat 4B", deps));
  for (const name of ["Asha", "Ravi", "Meera"]) {
    groups = groupsOf(addMember(groups, { groupId: groups[0].id, name }, deps));
  }
  return groups;
}

describe("App", () => {
  it("shows the app name", () => {
    expect(renderToString(<App />)).toContain("Split");
  });

  it("renders an empty Group list", () => {
    expect(renderToString(<App />)).toContain("No Groups yet.");
  });

  it("renders the Group list with every Group", () => {
    const html = renderToString(<App initialGroups={twoGroups()} />);

    expect(html).toContain("Goa trip");
    expect(html).toContain("Flat 4B");
    expect(html).toContain("Create Group");
  });

  it("renders an open Group with its Members in the order they were added", () => {
    const groups = twoGroups();
    const html = renderToString(
      <App initialGroups={groups} initialGroupId={groups[0].id} />
    );

    expect(html).toMatch(/Asha.*Ravi.*Meera/s);
    expect(html).toContain("Add Member");
  });
});
