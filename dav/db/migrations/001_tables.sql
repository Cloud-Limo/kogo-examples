-- The first version's tables. Every value is written by the program,
-- a time from the clock it is handed: no column has a default.

-- A secretary of the competition, the one kind of person who signs in,
-- made by the command addSecretary. password_hash is what
-- kogo.password's hash gave: the password itself is never stored.
create table secretary (
    id            uuid primary key,
    email         text not null unique check (email like '%@%'),
    password_hash text not null
);

-- A signed-in browser. Its cookie carries the token; the row keeps only
-- the token's sha256, so whoever reads this table cannot sign in with
-- what they read.
create table session (
    token_hash   text primary key,
    secretary_id uuid not null references secretary on delete cascade,
    expires_at   timestamptz not null
);

-- A school in the competition, as the 2008 document has it, but for
-- what Kogo's way forbids: the key is an id, so the name is a unique
-- column that can change, and a field left empty is null. Its four
-- team counts, its region as text and its fee as one amount are the
-- document's, kept for the changes that mend them.
create table school (
    id               uuid primary key,
    name             varchar(80) not null unique check (btrim(name) <> ''),
    address_line1    varchar(60) not null check (btrim(address_line1) <> ''),
    address_line2    varchar(60) check (btrim(address_line2) <> ''),  -- null where there is none
    suburb           varchar(40) not null check (btrim(suburb) <> ''),
    postcode         text not null check (postcode ~ '^[0-9]{4}$'),
    telephone_number varchar(20) not null check (btrim(telephone_number) <> ''),
    region           varchar(80) check (btrim(region) <> ''),  -- null until the school is given one
    a_grade_teams    integer not null check (a_grade_teams between 0 and 3),
    b_grade_teams    integer not null check (b_grade_teams between 0 and 3),
    c_grade_teams    integer not null check (c_grade_teams between 0 and 3),
    d_grade_teams    integer not null check (d_grade_teams between 0 and 3),
    fee_paid_cents   bigint not null check (fee_paid_cents >= 0)
);
