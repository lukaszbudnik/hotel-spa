import Keycloak from "keycloak-js";

export const apiUrl =
  import.meta.env.VITE_API_URL || "https://api.localhost/";

export const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL || "https://auth.localhost",
  realm: import.meta.env.VITE_KEYCLOAK_REALM || "hotel",
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || "react",
});

let initPromise = null;

export function initKeycloak() {
  if (!initPromise) {
    initPromise = keycloak.init({
      onLoad: "check-sso",
      pkceMethod: "S256",
      checkLoginIframe: false,
    });
  }
  return initPromise;
}
