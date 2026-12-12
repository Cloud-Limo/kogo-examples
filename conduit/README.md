# Conduit, in Kogo

RealWorld's Conduit, a small Medium-style blog, built in Kogo to its
way of building an application (Kogo's `doc/way.md`). People sign up
and in, write articles with tags, follow each other, favourite
articles and comment on them. The server is Kogo over Postgres; the
pages are React, typed by `kogo ts`.

An article's body is shown as text, a paragraph for each blank line:
Conduit's markdown is not rendered.

## What Kogo checks before the program runs

`kogo check` sends every SQL statement to the real database, and holds
the Kogo around it to what Postgres says of it. Each of these is an
error before anything runs, as it printed for a mistake planted in
`server/profiles.kg`:

- A misspelt column:
  `{"file":"server/profiles.kg","line":12,"column":24,"code":"sql-rejected","message":"column p.boi does not exist (Postgres 42703)"}`
- A parameter of the wrong type:
  `{"file":"server/profiles.kg","line":14,"column":32,"code":"sql-parameter-type","message":"$username is a String, and Postgres takes a Uuid there: pass a Uuid, or cast it in the statement from text, as $username::text::uuid"}`
- A column that may be null, read as though it never is:
  `{"file":"server/profiles.kg","line":11,"column":91,"code":"sql-nullable","message":"column bio may be null, and fills Profile.bio, a String: make that a String?, or if the column is never null, name it as \"bio!\""}`

A write outside a transaction cannot be written at all: a function
reaches the database only through a transaction it is handed or
opens. Each of Conduit's operations is handed one, so its writes and
its checks before them commit together or not at all.

Some other stacks check their SQL when they are built too, as sqlc in
Go, sqlx in Rust and SQLDelight in Kotlin do. What is above is what
Kogo checks, not a claim that no one else does.

## Tests that read every write

Every test runs against a real Postgres, each on its own copy of the
database, at a fixed clock. A call's `wrote()` is every row it left,
and a test says what that must be:

```kotlin
committing "createArticle keeps the article and its tags in the order given, each once" { db, env ->
    val ann = signedUp(db, env, "ann")
    val made = call(db, env, ann, conduit.createArticle, draft("Hello, World!", listOf("b", "a", "b")))
    ...
    assertEquals(listOf("+ article"), made.wrote())
}
```

The test main (`cmd/test/main.go`) sets `test.Unread`, so the run
fails when some operation wrote and no test read what it wrote; and
`test.Unreached`, so it fails when some operation was never called
through the list. A call a test's builder makes counts as a call, so
`uncalled` at the end of `server/callers_test.kg` names only an
operation the whole test forgot; that the table has a row for each
kind of caller of each operation is read by a person.

RealWorld's own browser suite runs against this build too: see
"Their suite", below.

## What is here

| Path | What |
| -- | -- |
| `db/migrations/` | the numbered migrations, applied by `kogo migrate` |
| `db/fresh` | makes a database and its tests' template, then migrates both |
| `server/` | the Kogo: package `conduit`, a file for each subject, its test beside it |
| `server/tables/` | a statement more than one subject reads |
| `server/schema/` | the row classes, package `conduit.schema`, written by `kogo schema` |
| `cmd/server`, `cmd/test` | the Go `main` of the server and of the tests |
| `web/` | the pages; every call goes through `web/src/api/call.ts` |
| `web/PACKAGES.md` | each package of the front end, and why |
| `ci/check` | the checks, the tests and the browser test, with the three checks Kogo's way asks of an application |

The Go that `kogo emit` writes goes to `out/`, and is not committed.

## Where it differs from Conduit

- **The wire.** Each operation is a `POST` of JSON under `/api`, with
  a session cookie, as Kogo serves a list; not Conduit's REST paths and
  token header.
- **A page of a list.** The page asks for page 3, ten to a page, not a
  limit and an offset.
- **The slug** is the title's words and the article's id, so two
  articles of one title never clash.
- **Following yourself** is refused.
- **A password** is hashed by Kogo's `kogo.password`, and a session's
  row keeps the sha256 of its token, never the token.

## Run it

You need Go 1.27, Node 24, and Postgres 18 on this machine, with a role
`kogo` whose password is `kogo`, and `sudo -u postgres` to make
databases. Kogo is the commit `go.mod` names:

```sh
go install github.com/Cloud-Limo/kogo/cmd/kogo@0380770
export DATABASE_URL=postgres://kogo:kogo@127.0.0.1/conduit
db/fresh conduit                 # conduit and conduit_template, migrated
(cd web && npm ci && npx playwright install chromium)
ci/check                         # the checks, the tests, the browser test
./conduit-server &               # built by ci/check, on 127.0.0.1:8641
(cd web && npx vite)             # the pages, on http://localhost:5641
```

`kogo migrate db/migrations` applies a new migration to the database
`DATABASE_URL` names, and `kogo schema conduit server/schema/schema.kg`
then writes the row classes again: `ci/check` fails while they differ.

## Their suite

RealWorld keeps a Playwright suite for any build of Conduit, in
`specs/e2e` of github.com/realworld-apps/realworld. In its `fullstack`
mode it drives only the pages, so it runs against this build: with the
server and the pages running as above, copy `specs/e2e` beside a
`playwright.config.ts` that extends its `playwright.base.ts` with
`baseURL: 'http://localhost:5641'`, and run it with
`TEST_MODE=fullstack npx playwright test`.

On 11 Dec 2026, at the suite's commit `4248dbe`, 74 of its 75
fullstack tests pass. The one that fails, "should require login to post
comment", looks for one link to `/login` and finds two: the navbar's,
and the one Conduit's template puts above the comments. The keepers'
own Angular build fails it the same way.

## Licence

Apache 2.0, as the repository is. The pages' markup follows Conduit's
templates, and `web/public/` holds its CSS and default picture: those
are RealWorld's, under the MIT licence in `web/LICENSE-realworld.txt`.
