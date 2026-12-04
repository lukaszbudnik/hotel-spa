import { useEffect, useState } from "react";
import { apiUrl, initKeycloak, keycloak } from "./keycloak";

const SERVICES = ["cocinera", "camarero", "doncella"];

function SignInOutButton({ authenticated, onSignIn, onSignOut }) {
  if (authenticated) {
    return (
      <button
        type="button"
        className="btn btn-outline-primary"
        onClick={onSignOut}
      >
        Sign out
      </button>
    );
  }
  return (
    <button
      type="button"
      className="btn btn-outline-primary"
      onClick={onSignIn}
    >
      Sign in
    </button>
  );
}

function Greeting({ authenticated, name, roles }) {
  if (authenticated) {
    return (
      <div>
        <h1 className="display-4">Welcome {name}!</h1>
        <p className="lead">
          There are 3 services in this demo, click on each one to see its
          response.
        </p>
        <p className="lead" data-testid="user-roles">
          You have the following roles: {roles?.join(", ")}
        </p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="display-4">Please sign in!</h1>
      <p className="lead">Before continuing you need to sign in.</p>
    </div>
  );
}

function ServiceCard({ name, onCall }) {
  return (
    <div className="col" data-testid={`service-card-${name}`}>
      <div className="card mb-4 shadow-sm">
        <div className="card-header">
          <h4 className="my-0 fw-normal">{name}</h4>
        </div>
        <div className="card-body">
          <ul className="list-unstyled mt-3 mb-4">
            <li>requires {name} role</li>
            <li>uses lukasz/yosoy service</li>
          </ul>
          <button
            type="button"
            className="w-100 btn btn-lg btn-primary"
            aria-label={`Call ${name}`}
            onClick={() => onCall(name)}
          >
            Call
          </button>
        </div>
      </div>
    </div>
  );
}

function Services({ authenticated }) {
  const [response, setResponse] = useState("");

  async function handleApiCall(service) {
    try {
      await keycloak.updateToken(30);
      const base = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
      const res = await fetch(`${base}${service}`, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      });

      if (!res.ok) {
        setResponse(
          `HTTP ${res.status} ${res.statusText || "Error"} from ${service}`
        );
        return;
      }

      const responseJson = await res.json();
      setResponse(
        `got response from ${service}:\n${JSON.stringify(responseJson, null, 2)}`
      );
    } catch (err) {
      setResponse(`could not get response from ${service}:\n${err}`);
    }
  }

  if (!authenticated) {
    return null;
  }

  return (
    <div>
      <div className="row row-cols-1 row-cols-md-3 mb-3 text-center">
        {SERVICES.map((name) => (
          <ServiceCard key={name} name={name} onCall={handleApiCall} />
        ))}
      </div>
      <pre data-testid="api-response">{response}</pre>
    </div>
  );
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState({ name: "", roles: [] });
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let active = true;

    initKeycloak()
      .then(async (isAuthenticated) => {
        if (!active) return;
        if (isAuthenticated) {
          const userInfo = await keycloak.loadUserInfo();
          if (!active) return;
          setUser({
            name: userInfo.name || userInfo.preferred_username || "",
            roles: keycloak.tokenParsed?.realm_access?.roles || [],
          });
        }
        setAuthenticated(isAuthenticated);
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(
          `Failed to initialize Keycloak: ${err?.message || String(err)}`
        );
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <header className="d-flex flex-column flex-md-row align-items-center p-3 px-md-4 mb-3 bg-body border-bottom shadow-sm">
        <p className="h5 my-0 me-md-auto fw-normal">Hotel</p>
        <SignInOutButton
          authenticated={authenticated}
          onSignIn={() => keycloak.login()}
          onSignOut={() =>
            keycloak.logout({ redirectUri: window.location.origin })
          }
        />
      </header>

      <main className="container">
        {authError && (
          <div className="alert alert-warning" role="alert">
            {authError}
          </div>
        )}
        <div className="pricing-header px-3 py-3 pt-md-5 pb-md-4 mx-auto text-center">
          <Greeting
            authenticated={authenticated}
            name={user.name}
            roles={user.roles}
          />
        </div>
        <Services authenticated={authenticated} />
        <footer className="pt-4 my-md-5 pt-md-5 border-top">
          <div className="row">
            <div className="col-12 col-md">
              <small className="d-block mb-3 text-muted">
                © Łukasz Budnik
              </small>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
