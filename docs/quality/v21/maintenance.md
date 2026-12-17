# Maintenance review

## Remove noise safely

- [ ] Remove commented debug statements and obvious restatements first. Preserve licensing, directives, migration constraints, security rationale and explanations of non-obvious ordering. Keep the diff separate from behavior changes where possible.
- [ ] For SessionToConsultantVerifierTest and TenantFacadeAuthorisationServiceTest, inspect the commented permission stubs. Demonstrate that changing the role changes the outcome before removing a setup line.
- [ ] For apparently unused exports check package consumers, route registration, reflection, migrations and runtime configuration. Record the last caller and the replacement. Treat age and file size only as review signals.

## Two seams worth testing

### UserService support room recovery

SupportRoomService currently coordinates alias lookup, nonce verification and recovery after a lost response. MatrixSynapseService exposes several lower-level steps. Put the create-or-recover decision behind one adapter operation. Keep reservation, expiry, activation and binding in the domain service.

- [ ] Lose the response after room creation. Retry and prove there is one create request and one verified room.
- [ ] Reject a mismatched nonce, missing moderation or unknown encryption. No activation on an unverified room.
- [ ] Check against isolated Synapse, migrate callers and only then remove redundant delegation.

### Frontend recovery in two tabs

The pendingRecoveryKeyStore wrapper already owns most of the lock lifecycle. Check external consumers of beginRecoverySetup, refreshRecoverySetup and endRecoverySetup before making the primitives private.

- [ ] Two tabs for one account cannot run setup concurrently. A different account proceeds independently.
- [ ] A stale owner cannot release a replacement lock. A failed operation allows retry.
- [ ] Preserve key storage and expiry semantics. Exercise the public operation and compare caller responsibilities before and after.

For examples of narrow interfaces that hide multiple rules, see draftCryptographyWindow in Frontend and the token-service rate limiter in Livekit. A successful refactor removes decisions from callers while keeping these guarantees observable.
