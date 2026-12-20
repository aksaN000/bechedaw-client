import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { query } from "../src/lib/api";
import { formatTaka, initials, shortId, timeAgo } from "../src/lib/format";
import { dashboardHome, roleOf } from "../src/lib/roles";

describe("money", () => {
  it("is written in taka with lakh grouping and no paisa", () => {
    assert.equal(formatTaka(232500), "৳2,32,500");
    assert.equal(formatTaka(799.6), "৳800");
  });
});

describe("time ago", () => {
  const ago = (seconds: number) => timeAgo(new Date(Date.now() - seconds * 1000));

  it("uses the largest unit that fits", () => {
    assert.equal(ago(20), "just now");
    assert.equal(ago(60), "1 minute ago");
    assert.equal(ago(3 * 3600), "3 hours ago");
    assert.equal(ago(86400), "1 day ago");
    assert.equal(ago(15 * 86400), "2 weeks ago");
  });
});

describe("labels", () => {
  it("show the last 8 characters of an order id", () => {
    assert.equal(shortId("6b26f7db85bf37c6bf0b4e39"), "#BF0B4E39");
  });

  it("show up to two initials", () => {
    assert.equal(initials("Rafiq Ahmed"), "RA");
    assert.equal(initials("  sadia   karim khan "), "SK");
  });
});

describe("roles", () => {
  it("send each role to its own dashboard", () => {
    assert.equal(dashboardHome(null), "/login");
    assert.equal(dashboardHome({ role: "admin" }), "/dashboard/admin");
    assert.equal(dashboardHome({ role: "seller" }), "/dashboard/seller");
    assert.equal(dashboardHome({ role: "user", sellerStatus: "pending" }), "/dashboard/user");
  });

  it("treat a missing role as a buyer", () => {
    assert.equal(roleOf(null), "user");
  });
});

describe("query strings", () => {
  it("skip empty values and keep the rest", () => {
    assert.equal(query({ search: "sofa", page: 2, featured: true, category: "", seller: null, sort: undefined }), "?search=sofa&page=2&featured=true");
    assert.equal(query({}), "");
  });
});
