import { describe, expect, it } from "vitest";
import { groupBy } from "@/lib/editor/group-by";

describe("groupBy", () => {
  it("groups items by key and keeps their order", () => {
    const groups = groupBy([{ k: "a", n: 1 }, { k: "b", n: 2 }, { k: "a", n: 3 }], (item) => item.k);
    expect(groups.get("a")?.map((item) => item.n)).toEqual([1, 3]);
    expect(groups.get("b")?.map((item) => item.n)).toEqual([2]);
  });

  it("skips items without a key", () => {
    const groups = groupBy([{ k: null }, { k: "a" }], (item) => item.k);
    expect([...groups.keys()]).toEqual(["a"]);
  });
});
