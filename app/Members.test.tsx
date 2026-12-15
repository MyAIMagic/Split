import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Members } from "./Members";

const noop = () => true;

describe("Members", () => {
  it("lists each Member with Rename and Remove", () => {
    const html = renderToString(
      <Members
        members={[
          { id: "id-2", name: "Asha" },
          { id: "id-3", name: "Ravi" },
        ]}
        onAdd={noop}
        onRename={noop}
        onRemove={noop}
      />
    ).replaceAll("<!-- -->", "");
    expect(html.match(/>Rename</g)).toHaveLength(2);
    expect(html.match(/>Remove</g)).toHaveLength(2);
    expect(html.indexOf("Asha")).toBeLessThan(html.indexOf("Ravi"));
    expect(html).toContain("Add Member");
  });

  it("says so when there are no Members yet", () => {
    const html = renderToString(
      <Members members={[]} onAdd={noop} onRename={noop} onRemove={noop} />
    );
    expect(html).toContain("No Members yet.");
  });
});
