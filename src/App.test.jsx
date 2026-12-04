import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";
import { initKeycloak, keycloak } from "./keycloak";

vi.mock("./keycloak", () => ({
  apiUrl: "https://api.localhost/",
  initKeycloak: vi.fn(),
  keycloak: {
    token: "mock-jwt-token",
    tokenParsed: {
      realm_access: {
        roles: ["camarero", "doncella", "cocinera"],
      },
    },
    login: vi.fn(),
    logout: vi.fn(),
    loadUserInfo: vi.fn(),
    updateToken: vi.fn(),
  },
}));

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders hotel header and guest greeting when unauthenticated", async () => {
    initKeycloak.mockResolvedValue(false);

    render(<App />);

    expect(screen.getByText(/^Hotel$/i)).toBeInTheDocument();
    expect(await screen.findByText(/please sign in/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("renders user greeting, roles, and calls protected service when authenticated", async () => {
    initKeycloak.mockResolvedValue(true);
    keycloak.loadUserInfo.mockResolvedValue({ name: "Angela" });
    keycloak.updateToken.mockResolvedValue(false);

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ host: { hostname: "camarero-abc" } }),
    });

    render(<App />);

    expect(await screen.findByText(/Welcome Angela!/i)).toBeInTheDocument();
    expect(screen.getByTestId("user-roles")).toHaveTextContent(
      "camarero, doncella, cocinera"
    );

    await userEvent.click(screen.getByRole("button", { name: "Call camarero" }));

    await waitFor(() => {
      expect(screen.getByTestId("api-response")).toHaveTextContent(
        "got response from camarero"
      );
    });

    expect(fetchSpy).toHaveBeenCalledWith("https://api.localhost/camarero", {
      headers: {
        Authorization: "Bearer mock-jwt-token",
      },
    });
    fetchSpy.mockRestore();
  });

  it("displays HTTP 403 status cleanly when access is denied", async () => {
    initKeycloak.mockResolvedValue(true);
    keycloak.loadUserInfo.mockResolvedValue({ name: "Julio" });
    keycloak.updateToken.mockResolvedValue(false);

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 403,
      statusText: "Forbidden",
    });

    render(<App />);
    await screen.findByText(/Welcome Julio!/i);

    await userEvent.click(screen.getByRole("button", { name: "Call cocinera" }));

    await waitFor(() => {
      expect(screen.getByTestId("api-response")).toHaveTextContent(
        "HTTP 403 Forbidden from cocinera"
      );
    });
    fetchSpy.mockRestore();
  });
});
