# Business rules decision backlog
Confirmed: single/multi tenant, fixed/variable duration, configurable capacity, timed/queue booking, instant confirmation, single/multiple resources, registered/guest, direct/hold, cancel/reschedule, controlled AI. No payments or medical records. All choices below remain open unless explicitly approved; proposed defaults are not binding.
| ID | Decision | Required acceptance case |
|---|---|---|
| BR01 | Minimum notice and maximum booking horizon (30 days proposed) | Boundary times accepted/rejected consistently |
| BR02 | Time alignment (5 min proposed), timezone/DST | Ambiguous/nonexistent local times handled explicitly |
| BR03 | Hold TTL (5 min proposed), queue holds | Expired hold cannot confirm; release once |
| BR04 | Cancellation deadline and actors | Unauthorized/late request denied |
| BR05 | Reschedule restrictions and attempts | Failure preserves original reservation |
| BR06 | No-show grace period and completion actor | Valid state transitions only |
| BR07 | Provider leave, resource downtime and reassignment | Existing bookings protected or explicitly resolved |
| BR08 | Recurring schedules, holidays, exceptions | Precedence and overlap tests |
| BR09 | Customer simultaneous appointments | Explicit overlap policy |
| BR10 | Queue FIFO/priority, admission and timed capacity sharing | No over-allocation under mixed workload |
| BR11 | Guest verification, linking and abuse limits | Verified identity; no phone-only linking |
| BR12 | Tenant suspension/reactivation/deletion | Access and retention policy enforced |
| BR13 | Capacity reduction and schedule changes | No reduction below committed usage without approved resolution |
| BR14 | Notification preferences, mandatory notices and reminders | Cancelled/rescheduled reminder suppressed |
| BR15 | AI confirmation scope and expiry | Exact authorized mutation only |
| BR16 | Retention, export, deletion and audit access | Approved privacy lifecycle |
P01 resolves affected rules with owner approval; record decision, rationale, effective date and requirement/test mapping. Do not invent defaults in code. Independent planning may continue while unrelated decisions are open.
