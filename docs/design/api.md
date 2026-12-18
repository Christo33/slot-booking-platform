# P03-02 • API contract for review

[OpenAPI 3.0.3](openapi.yaml) is a design artifact. No routes deployed. The following restrictions narrow schema-valid inputs. Use [V1.0 policy](../requirements/business-rules.md) and [command protocol](transactions.md).

## Authorization matrix

Every operation names a policy in x-authorization. Default deny. The tenant in the path selects a candidate scope only. Enforce active status, authenticated membership, actor ownership and current assignment at read and commit. Apply BR12 restrictions before any permission below. An exception requires specific authority, recorded reason and immutable audit. Separate customer and staff projections.

| Policy | Allowed authority | Required denial case |
|---|---|---|
| public | Minimal live/ready probes, challenge creation and guest proof only | No diagnostics, enumeration or link-purpose challenge redemption as guest |
| identity | Valid registered access token for the slot-api audience | No roles, tenant information, email or authorization grant |
| guest | Verified opaque guest credential scoped to its configured tenant and absolute session deadline | Deny expired, revoked, registered or wrong-tenant credentials. No membership or roles |
| account | Authenticated registered account and fresh matching link proof | No guest, contact-only merge or conflicting identity |
| reader | Scoped verified customer or permitted staff | No other tenant, unpublished service or private customer detail |
| owner | Registered customer or verified guest acting on their own records | No history enumeration, guest admin grant or mandatory-notice opt-out |
| participant | Owner or currently assigned service staff for operational fields | No unassigned provider or unrelated admin |
| actor | Original authorized actor with matching operation scope | No key-only lookup or stale guest session |
| byAction | Owner confirms own hold, cancels or withdraws. Assigned staff check in, call, start, complete, record absence or resolve permitted cancellation | No customer completion, early no-show, ordinary in-service cancel or transition after expiry |
| scheduler | Assigned provider or authorized tenant administrator | No assignment bypass or conflicting reduction. Partition changes require administrator |
| catalogWriter | Authorized provider within assignment or delegated tenant administrator | No self-grant, cross-location edit or expansion while suspended |
| tenantAdmin | Scoped tenant configuration grant within BR bounds | No platform roles, privilege escalation or security ceiling changes |
| platform | Explicit platform operator on designated tenant | No implicit customer-data access or automatic deletion |
| interactive | Authenticated customer explicitly reviewing a pending intent | No tool self-approval, modified payload or reused consent |
| callback | Authenticated provider message for an existing delivery | No arbitrary tenant, replay or state regression |

## Wire behavior

- HTTPS only. Bearer means verified OIDC access token or restricted guest session, never both. Bind challenges to verified destination, purpose and tenant. Never log OTP, authorization headers, operation keys or raw contact data. Browser cookie transport requires separate CSRF review. Require layered abuse controls even on challenge failure. BR03, BR11 and BR15 limits apply alongside reviewed endpoint quotas under NFR04.
- Server emits a correlation UUID on every response. Errors contain code, correlationId and retryable only. Invalid syntax 400, authentication 401, forbidden 403, hidden/missing object 404, capacity/state or changed intent 409, expired operation 410, stale If-Match 412, policy or interval error 422, missing precondition 428, throttled 429 with Retry-After, unavailable or uncertain 503. No false success on timeout. Live checks process health. Ready checks required initialized dependencies with bounded deadlines and returns 503 when draining or unavailable.
- Use the scoped Idempotency-Key UUID as operation identity with action equal to operationId. Reconcile after disconnect through the operation route with the same actor, action and key. BR17 replay returns the original response within the window. Reconciliation returns minimal outcome without executing. A missing record never proves no commit. OTP consumption and callback event identity use their own single-use protocols.
- If-Match is the quoted current revision from the relevant resource or collection. Return ETag on versioned responses. Reject stale scheduleVersion even if cache still advertises availability. Validate requested resources against every service requirement. Compute duration and units from authority. Timestamps carry explicit RFC 3339 offsets. Check BR02 gap/fold and alignment, original location zone and BR01 horizon. Only the approved provider change may accompany a move.
- Timed direct example: obtain eligible window, submit book with duration, location, complete resource set, start and schedule revision. A committed reply identifies one confirmed booking. For held state expose expiresAt. Queue join returns waiting and a session token number with no promised start. Reject queue holds. Do not infer state from absent optional fields.
- Agent calls propagate delegated identity and the normal command key. X-Action-Approval is mandatory for every delegated mutation and never substitutes for authorization. Verify server-derived intent digest including exact target, normalized payload and scope. BR15 permits only its explicit actions. Issuing consent is interactive only. Callback adapters must verify provider-specific signature over original bytes, timestamp, replay identity and endpoint ownership before normalizing delivery state. Disable until provider-specific contracts pass review.
- History uses descending (created_at,id) keyset order. Snapshot cursor binds actor, tenant, filter, sort and last key with integrity protection. Reject modified cursors. Omit nextCursor on exhaustion. Expose bounded pages and request sizes after workload review. Disable new client actions on unsupported versions. Evolve v1 additively with tolerant response readers, strict write schemas and contract tests against supported mobile releases. Breaking changes require parallel major routes and reviewed retirement.
- Verify AT01–AT12, AT15 and AT18 with valid and denied cases per operation. Exact provider callbacks, catalog requirement editing, recurring hours, recovery administration, retention workflows, pagination limits and permission sign-off remain review items. Do not expose incomplete workflows.
