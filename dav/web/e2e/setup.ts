import { execFileSync } from 'node:child_process'

// A secretary of its own for each run, made by the server's binary as
// a person would make one, on the database DATABASE_URL names. The
// tests read who it is from the environment.
export default function setup() {
  const email = `e2e${Date.now()}@example.com`
  const password = 'e2e-secret'
  execFileSync('../dav', ['addSecretary', '--email', email, '--password', password], { stdio: 'inherit' })
  process.env.DAV_EMAIL = email
  process.env.DAV_PASSWORD = password
}
