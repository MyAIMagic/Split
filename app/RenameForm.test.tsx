import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConfirmDelete } from "./ConfirmDelete";
import { RenameForm } from "./RenameForm";

const noop = () => true;

describe("RenameForm and ConfirmDelete", () => {
  it("start closed, as a Rename and a Delete button", () => {
    const html = renderToString(
      <>
        <RenameForm label="New Group name" name="Goa trip" onRename={noop} />
        <ConfirmDelete question="Delete the Group?" onDelete={noop} />
      </>
    );
    expect(html).toContain(">Rename</button>");
    expect(html).toContain(">Delete</button>");
    expect(html).not.toContain("Delete the Group?");
  });
});
