# P04-01 • Product review draft

Open the [responsive wireframes](wireframes.html) locally with [shared CSS tokens](tokens.css). These static review artifacts contain no availability, account or reservation data. The [business baseline](../requirements/business-rules.md) controls actions. No UI approval is implied.

## Journeys

| Persona | Entry and primary path | Alternatives and recovery |
|---|---|---|
| Registered customer | Authenticate → select tenant, service, location, duration and local date → list eligible times → review resource set, zone, deadline and terms → explicitly confirm → show committed reference and history | Direct or timed hold. Display server expiry and announce meaningful warnings without per-second announcements. After expiry preserve search criteria and refresh. A failed move preserves the original. Show old and new terms side by side and require substitution consent. |
| Guest | Choose guest access → request scoped OTP → enter code → return to selected intent after fresh eligibility check | Generic challenge response, paste support, cooldown and expiry. Reverify after session expiry before lookup. Linking requires authenticated account and fresh proof. |
| Queue customer | Review no-guarantee notice → confirm join → recover session and token → follow call or withdraw before service | No hold or queue borrowing. Display missed-call grace and explicit missed, expired and closed outcomes. Never promise a service time or silently rejoin. |
| Provider | Select assigned resource → inspect day and queue partitions → check in or call → start → complete | Flag potential no-show for staff decision. Review downtime impact and record reason. Require authorized resolution for interruption. Hide unrelated customers. |
| Tenant administrator | Verify tenant and grant → compare versioned settings and effective date → review conflicts → save with reason → inspect audit reference | Block unsafe capacity reductions. Refresh on revision conflict. Platform suspension, deletion and security ceilings are separate authorities. |
| Assisted customer | Review read results → see exact proposed action and affected tenant, time and resources → explicitly approve once → verify authoritative outcome | Changes or expiry require fresh consent. Offer equivalent ordinary controls on outage or budget exhaustion. |
| Notice recipient | Open verified deep link → authenticate → check current appointment version → view preferences | Suppress stale actions and distinguish mandatory notices. Never show sensitive details in lock-screen text. |

## State and accessibility contract

| State | Required presentation and action |
|---|---|
| Loading | Preserve headings and previous values, mark region busy and suppress repeat submission. Announce completion once. |
| Empty | Distinguish no eligible times, empty history and no assignment. Offer change date, clear filter or authorized help. |
| Invalid or ambiguous time | Identify field and reason inline and in linked summary. Present both offsets for a fold. Explain gaps without silently moving a visit. |
| Denied or suspended | Avoid disclosing hidden records. Offer only eligible resolution, reauthentication or contact actions. |
| Conflict | Explain what changed, refresh affected data, preserve non-sensitive inputs and require renewed review. |
| Offline or uncertain | Mark cached reads stale. Do not queue blind writes. Persist the operation identity securely and reconcile before another intent. Never display success from a timeout. |
| Success | Announce the definitive outcome, local date, zone, next action and reference. Distinguish held, confirmed and admitted. |

Use the same reading and focus order at all sizes. At 46rem and below stack panels and replace dense grids with labeled lists. Native equivalents use logical units, scalable text, platform accessibility roles and safe-area insets. Map the four-pixel spacing unit, 12px radius and 44px minimum target to scalable platform equivalents. Use semantic theme roles, no color-only states. Provide keyboard and list alternatives to date grids, visible focus, focus return after dialogs, accessible error summaries, reduced motion and no forced orientation. Preserve layout at increased text size. Verify WCAG 2.2 AA manually and automatically following [AT16 methodology](../testing/performance-protocol.md). English and Malayalam remain test candidates. Device, assistive technology, field performance and owner acceptance remain outstanding.
