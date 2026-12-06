import { describe, expect, it } from "vitest";
import { readFilterActiveLinkProps } from "@/lib/alerts";

describe("SPRINT-080 readFilterActiveLinkProps", () => {
  it("só o filtro ativo recebe aria-current e peso tipográfico", () => {
    expect(readFilterActiveLinkProps("unread", "unread")).toEqual({
      "aria-current": "true",
      style: { fontWeight: 700 },
    });
    expect(readFilterActiveLinkProps("unread", "all")).toEqual({});
    expect(readFilterActiveLinkProps("unread", "read")).toEqual({});
    expect(readFilterActiveLinkProps("all", "all")["aria-current"]).toBe("true");
    expect(readFilterActiveLinkProps("read", "read").style?.fontWeight).toBe(700);
  });
});
