import assert from "node:assert/strict";
import { parseBag, parseCustomer, bagTotal, orderMessage, itemKey } from "../lib/order";
import { seedCatalog } from "../lib/data";
const cat = seedCatalog();
const LOOKS = cat.looks, FABRICS = cat.fabrics;

// refuses junk
assert.equal(parseBag([], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "nope", size: "10", qty: 1 }], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "99", qty: 1 }], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "10", qty: 0 }], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "10", qty: 2.5 }], cat).ok, false);
assert.equal(parseBag([{ kind: "fabric", id: "f-indigo", yards: 61 }], cat).ok, false);
const badM = parseBag([{ kind: "look", id: "night-gold", size: "Custom", qty: 1, measurements: { Bust: "38" } }], cat);
assert.equal(badM.ok, false);
// accepts good, drops extra fields
const good = parseBag([
  { kind: "look", id: "night-gold", size: "Custom", qty: 2, price: 1, measurements: { Bust: "38", Waist: "30", Hips: "40", Shoulder: "15", Sleeve: "17", "Full length": "58" } },
  { kind: "fabric", id: "f-indigo", yards: 6, sew: true },
], cat);
assert.ok(good.ok);
if (good.ok) {
  assert.equal("price" in good.items[0], false);
  // no prices set yet -> no total
  assert.equal(bagTotal(good.items, cat), undefined);
  // with prices -> server-side total from data, never from the client
  LOOKS.find((l) => l.id === "night-gold")!.price = 120000;
  // hidden items cannot be ordered
  LOOKS.find((l) => l.id === "oba-gold")!.hidden = true;
  assert.equal(parseBag([{ kind: "look", id: "oba-gold", size: "Free size", qty: 1 }], cat).ok, false);
  FABRICS.find((f) => f.id === "f-indigo")!.pricePerYard = 4000;
  assert.equal(bagTotal(good.items, cat), 2 * 120000 + 6 * 4000);
  assert.notEqual(itemKey(good.items[0]), itemKey({ ...good.items[0], size: "10" } as never));
}
// customer checks
assert.equal(parseCustomer({ name: "A", phone: "0803", address: "x" }, false).ok, false);
assert.equal(parseCustomer({ name: "Ada Obi", phone: "0803 123 4567", address: "12 Allen Avenue, Ikeja, Lagos" }, false).ok, true);
assert.equal(parseCustomer({ name: "Ada Obi", phone: "0803 123 4567", address: "12 Allen Avenue, Ikeja, Lagos" }, true).ok, false);
const c = parseCustomer({ name: "Ada Obi", phone: "0803 123 4567", email: "ada@example.com", address: "12 Allen Avenue, Ikeja, Lagos" }, true);
assert.ok(c.ok);
if (good.ok && c.ok) {
  const msg = orderMessage(good.items, c.customer, cat);
  assert.match(msg, /₦264,000/);
  assert.match(msg, /Bust 38/);
}
console.log("order rules: all checks passed");
