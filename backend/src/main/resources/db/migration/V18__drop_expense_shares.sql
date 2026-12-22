-- Dividing an expense among members was removed: communities now bill a monthly charge (fee plans) instead.
-- Invoices that were created from a divided expense stay as ordinary invoices; only the link to the expense goes.
DROP INDEX IF EXISTS idx_invoices_expense;
DROP INDEX IF EXISTS uq_invoices_expense_member;
ALTER TABLE invoices DROP CONSTRAINT IF EXISTS fk_invoices_expense_entry;
ALTER TABLE invoices DROP COLUMN IF EXISTS expense_entry_id;
