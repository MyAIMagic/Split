import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  addExpense,
  addMember,
  createGroup,
  type Group,
  type GroupsChange,
  recordSettlement,
} from "~/modules/groups";
import { GroupScreen } from "./GroupScreen";
import { Settlements } from "./Settlements";

const noop = () => true;

function changed(change: GroupsChange) {
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

/**
 * Goa trip: Asha paid ₹900 for dinner among Asha, Ravi and Meera, then Ravi
 * paid Asha ₹100 and later Meera paid Asha ₹50.
 */
function goaTrip(): Group {
  let count = 0;
  const deps = { now: () => count, newId: () => `id-${++count}` };
  let groups = changed(createGroup([], "Goa trip", deps));
  for (const name of ["Asha", "Ravi", "Meera"]) {
    groups = changed(addMember(groups, { groupId: "id-1", name }, deps));
  }
  groups = changed(
    addExpense(
      groups,
      {
        groupId: "id-1",
        description: "Dinner",
        amount: "900",
        payerId: "id-2",
        memberIds: ["id-2", "id-3", "id-4"],
      },
      deps
    )
  );
  for (const [from, amount] of [
    ["id-3", "100"],
    ["id-4", "50"],
  ] as const) {
    groups = changed(
      recordSettlement(
        groups,
        { groupId: "id-1", fromMemberId: from, toMemberId: "id-2", amount },
        deps
      )
    );
  }
  const [group] = groups;
  if (!group) throw new Error("no Group");
  return group;
}

function render(group: Group): string {
  return renderToString(
    <GroupScreen
      group={group}
      refusal={null}
      onAddExpense={noop}
      onEditExpense={noop}
      onDeleteExpense={noop}
      onAddMember={noop}
      onRecordSuggested={noop}
      onRecordSettlement={noop}
      onDeleteSettlement={noop}
      onRenameGroup={noop}
      onDeleteGroup={noop}
      onRenameMember={noop}
      onRemoveMember={noop}
      onBack={noop}
    />
  ).replaceAll("<!-- -->", "");
}

describe("GroupScreen with Settlements", () => {
  it("lists the Settlements newest first, apart from the Expenses", () => {
    const html = render(goaTrip());
    const settlements = html.indexOf("<h3>Settlements</h3>");
    expect(settlements).toBeGreaterThan(html.indexOf("<h3>Expenses</h3>"));
    expect(html.indexOf("Meera paid Asha ₹50.00")).toBeGreaterThan(settlements);
    expect(html.indexOf("Meera paid Asha ₹50.00")).toBeLessThan(
      html.indexOf("Ravi paid Asha ₹100.00")
    );
  });

  it("leaves the Settlements out of the spending total", () => {
    expect(render(goaTrip())).toContain("Spending total: ₹900.00");
  });

  it("counts the Settlements in the Balances and the Settle-up Plan", () => {
    const html = render(goaTrip());
    expect(html).toContain("Asha is owed ₹450.00");
    expect(html).toContain("Ravi owes ₹200.00");
    expect(html).toContain("Meera owes ₹250.00");
    expect(html).toContain("Meera pays Asha ₹250.00 <button");
  });

  it("offers to record each suggested Settlement in one tap", () => {
    const html = render(goaTrip());
    expect(
      html.match(/type="button">Record Settlement<\/button>/g)
    ).toHaveLength(2);
  });

  it("has a form to record a Settlement by hand", () => {
    const html = render(goaTrip());
    expect(html).toContain("Record a Settlement");
    expect(html).toContain("From <select>");
    expect(html).toContain("To <select>");
  });

  it("says so when there are no Settlements yet", () => {
    const html = renderToString(
      <Settlements
        group={{ ...goaTrip(), settlements: [] }}
        onRecord={noop}
        onDelete={noop}
      />
    );
    expect(html).toContain("No Settlements yet.");
  });

  it("offers to delete each Settlement, asking first", () => {
    const html = renderToString(
      <Settlements group={goaTrip()} onRecord={noop} onDelete={noop} />
    );
    expect(html.match(/>Delete<\/button>/g)).toHaveLength(2);
    expect(html).not.toContain("Yes, delete");
  });
});
