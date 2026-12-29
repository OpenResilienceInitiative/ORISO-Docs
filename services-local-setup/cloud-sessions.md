# Using ORISO services in a cloud development session

Use this checklist for each cloud environment that needs access. A successful check in one service's session only verifies that environment. Keep the shared steps here, the repository-specific build in the environment setup, and the credentials in the secret store. Helm values configure workloads in the cluster. A developer session needs its own access binding.

## Choose a development workflow

- For one service, use its repository's pinned tools and tests. Cache dependencies outside the checkout. Save the build command in the environment's installation script and the launch and readiness checks in its start instructions. Processes must be started again after a restore.
- For the local stack, follow the [workspace prerequisites](README.md#prepare-the-workspace). Run the read-only doctor first, selecting the services you need. Check the reported ports against the cloud provider's reserved ports before starting anything. Use the [runbook](ORISO-local-development-runbook.md) for startup and shutdown.
- Keep optional fixtures on demand. For an isolated mail and broker check, use a unique Compose project, loopback bindings, disposable storage and digest-pinned images. Check Mailpit readiness (HTTP 200), SMTP NOOP (250) and the AMQP handshake without sending mail. Always remove only the project you created, including on failure. Confirm its containers and network are gone.

## Verify read-only SigNoz access

1. Ask the operator for a read-only identity scoped to the intended environment. Use the same agreed secret name across approved sessions. Bind the secret from the managed store in each environment that needs it. Restrict its HTTPS destination to the approved SigNoz host. A local shell variable or signed-in browser does not provision another session.
2. In a fresh session, verify that the binding is present without displaying its value. Use the configured HTTPS proxy and keep certificate verification enabled. Never copy browser cookies, keys or telemetry into a repository, build log or snapshot.
3. Check the approved health endpoint without credentials. A successful proxy connection and HTTP 200 establish reachability only.
4. Use the approved API client with the read-only binding to query one selected service for a short interval. Check that the response is valid for the query and belongs to the expected environment. An empty result alone does not establish that the service emits telemetry. Record only the outcome. For HTTP 401 check the binding and expiry. For HTTP 403 check the destination policy and granted role.
5. Repeat after restoring a fresh session for each additional service. Record build, local readiness, network reachability and authenticated read access separately. Leave untested capabilities marked as unverified.
