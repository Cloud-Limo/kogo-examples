# The front end's packages

Each package the pages use, and why (Kogo's doc/way.md: a package
joins the front end by a decision the application records, with its
reason). `ci/check` fails when this list and `package.json` differ.
They are Conduit's, at the same releases, so that the two examples'
pages read alike.

| Package | Why |
| -- | -- |
| `react` | The pages are components with state, as Conduit's are. |
| `react-dom` | React in a browser. |
| `vite` | Serves the pages in development, sends `/api` on to the Kogo server, and builds them; no configuration beyond a proxy. |
| `@vitejs/plugin-react` | Vite's reading of JSX. |
| `typescript` | Holds each call to the types `kogo ts` writes: the point of the calling layer. |
| `@types/react` | React's types. |
| `@types/react-dom` | React DOM's types. |
| `@playwright/test` | The browser tests: the smoke test, and one for a page or a change. |

Not taken: a router (`src/route.tsx`, Conduit's, is all four pages
need); a form library (each form is read once, with `FormData`, and
sent as it is); a money or number library (the server reads every
field and writes the fee as text); a component kit or CSS (how the
pages look is not this version's point).
