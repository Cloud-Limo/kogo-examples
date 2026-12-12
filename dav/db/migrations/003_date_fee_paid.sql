-- The Date Fee Paid change: the day the school paid its fee, null
-- until it is known, never a day standing in for none. A fee with no
-- date is one whose day is not known, as every fee held before this
-- change; a date with a fee of 0 is a payment of nothing, which this
-- refuses, so the report of receipts never holds a day of 0.
alter table school
    add column date_fee_paid date,
    add constraint school_date_fee_paid_check check (date_fee_paid is null or fee_paid_cents > 0);
