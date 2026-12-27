-- What a member had already paid on an invoice before this system took over (set only by the import).
-- It is not backed by a payment record, so the invoice's paid total is opening_paid plus its payments.
ALTER TABLE invoices
    ADD COLUMN opening_paid numeric(14, 2) NOT NULL DEFAULT 0,
    ADD CONSTRAINT ck_invoices_opening_paid CHECK (opening_paid >= 0 AND opening_paid <= amount);
