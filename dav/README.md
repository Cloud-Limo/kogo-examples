# The DAV example, in Kogo

A small system for the secretary of a schools' debating competition,
the Debaters' Association of Victoria's, built in Kogo to its way of
building an application (Kogo's `doc/way.md`). `doc/dav-2008.md` is
the document it comes from, written in 2008: a first version, then six
changes, each forcing a different kind of change to a schema and the
pages over it. This is the first version; each change is a PR of its
own after it. The first two, a nickname and the date a fee was paid,
have landed.

## The first version

One page shows a school and changes it, or adds one; another lists the
schools by name. A secretary signs in to use either. Each field is
checked by the server, which says what it refuses in words the page
shows: a field's length, a postcode of four digits, from 0 to 3 teams
in each grade, and a fee in dollars and cents.

The 2008 model is kept where its mistakes are what the changes mend:
the four team counts are four columns, the region is text, and the fee
is one amount. Two are mended now, because Kogo's way forbids them: a
school's key is a uuid `id`, so its name is a unique column that can
change, and a field left empty is null, never a value standing in for
none.

## The nickname

A school has a nickname of up to 20 characters, which no other school
has: a unique column, not the new key the 2008 document makes it,
since the key is the id. The school's page has it above the name, and
tells a nickname in use under its box as the secretary leaves the box,
by asking the reader the save reads it with. The list sorts by name or
by nickname, and a box above it finds a school by the start of its
nickname.

## The date a fee was paid

A school's page has Date Fee Paid under Fee Paid: a day written as
2026-12-31, or nothing while the day is not known, which is null,
never a day standing in for none. Its box is told as the secretary
leaves it whether what it holds is a day, by the reader the save reads
it with, and Postgres says which days the calendar has. A fee of 0 has
no date paid, a check of the table's too. Fee receipts sums the fees
paid on each day that has any, or by week, from Monday, or by month,
in one statement; a fee whose day is not known is in none of them.

## What is here

| Path | What |
| -- | -- |
| `db/migrations/` | the numbered migrations, applied by `kogo migrate` |
| `db/fresh` | makes a database and its tests' template, then migrates both |
| `run` | migrates a database, builds the server, and runs it and the pages |
| `server/` | the Kogo: package `dav`, a file for each subject, its test beside it |
| `server/schema/` | the row classes, package `dav.schema`, as `kogo schema` writes them |
| `cmd/server`, `cmd/test` | the Go `main` of the server, which runs a command too, and of the tests |
| `web/` | the pages; every call goes through `web/src/api/call.ts` |
| `web/PACKAGES.md` | each package of the front end, and why |
| `web/e2e/` | the smoke test, the school page's test, the nickname's and the fee receipts', in Playwright |
| `ci/check` | the checks, the Kogo tests and the browser tests |

The Go that `kogo emit` writes goes to `out/`, and is not committed.

## Run it

You need Go 1.27, Node 24, and Postgres 18 on this machine, with a role
`kogo` whose password is `kogo`, and `sudo -u postgres` to make
databases. Kogo is the commit `go.mod` names:

```sh
go install github.com/Cloud-Limo/kogo/cmd/kogo@44ebbd6
export DATABASE_URL=postgres://kogo:kogo@127.0.0.1/dav
db/fresh dav                     # dav and dav_template, migrated
./run                            # the server on 127.0.0.1:8639, the pages on http://localhost:5639
```

`./run` migrates whatever database `DATABASE_URL` names, an empty one
too, and Ctrl-C stops the server and the pages together. A database
made before the nickname holds schools that have none, and migration
002 refuses it: make it again with `db/fresh dav`, which drops it.

A secretary is made from the command line, by the server's binary, which `./run`
builds:

```sh
./dav addSecretary --email secretary@example.com --password '...'
```

The checks, the Kogo tests and the browser tests, on the database
`db/fresh` made. The browser tests start the server and the pages
where `./run` is not already running them, and make a secretary of
their own:

```sh
(cd web && npm ci && npx playwright install chromium-headless-shell)
ci/check
```

## Licence

Apache 2.0, as the repository is.
