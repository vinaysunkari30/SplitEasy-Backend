import { calculateSettlements } from "./utils.js";
import test from "node:test";
import assert from "node:assert";

test("should calculate settlements for 3 members", () => {
  const members = [
    { name: "Vinay Yadav" },
    { name: "Vinay" },
    { name: "Riya" },
  ];

  const expenses = [
    { paidBy: "Vinay Yadav", amount: 900 },
    { paidBy: "Vinay", amount: 300 },
  ];

  const result = calculateSettlements(members, expenses);

  assert.equal(result.total, 1200);
  assert.equal(result.sharePerPerson, 400);
  assert.equal(result.payments.length, 2);
});

test("should calculate settlements for 4 members", () => {
  const members = [
    { name: "Vinay" },
    { name: "Vinay Yadav" },
    { name: "Riya" },
    { name: "Priya" },
  ];

  const expenses = [
    { paidBy: "Vinay", amount: 1000 },
    { paidBy: "Vinay Yadav", amount: 600 },
  ];

  const result = calculateSettlements(members, expenses);

  assert.equal(result.total, 1600);
  assert.equal(result.sharePerPerson, 400);
  assert.equal(result.payments.length, 3);
});

test("should return empty payments when everyone is settled", () => {
  const members = [{ name: "Vinay" }, { name: "Priya" }];

  const expenses = [
    { paidBy: "Vinay", amount: 100 },
    { paidBy: "Priya", amount: 100 },
  ];

  const result = calculateSettlements(members, expenses);

  assert.equal(result.payments.length, 0);
});

test("should return empty payments when there are no expenses", () => {
  const members = [{ name: "Vinay" }, { name: "Vinay Yadav" }];

  const result = calculateSettlements(members, []);

  assert.equal(result.total, 0);
  assert.equal(result.payments.length, 0);
});
