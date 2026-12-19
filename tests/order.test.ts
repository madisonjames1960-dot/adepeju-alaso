import assert from "node:assert/strict";
import { parseBag, parseCustomer, bagTotal, orderMessage, itemKey } from "../lib/order";
import { seedCatalog } from "../lib/data";
const cat = seedCatalog();
const LOOKS = cat.looks;
const M = { Bust: "38", Waist: "30", Hips: "40", Shoulder: "15", Sleeve: "17", "Full length": "58" };

// refuses junk
assert.equal(parseBag([], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "nope", size: "10", qty: 1 }], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "99", qty: 1 }], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "10", qty: 0 }], cat).ok, false);
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "10", qty: 2.5 }], cat).ok, false);
assert.equal(parseBag([{ kind: "fabric", id: "f-indigo", yards: 6 }], cat).ok, false, "fabric is no longer sold");
assert.equal(parseBag([{ kind: "look", id: "night-gold", size: "Custom", qty: 1, measurements: { Bust: "38" } }], cat).ok, false);
// accepts good, drops extra fields
const good = parseBag(
  [
    { kind: "look", id: "night-gold", size: "Custom", qty: 2, price: 1, measurements: M },
    { kind: "look", id: "oba-gold", size: "Free size", qty: 1 },
  ],
  cat
);
assert.ok(good.ok);
if (good.ok) {
  assert.equal("price" in good.items[0], false);
  assert.equal(bagTotal(good.items, cat), undefined, "no prices set yet");
  LOOKS.find((l) => l.id === "night-gold")!.price = 120000;
  LOOKS.find((l) => l.id === "oba-gold")!.price = 65000;
  assert.equal(bagTotal(good.items, cat), 2 * 120000 + 65000, "total comes from the catalogue");
  assert.notEqual(itemKey(good.items[0]), itemKey({ ...good.items[0], size: "10" }));
}
// hidden looks cannot be ordered
LOOKS.find((l) => l.id === "sunset-set")!.hidden = true;
assert.equal(parseBag([{ kind: "look", id: "sunset-set", size: "10", qty: 1 }], cat).ok, false);
// customer checks
assert.equal(parseCustomer({ name: "A", phone: "0803", address: "x" }, false).ok, false);
const c = parseCustomer({ name: "Ada Obi", phone: "0803 123 4567", address: "12 Allen Avenue, Ikeja, Lagos" }, false);
assert.ok(c.ok);
if (good.ok && c.ok) {
  const msg = orderMessage(good.items, c.customer, cat);
  assert.match(msg, /₦305,000/);
  assert.match(msg, /Bust 38/);
}
console.log("order rules: all checks passed");
