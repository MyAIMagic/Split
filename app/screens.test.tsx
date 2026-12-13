import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { addMember, createGroup, type Groups } from "~/modules/groups";
import { GroupList } from "./GroupList";
import { GroupScreen } from "./GroupScreen";

function goaTrip(): Groups {
  let count = 0;
  const deps = { now: () => 1000, newId: () => `id-${++count}` };
  let change = createGroup([], "Goa trip", deps);
  for (const name of ["Asha", "Ravi", "Meera"]) {
    if (!change.ok) break;
    change = addMember(change.groups, { groupId: "id-1", name }, deps);
  }
  if (!change.ok) throw new Error(change.reason);
  const flat = createGroup(change.groups, "Flat 4B", deps);
  if (!flat.ok) throw new Error(flat.reason);
  return flat.groups;
}

const noop = () => true;

describe("GroupList", () => {
  it("shows every Group", () => {
    const html = renderToString(
      <GroupList
        groups={goaTrip()}
        onCreate={noop}
        onOpen={noop}
        refusal={null}
      />
    );
    expect(html).toContain("Goa trip");
    expect(html).toContain("Flat 4B");
  });

  it("says so when there are no Groups yet", () => {
    const html = renderToString(
      <GroupList groups={[]} onCreate={noop} onOpen={noop} refusal={null} />
    );
    expect(html).toContain("No Groups yet");
  });

  it("shows a refusal reason", () => {
    const html = renderToString(
      <GroupList
        groups={[]}
        onCreate={noop}
        onOpen={noop}
        refusal="A Group needs a name."
      />
    );
    expect(html).toContain("A Group needs a name.");
  });
});

describe("GroupScreen", () => {
  it("shows the Group's Members in the order they were added", () => {
    const [goa] = goaTrip();
    if (!goa) throw new Error("no Group");
    const html = renderToString(
      <GroupScreen
        group={goa}
        onAddMember={noop}
        onBack={noop}
        refusal={null}
      />
    );
    expect(html).toContain("Goa trip");
    expect(html.indexOf("Asha")).toBeLessThan(html.indexOf("Ravi"));
    expect(html.indexOf("Ravi")).toBeLessThan(html.indexOf("Meera"));
  });
});
