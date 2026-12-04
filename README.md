# hotel-spa

Hotel SPA is a React single-page application that authenticates users against Keycloak using the official `keycloak-js` OIDC adapter (Authorization Code + PKCE `S256`), obtains a JWT access token, and calls backend microservices protected by `haproxy-auth-gateway`.

This project is part of the end-to-end Kubernetes demo in [lukaszbudnik/keycloak-kubernetes](https://github.com/lukaszbudnik/keycloak-kubernetes).

> **Note:** The legacy GitHub Pages deployment (`https://lukaszbudnik.github.io/hotel-spa/`) has been retired. Modern browser **Local Network Access (LNA)** restrictions block public origins from fetching `127.0.0.1` loopback services, and third-party cookie restrictions break cross-site `check-sso` iframes. Run `hotel-spa` locally against `*.localhost` instead.

## Configuration

Override defaults via `.env.local` if needed:

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_KEYCLOAK_URL` | `https://auth.localhost` | Base URL of the Keycloak server |
| `VITE_KEYCLOAK_REALM` | `hotel` | Keycloak realm name |
| `VITE_KEYCLOAK_CLIENT_ID` | `react` | Public OIDC client ID |
| `VITE_API_URL` | `https://api.localhost/` | Base URL of `haproxy-auth-gateway` |

## Development

Requires Node.js 22+.

```bash
npm install
npm run dev      # starts Vite dev server at http://localhost:5173
npm test         # runs Vitest component tests
npm run build    # builds production bundle into dist/
npm run preview  # previews production build at http://localhost:5173
```
