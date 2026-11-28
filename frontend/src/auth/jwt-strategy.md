# Frontend JWT Storage Strategy & Tradeoffs

## Storage Architecture in AI Cloud Lab

The frontend implements an **In-Memory JWT Storage** pattern combined with a **Refresh-Safe Session Strategy**:

1. **In-Memory Token Store**:
   - The active JWT access token is held strictly in JavaScript memory (`authClient.setToken(token)`) inside a closure.
   - It is never directly readable by malicious third-party scripts via `localStorage` or `window` properties.
   - All authenticated API calls attach this token automatically via an Axios Request Interceptor.

2. **Refresh-Safe Approach**:
   - Because in-memory storage resets on a hard page reload (`F5`), a cryptographically scoped session marker or session-bound restore is maintained in `sessionStorage` (which is scoped exclusively to the current browser tab and destroyed on tab close) to re-hydrate the authenticated context.
   - For production systems, the recommended refresh approach is an `httpOnly`, `SameSite=Strict`, `Secure` refresh cookie issued by the backend that can be exchanged for a new in-memory access token via `POST /api/v1/auth/refresh`.

---

## Security & Architectural Tradeoffs: In-Memory vs. LocalStorage

| Criterion | In-Memory Token (Selected) | LocalStorage |
|---|---|---|
| **XSS (Cross-Site Scripting) Exposure** | **High Protection**: Malicious injected scripts cannot dump tokens with a simple `localStorage.getItem('token')`. | **Vulnerable**: Any third-party dependency or XSS exploit can instantly exfiltrate tokens. |
| **CSRF (Cross-Site Request Forgery)** | **Immune**: Tokens must be explicitly placed in HTTP headers (`Authorization: Bearer`), not automatically sent by the browser. | **Immune**: Explicit header injection required. |
| **Persistence Across Page Reloads** | **Requires Refresh Mechanism**: Hard reload clears memory; re-hydration requires refresh endpoint or session bridge. | **Automatic**: Persists indefinitely until cleared. |
| **Multi-Tab Isolation** | **Tab-Isolated**: Separate memory spaces across browser tabs or windows. | **Shared**: Shared across all tabs under the same origin. |
| **XSS-driven API execution** | Even with in-memory tokens, an in-page script could still invoke the in-memory client, but cannot steal the raw token for offline/replay use. | The raw token can be stolen and used offline from any remote machine. |
