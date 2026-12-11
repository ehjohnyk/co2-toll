# CO₂ Toll — offline candidate and release blockers

The base security PR removed an unused database pool. This follow-on removes
runtime dependencies and all outbound routing and database I/O from the
prototype. The browser and API share a loopback origin, use submitted numeric
waypoints, and expose only a geometric demo, not a road route or toll quote.
It does not establish a safe production rollout, a real tariff source or
country segmentation.

## Credential incident procedure (owner/operator only)

Treat the historical embedded credential as exposed. Never use it to test
validity, copy it into evidence, or replay it to any service. Record only the
repository, affected revision/path, time window, secret reference if independently
verified, and owners. Removing it from the current tree does not invalidate
it or undo historical exposure.

1. Identify the affected database principal, environment, dependent services,
   and current approved secret-manager entry from inventory, not by using the
   exposed material. Preserve redacted access/usage evidence and timestamps.
2. Coordinate with the database and application owners. Under approved change
   control, use the existing secret manager to generate a replacement or a
   new least-privilege principal and bind only identified legitimate consumers.
   If isolation or compromise demands immediate revocation, follow the incident
   owner's containment procedure rather than assuming a dual-credential window.
3. Validate consumers with the replacement using documented health checks.
   Revoke the old credential, existing sessions as warranted, and monitor
   legitimate use and suspicious access. Do not roll back to the exposed secret;
   if recovery is needed, use another safe credential. Verify revocation via
   operator inventory/audit, not by attempting an old login.
4. Review historical refs, logs, artifacts and copies for exposure without
   displaying values. Any history rewrite, cleanup, service restart or
   production rotation needs separate owner approval and coordination.
5. The prototype needs no secret. If future approved functionality actually
   needs a database, inject a reference from the existing managed secret
   store into the authorized runtime. Never store a value in Git, a workflow
   file, image, browser, or test fixture. Deny startup when configuration or
   required trust is missing. This candidate does not assume which vault or
   production service is in use.

## Gate

Keep activation blocked until the incident owner records containment and
rotation/revocation, the exact candidate has independent review/CI, and
authoritative routing/tariff, classification, privacy and staging evidence
exist. No old credentials were used, tested, rotated or logged here.
