# Future Vision TIG

Run `npm ci` and `npm run build` from the project root without NEXT_PUBLIC_BASE_PATH. Set DATABASE_URL to a dedicated PostgreSQL database. From server run `go run .` and open http://127.0.0.1:8787/. The server creates its schema and sample data on startup.

## Google sign-in for local development

Create a Google Auth Platform web client. Add http://127.0.0.1:8787 and http://localhost:8787 as authorized JavaScript origins. Set GOOGLE_CLIENT_ID before starting Go or put the public client ID alone in ../../../work/google-client-id.txt relative to server. No client secret is needed. For an external app in testing, add the intended testers in the Google console.

Register opens Google Identity Services. The server verifies the Google signature, issuer, audience, expiry and nonce. The account uses a hash of the Google subject ID and a display name. No Google tokens or email addresses are stored. A local HTTP-only session lasts seven days or until sign-out. These loopback-only settings require HTTPS and secure cookies for deployment.

Guest browsing is read-only. The account menu also provides browser-specific demo accounts for testing. They can publish and vote, so disable demo access before a public launch. Only use fictional data in demo profiles. Published ideas and author names are public.

Run `go test ./...` with TEST_DATABASE_URL pointing to a dedicated test database to include the PostgreSQL integration tests.
