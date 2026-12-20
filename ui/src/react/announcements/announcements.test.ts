import { beforeEach, describe, expect, it, vi } from "vitest";

import { eligibleAnnouncements, parseStartupAnnouncements } from "./announcements";
import shippedAnnouncements from "./startup-announcements.json";

const item = {
  id: "notice",
  title: "公告",
  frequency: "once",
  blocks: [{ type: "paragraph", spans: [{ text: "正文" }] }],
};

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  sessionStorage.clear();
});

function matches(minVersion: string | undefined, maxVersion: string | undefined, version: string) {
  return eligibleAnnouncements(
    parseStartupAnnouncements([{ ...item, minVersion, maxVersion }]),
    version, new Set(), new Set(),
  ).length === 1;
}

describe("startup announcement eligibility", () => {
  it("2.0.3 仅显示一条致谢，关闭后重启不重复显示", async () => {
    const { recordShown, startupQueue } = await import("./startupQueue");
    const shipped = parseStartupAnnouncements(shippedAnnouncements);
    expect(shipped).toHaveLength(1);
    expect(shipped[0].title).toBe("致谢");
    for (const version of ["2.0.0", "2.0.1", "v2.0.2", "2.0.4"]) {
      expect(startupQueue(shipped, version)).toEqual([]);
    }
    expect(startupQueue(shipped, "v2.0.3")).toEqual(shipped);
    recordShown(shipped[0]);
    sessionStorage.clear();
    vi.resetModules();
    expect((await import("./startupQueue")).startupQueue(shipped, "2.0.3")).toEqual([]);
  });

  it("保留后续按版本投放公告的能力，同一 ID 只显示一次", async () => {
    const { recordShown, startupQueue } = await import("./startupQueue");
    const notes = parseStartupAnnouncements([{ ...item, minVersion: "2.0.2", maxVersion: "2.0.2" }]);
    expect(startupQueue(notes, "2.0.1")).toEqual([]);
    expect(startupQueue(notes, "v2.0.2")).toEqual(notes);
    recordShown(notes[0]);
    sessionStorage.clear();
    vi.resetModules();
    expect((await import("./startupQueue")).startupQueue(notes, "2.0.2")).toEqual([]);
  });

  it("matches inclusive ranges using launcher and SemVer prerelease ordering", () => {
    expect(matches("1.0.1a9", "v1.0.1-alpha.10", "1.0.1a9")).toBe(true);
    expect(matches("1.0.1a9", "v1.0.1-alpha.10", "1.0.1a10+build.7")).toBe(true);
    expect(matches("1.0.1a9", "v1.0.1-alpha.10", "1.0.1a8")).toBe(false);
    expect(matches("1.0.1a9", "v1.0.1-alpha.10", "1.0.1b1")).toBe(false);
    expect(matches(undefined, "1.0.1rc1", "1.0.1")).toBe(false);
    expect(matches("1.0.1-rc.1", undefined, "1.0.1rc1")).toBe(true);
    expect(matches("1.0.1-rc.1", undefined, "1.0.1")).toBe(true);
    expect(matches(undefined, undefined, "")).toBe(true);
    expect(matches("1.0.1", undefined, "unknown")).toBe(false);
    expect(matches("1.0.1-alpha.01", undefined, "1.0.1")).toBe(false);
    expect(matches("2.0.0", "1.0.0", "1.0.0")).toBe(false);
  });

  it("skips malformed entries and preserves the order of the first valid distinct IDs", () => {
    expect(parseStartupAnnouncements([
      null, { ...item, minVersion: "1.0.wrong" }, { ...item, blocks: [{ type: "html" }] },
      item, { ...item, title: "重复" }, { ...item, id: "second" },
    ]).map(({ id, title }) => [id, title])).toEqual([["notice", "公告"], ["second", "公告"]]);
  });

  it("persists once by ID across versions, but repeats each-startup in a fresh session", async () => {
    const config = parseStartupAnnouncements([
      { ...item, minVersion: "1.0.1a4", maxVersion: "1.0.2" },
      { ...item, id: "repeat", frequency: "each-startup" },
      { ...item, id: "pending" },
    ]);
    const ids = (entries: typeof config) => entries.map(({ id }) => id);
    let { startupQueue, recordShown } = await import("./startupQueue");
    expect(ids(startupQueue(config, "1.0.0"))).toEqual(["repeat", "pending"]);
    const [once, repeat] = startupQueue(config, "1.0.1-alpha.4");
    recordShown(once);
    recordShown(repeat);
    expect(ids(startupQueue(config, "1.0.1-alpha.4"))).toEqual(["pending"]);

    vi.resetModules(); // Launcher document loads again after leaving the IDE.
    ({ startupQueue } = await import("./startupQueue"));
    expect(ids(startupQueue(config, "1.0.1-alpha.4"))).toEqual(["pending"]);

    sessionStorage.clear();
    vi.resetModules(); // New window, same user profile, next matching version.
    ({ startupQueue } = await import("./startupQueue"));
    expect(ids(startupQueue(config, "1.0.2"))).toEqual(["repeat", "pending"]);
  });

  it("keeps the app usable with corrupt or blocked storage", async () => {
    localStorage.setItem("miyin.startup-announcements.seen.v1", "not JSON");
    const config = parseStartupAnnouncements([item]);
    const { startupQueue, recordShown } = await import("./startupQueue");
    expect(startupQueue(config, "1.0.1")).toEqual(config);
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    try {
      expect(() => recordShown(config[0])).not.toThrow();
      expect(startupQueue(config, "1.0.1")).toEqual([]);
    } finally {
      setItem.mockRestore();
    }
  });
});
