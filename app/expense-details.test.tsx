import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  addExpense,
  addMember,
  createGroup,
  type Expense,
  entryOf,
  type Group,
} from "~/modules/groups";
import { DeleteConfirmation, ExpenseShares } from "./ExpenseDetails";
import { ExpenseForm } from "./ExpenseForm";
import { GroupScreen } from "./GroupScreen";

const deps = (() => {
  let count = 0;
  return { now: () => 1000, newId: () => `id-${++count}` };
})();

/** Goa trip (id-1) with Asha (id-2), Ravi (id-3) and Meera (id-4). */
function goaTrip(): Group {
  let change = createGroup([], "Goa trip", deps);
  for (const name of ["Asha", "Ravi", "Meera"]) {
    if (!change.ok) break;
    change = addMember(change.groups, { groupId: "id-1", name }, deps);
  }
  if (!change.ok || !change.groups[0]) throw new Error("no Group");
  return change.groups[0];
}

const goa = goaTrip();

/** Goa trip with one Expense, and that Expense. */
function recorded(
  split:
    | { memberIds: string[] }
    | { kind: "exact"; shares: { memberId: string; amount: string }[] }
): { group: Group; expense: Expense } {
  const change = addExpense(
    [goa],
    {
      groupId: "id-1",
      description: "Dinner",
      amount: "₹100",
      payerId: "id-2",
      ...split,
    },
    deps
  );
  const group = change.ok ? change.groups[0] : undefined;
  const expense = group?.expenses[0];
  if (!group || !expense) throw new Error("no Expense");
  return { group, expense };
}

const noop = () => true;

function clean(html: string): string {
  return html.replaceAll("<!-- -->", "");
}

describe("ExpenseShares", () => {
  it("shows each Member's Share in rupees", () => {
    const { group, expense } = recorded({
      memberIds: ["id-2", "id-3", "id-4"],
    });
    const html = clean(
      renderToString(<ExpenseShares group={group} expense={expense} />)
    );
    expect(html).toContain("Asha&#x27;s Share: ₹33.34");
    expect(html).toContain("Ravi&#x27;s Share: ₹33.33");
    expect(html).toContain("Meera&#x27;s Share: ₹33.33");
  });

  it("leaves out a Member with no Share", () => {
    const { group, expense } = recorded({
      kind: "exact",
      shares: [{ memberId: "id-3", amount: "100" }],
    });
    const html = clean(
      renderToString(<ExpenseShares group={group} expense={expense} />)
    );
    expect(html).toContain("Ravi&#x27;s Share: ₹100.00");
    expect(html).not.toContain("Asha");
  });
});

describe("ExpenseForm, editing", () => {
  function editing(expense: Expense): string {
    return clean(
      renderToString(
        <ExpenseForm
          members={goa.members}
          entered={entryOf(expense)}
          heading="Edit the Expense"
          button="Save Expense"
          onSubmit={noop}
          onCancel={noop}
        />
      )
    );
  }

  it("shows the description, Amount and chosen Members of an Equal Expense", () => {
    const html = editing(recorded({ memberIds: ["id-2", "id-4"] }).expense);
    expect(html).toContain('value="Dinner"');
    expect(html).toContain('value="100.00"');
    expect(html).toMatch(
      /type="radio" name="split-method" checked=""\/> Equal/
    );
    expect(html).toContain('checked=""/> Asha');
    expect(html).toContain('type="checkbox"/> Ravi');
    expect(html).toContain('checked=""/> Meera');
    expect(html).toContain("Save Expense");
    expect(html).toContain("Cancel");
  });

  it("shows the rupee Shares of an Exact Expense as entered", () => {
    const html = editing(
      recorded({
        kind: "exact",
        shares: [
          { memberId: "id-3", amount: "60.5" },
          { memberId: "id-4", amount: "39.50" },
        ],
      }).expense
    );
    expect(html).toMatch(
      /type="radio" name="split-method" checked=""\/> Exact/
    );
    expect(html).toContain('Asha <input value=""/>');
    expect(html).toContain('Ravi <input value="60.50"/>');
    expect(html).toContain('Meera <input value="39.50"/>');
    expect(html).toContain("All of the Amount is assigned.");
  });
});

describe("DeleteConfirmation", () => {
  it("asks before the Expense is deleted", () => {
    const { expense } = recorded({ memberIds: ["id-2"] });
    const html = clean(
      renderToString(
        <DeleteConfirmation expense={expense} onDelete={noop} onCancel={noop} />
      )
    );
    expect(html).toContain("Delete “Dinner”? It will no longer count.");
    expect(html).toContain("Delete Expense");
    expect(html).toContain("Keep it");
  });
});

describe("GroupScreen", () => {
  it("offers to open each Expense", () => {
    const { group } = recorded({ memberIds: ["id-2"] });
    const html = clean(
      renderToString(
        <GroupScreen
          group={group}
          refusal={null}
          onAddMember={noop}
          onAddExpense={noop}
          onEditExpense={noop}
          onDeleteExpense={noop}
          onRecordSuggested={noop}
          onRecordSettlement={noop}
          onDeleteSettlement={noop}
          onRenameGroup={noop}
          onDeleteGroup={noop}
          onRenameMember={noop}
          onRemoveMember={noop}
          onBack={noop}
        />
      )
    );
    expect(html).toContain("Split Method Equal <button");
    expect(html).toContain(">Open</button>");
  });
});
