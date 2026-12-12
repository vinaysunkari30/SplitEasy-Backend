import jwt from "jsonwebtoken";
import Group from "../models/group.js";

export const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const findGroup = async (groupId, ownerId) => {
  const group = await Group.findOne({
    _id: groupId,
    owner: ownerId,
  });

  return group;
};

export const calculateSettlements = (members, expenses) => {
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const equalShare = members.length > 0 ? totalExpenses / members.length : 0;

  const balances = members.map((member) => {
    const paid = expenses
      .filter((expense) => expense.paidBy === member)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      name: member,
      balance: Number((paid - equalShare).toFixed(2)),
    };
  });

  const debtors = balances
    .filter((member) => member.balance < 0)
    .map((member) => ({ ...member }))
    .sort((a, b) => a.balance - b.balance);

  const creditors = balances
    .filter((member) => member.balance > 0)
    .map((member) => ({ ...member }))
    .sort((a, b) => b.balance - a.balance);

  const payments = [];

  while (debtors.length > 0 && creditors.length > 0) {
    const debtor = debtors[0];
    const creditor = creditors[0];

    const amount = Math.min(Math.abs(debtor.balance), creditor.balance);

    payments.push({
      from: debtor.name,
      to: creditor.name,
      amount: Number(amount.toFixed(2)),
    });

    debtor.balance = Number((debtor.balance + amount).toFixed(2));
    creditor.balance = Number((creditor.balance - amount).toFixed(2));

    if (Math.abs(debtor.balance) < 0.01) {
      debtors.shift();
    }

    if (Math.abs(creditor.balance) < 0.01) {
      creditors.shift();
    }
  }

  return {
    total: Number(totalExpenses.toFixed(2)),
    sharePerPerson: Number(equalShare.toFixed(2)),
    balances,
    payments,
  };
};
