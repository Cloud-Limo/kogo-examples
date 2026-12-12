-- The nickname change: a short name each school goes by, unique, which
-- the 2008 document made the key. The key stays the id, so the nickname
-- is a unique column that can change, as the name is. It is required,
-- so this fails on a table that holds a school: the document's "list of
-- mappings" would be written here first, as an update of each school
-- before the not null, and the example has no database that needs one.
alter table school
    add column nickname varchar(20) not null unique check (btrim(nickname) <> '');
