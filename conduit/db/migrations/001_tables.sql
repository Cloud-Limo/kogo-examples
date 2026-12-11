-- Conduit's tables. Every value is written by the program, a time from
-- the clock it is handed: no column has a default.

-- A person who signed up. username and email are names a person goes
-- by, and can change, so nothing points at them. password_hash is what
-- kogo.password's hash gave: the password itself is never stored.
create table person (
    id            uuid primary key,
    username      text not null unique check (btrim(username) <> ''),
    -- The floor: the shape a person types is checked in the program.
    email         text not null unique check (email like '%@%'),
    password_hash text not null,
    bio           text check (btrim(bio) <> ''),    -- null where the person wrote none
    image         text check (btrim(image) <> ''),  -- null where the person gave none
    created_at    timestamptz not null
);

-- A signed-in browser. Its cookie carries the token; the row keeps only
-- the token's sha256, found by =, so whoever reads this table cannot
-- sign in with what they read.
create table session (
    token_hash text primary key,
    person_id  uuid not null references person on delete cascade,
    expires_at timestamptz not null
);

-- An article's tags are its own, in the order its author gave them.
create table article (
    id          uuid primary key,
    slug        text not null unique,
    title       text not null check (btrim(title) <> ''),
    description text not null check (btrim(description) <> ''),
    body        text not null check (btrim(body) <> ''),
    tag_list    text[] not null check (array_position(tag_list, null) is null),
    author_id   uuid not null references person,
    created_at  timestamptz not null,
    updated_at  timestamptz not null
);
create index article_author on article (author_id);
create index article_newest on article (created_at desc, id);
create index article_tags on article using gin (tag_list);

create table favorite (
    person_id  uuid not null references person,
    article_id uuid not null references article on delete cascade,
    primary key (person_id, article_id)
);
create index favorite_article on favorite (article_id);

create table follow (
    follower_id uuid not null references person,
    followee_id uuid not null references person,
    primary key (follower_id, followee_id),
    check (follower_id <> followee_id)
);

create table comment (
    id         uuid primary key,
    article_id uuid not null references article on delete cascade,
    author_id  uuid not null references person,
    body       text not null check (btrim(body) <> ''),
    created_at timestamptz not null
);
create index comment_article on comment (article_id, created_at);
