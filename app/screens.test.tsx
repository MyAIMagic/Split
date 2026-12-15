import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  addExpense,
  addMember,
  createGroup,
  type Group,
  type Groups,
} from "~/modules/groups";
import { ExpenseForm } from "./ExpenseForm";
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
        onAddExpense={noop}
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

describe("GroupScreen with Expenses", () => {
  function withDinner(): Groups {
    const groups = goaTrip();
    const [asha, ravi, meera] = groups[0]?.members ?? [];
    if (!asha || !ravi || !meera) throw new Error("no Members");
    const taxi = addExpense(
      groups,
      {
        groupId: "id-1",
        description: "Taxi",
        amount: "₹400",
        payerId: ravi.id,
        memberIds: [ravi.id, meera.id],
      },
      { now: () => 1000, newId: () => "expense-0" }
    );
    if (!taxi.ok) throw new Error(taxi.reason);
    const dinner = addExpense(
      taxi.groups,
      {
        groupId: "id-1",
        description: "Dinner",
        amount: "₹900",
        payerId: asha.id,
        memberIds: [asha.id, ravi.id, meera.id],
      },
      { now: () => 2000, newId: () => "expense-1" }
    );
    if (!dinner.ok) throw new Error(dinner.reason);
    return dinner.groups;
  }

  function render(group: Group): string {
    return renderToString(
      <GroupScreen
        group={group}
        onAddExpense={noop}
        onAddMember={noop}
        onBack={noop}
        refusal={null}
      />
    ).replaceAll("<!-- -->", "");
  }

  it("shows the Balances in words", () => {
    const [goa] = withDinner();
    if (!goa) throw new Error("no Group");
    const html = render(goa);
    expect(html).toContain("Asha is owed ₹600.00");
    expect(html).toContain("Ravi owes ₹100.00");
    expect(html).toContain("Meera owes ₹500.00");
  });

  it("shows the Settle-up Plan in words", () => {
    const [goa] = withDinner();
    if (!goa) throw new Error("no Group");
    const html = render(goa);
    expect(html).toContain("Settle-up Plan");
    expect(html).toContain("Meera pays Asha ₹500.00");
    expect(html).toContain("Ravi pays Asha ₹100.00");
    expect(html).not.toContain("the Settle-up Plan is empty");
  });

  it("lists the Expenses newest first with the spending total", () => {
    const [goa] = withDinner();
    if (!goa) throw new Error("no Group");
    const html = render(goa);
    expect(html).toContain("Dinner: ₹900.00, Payer Asha, Split Method Equal");
    expect(html.indexOf("Dinner")).toBeLessThan(html.indexOf("Taxi"));
    expect(html).toContain("Spending total: ₹1,300.00");
  });

  it("chooses every Member for an Equal Expense by default", () => {
    const [goa] = goaTrip();
    if (!goa) throw new Error("no Group");
    const html = render(goa);
    expect(html.match(/type="checkbox" checked=""/g)).toHaveLength(3);
    expect(html).toContain("Meera is settled");
    expect(html).toContain("No Expenses yet.");
    expect(html).toContain(
      "Every Member is settled, so the Settle-up Plan is empty."
    );
  });

  it("lists an Exact Expense and counts its Shares in the Balances", () => {
    const [goa] = goaTrip();
    if (!goa) throw new Error("no Group");
    const [asha, ravi] = goa.members;
    if (!asha || !ravi) throw new Error("no Members");
    const lunch = addExpense(
      goaTrip(),
      {
        groupId: goa.id,
        description: "Lunch",
        amount: "₹300",
        payerId: asha.id,
        kind: "exact",
        shares: [{ memberId: ravi.id, amount: "300" }],
      },
      { now: () => 1000, newId: () => "expense-0" }
    );
    if (!lunch.ok) throw new Error(lunch.reason);
    const html = render(lunch.groups[0] as Group);
    expect(html).toContain("Lunch: ₹300.00, Payer Asha, Split Method Exact");
    expect(html).toContain("Asha is owed ₹300.00");
    expect(html).toContain("Ravi owes ₹300.00");
    expect(html).toContain("Ravi pays Asha ₹300.00");
  });

  it("offers the Equal and Exact Split Methods, Equal first", () => {
    const [goa] = goaTrip();
    if (!goa) throw new Error("no Group");
    const html = render(goa);
    expect(html).toMatch(
      /type="radio" name="split-method" checked=""\/> Equal/
    );
    expect(html).toContain("Exact");
  });
});

describe("ExpenseForm with the Exact Split Method", () => {
  it("has a Share for each Member and shows the unassigned Amount", () => {
    const [goa] = goaTrip();
    if (!goa) throw new Error("no Group");
    const html = renderToString(
      <ExpenseForm members={goa.members} onSubmit={noop} kind="exact" />
    ).replaceAll("<!-- -->", "");
    expect(html).toContain("Exact Shares (₹), blank for no Share");
    expect(html).not.toContain('type="checkbox"');
    for (const name of ["Asha", "Ravi", "Meera"]) {
      expect(html).toContain(`${name} <input`);
    }
    expect(html).toContain("Enter the Amount to see how much is unassigned.");
  });
});
