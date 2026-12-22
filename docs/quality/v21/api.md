# API review queue

These 144 of 422 OpenAPI operations had no direct IT text match in the snapshot. The scan looked for the operation ID or literal path in IT.java files. Generated clients, query strings and constructed paths may hide real tests. A text match can also be a mock. Resolve aliases first, then link the test or record the missing assertion in [the coverage issue](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3015). Prioritize writes, authorization and cross-tenant access.

For each item check the success result, denied role, persisted state and absence of side effects on failure. Paths below are relative to the API specification, without gateway prefixes.

## ORISO-AgencyService · 1f7c122f8c86

- [ ] `GET /agencyadmin` · `getRoot` · `api/agencyadminservice.yaml:8`
- [ ] `GET /agencyadmin/agencies/{agencyId}/matching` · `getAgencyMatchingCriteria` · `api/agencyadminservice.yaml:124`
- [ ] `PUT /agencyadmin/agencies/{agencyId}/matching` · `updateAgencyMatchingCriteria` · `api/agencyadminservice.yaml:154`
- [ ] `GET /agencyadmin/agencies/case-sharing-changes` · `getAgencyCaseSharingChanges` · `api/agencyadminservice.yaml:408`
- [ ] `GET /agencyadmin/agencies/{agencyId}/topics/{topicId}/dpp` · `getDepartmentDataProtection` · `api/agencyadminservice.yaml:637`
- [ ] `PUT /agencyadmin/agencies/{agencyId}/topics/{topicId}/dpp` · `publishDepartmentDataProtection` · `api/agencyadminservice.yaml:677`
- [ ] `DELETE /agencyadmin/agencies/{agencyId}/topics/{topicId}/dpp/draft` · `discardDepartmentDataProtectionDraft` · `api/agencyadminservice.yaml:725`
- [ ] `PUT /agencyadmin/legaltexts/{legalTextId}` · `updateLegalText` · `api/agencyadminservice.yaml:825`
- [ ] `PUT /agencyadmin/agencies/{agencyId}/topics/{topicId}/legaltext-assignment` · `assignDepartmentLegalText` · `api/agencyadminservice.yaml:867`
- [ ] `GET /agencyadmin/agencies/{agencyId}/topics/{topicId}/legal-versions` · `getDepartmentLegalTextVersions` · `api/agencyadminservice.yaml:913`
- [ ] `POST /agencyadmin/agencies/{agencyId}/legal-drafts/{kind}/publish` · `publishAgencyLegalDraft` · `api/agencyadminservice.yaml:1069`
- [ ] `GET /agencyadmin/agencies/{agencyId}/legal-proposals/{proposalId}` · `getAgencyLegalProposal` · `api/agencyadminservice.yaml:1246`
- [ ] `POST /agencyadmin/agencies/{agencyId}/legal-proposals/{proposalId}/dismiss` · `dismissAgencyLegalProposal` · `api/agencyadminservice.yaml:1282`
- [ ] `POST /agencyadmin/agencies/{agencyId}/legal-proposals/{proposalId}/adopt` · `adoptAgencyLegalProposal` · `api/agencyadminservice.yaml:1328`
- [ ] `GET /agencyadmin/agencies/{agencyId}/legal-draft-archives` · `getAgencyLegalDraftArchives` · `api/agencyadminservice.yaml:1379`
- [ ] `GET /agencyadmin/agencies/{agencyId}/legal-draft-archives/{archiveId}` · `getAgencyLegalDraftArchive` · `api/agencyadminservice.yaml:1417`
- [ ] `GET /agencyadmin/agencies/{agencyId}/legal-versions` · `getAgencyLegalTextVersions` · `api/agencyadminservice.yaml:1453`
- [ ] `GET /agencyadmin/legal-versions/{versionId}` · `getLegalTextVersion` · `api/agencyadminservice.yaml:1499`
- [ ] `GET /agencyadmin/agencies/{agencyId}/topics/{topicId}/imprint` · `getDepartmentImprint` · `api/agencyadminservice.yaml:1535`
- [ ] `PUT /agencyadmin/agencies/{agencyId}/topics/{topicId}/imprint` · `publishDepartmentImprint` · `api/agencyadminservice.yaml:1575`
- [ ] `DELETE /agencyadmin/agencies/{agencyId}/topics/{topicId}/imprint/draft` · `discardDepartmentImprintDraft` · `api/agencyadminservice.yaml:1623`
- [ ] `GET /agencies/consultingtype/{consultingTypeId}` · `getAgenciesByConsultingType` · `api/agencyservice.yaml:251`

## ORISO-ConsultingTypeService · 255878e7bec8

- [ ] `GET /consultingtypeadmin` · `getRoot` · `api/consultingtypeadminservice.yml:8`
- [ ] `GET /consultingtypeadmin/consultingtypes` · `getConsultingTypes` · `api/consultingtypeadminservice.yml:21`
- [ ] `GET /consultingtypes/{consultingTypeId}/basic` · `getBasicConsultingTypeById` · `api/consultingtypeservice.yml:27`
- [ ] `GET /consultingtypes/{consultingTypeId}/extended` · `getExtendedConsultingTypeById` · `api/consultingtypeservice.yml:53`
- [ ] `GET /consultingtypes/byslug/{slug}/full` · `getFullConsultingTypeBySlug` · `api/consultingtypeservice.yml:105`
- [ ] `GET /consultingtypes/bytenant/{tenantId}/full` · `getFullConsultingTypeByTenantId` · `api/consultingtypeservice.yml:131`
- [ ] `GET /consultingtypes/groups` · `getConsultingTypeGroups` · `api/consultingtypeservice.yml:157`

## ORISO-TenantService · 94d67fa6fb21

- [ ] `POST /tenant/{tenantId}/internal/system-email-deliveries` · `deliverTenantSystemEmail` · `api/internal-system-email.yaml:10`
- [ ] `GET /tenantadmin/{id}/legal-proposals` · `getTenantLegalProposals` · `api/tenantservice.yaml:349`
- [ ] `POST /tenantadmin/{id}/legal-proposals/{proposalId}/dismiss` · `dismissTenantLegalProposal` · `api/tenantservice.yaml:378`
- [ ] `POST /tenantadmin/{id}/legal-proposals/{proposalId}/adopt` · `adoptTenantLegalProposal` · `api/tenantservice.yaml:396`
- [ ] `GET /tenantadmin/{id}/legal-draft-archives` · `getTenantLegalDraftArchives` · `api/tenantservice.yaml:418`
- [ ] `GET /tenantadmin/{id}/legal-versions` · `getTenantLegalTextVersions` · `api/tenantservice.yaml:443`
- [ ] `POST /tenantadmin/translate` · `translate` · `api/tenantservice.yaml:668`
- [ ] `POST /tenant/translate/group-chat-author-content` · `translateGroupChatAuthorContent` · `api/tenantservice.yaml:719`
- [ ] `PUT /tenantadmin/{id}/approval` · `updateTenantPlatformApproval` · `api/tenantservice.yaml:761`
- [ ] `PUT /tenantadmin/{id}/status` · `updateTenantOperationalStatus` · `api/tenantservice.yaml:788`
- [ ] `GET /tenant/public/single` · `getRestrictedSingleTenancyTenantData` · `api/tenantservice.yaml:1314`
- [ ] `GET /tenant/access` · `canAccessTenant` · `api/tenantservice.yaml:1357`
- [ ] `POST /tenant/public/dpa/forward` · `createPublicDpaForwardInvite` · `api/tenantservice.yaml:1541`

## ORISO-UserService · 19e8966929cc

- [ ] `POST /internal/matrixrtc/media-access` · `checkMediaInactivityAdmission` · `api/account-inactivity.yaml:13`
- [ ] `GET /users/account-inactivity` · `getOwnAccountInactivity` · `api/account-inactivity.yaml:33`
- [ ] `POST /users/account-inactivity/activity` · `confirmPersonalActivity` · `api/account-inactivity.yaml:45`
- [ ] `GET /users/account-inactivity/access` · `checkInactivityAccess` · `api/account-inactivity.yaml:55`
- [ ] `GET /useradmin/account-inactivity/inventory` · `reportInactivityInventory` · `api/account-inactivity.yaml:68`
- [ ] `GET /useradmin/account-inactivity/candidates` · `reportInactivityCandidates` · `api/account-inactivity.yaml:87`
- [ ] `GET /useradmin/account-inactivity/{identityId}` · `getAccountInactivityReport` · `api/account-inactivity.yaml:117`
- [ ] `POST /useradmin/account-inactivity/{identityId}/reactivate` · `reactivateInactiveAccount` · `api/account-inactivity.yaml:137`
- [ ] `GET /users/calendar/colleagues/{consultantId}/entries` · `getCalendarColleagueEntries` · `api/calendar.yaml:67`
- [ ] `PUT /users/calendar/blockers/{blockerId}` · `moveCalendarBlocker` · `api/calendar.yaml:133`
- [ ] `DELETE /users/calendar/blockers/{blockerId}` · `deleteCalendarBlocker` · `api/calendar.yaml:163`
- [ ] `DELETE /users/calendar/consultation-hours/once/{onceId}` · `deleteCalendarConsultationOnce` · `api/calendar.yaml:453`
- [ ] `PUT /users/calendar/working-hours/exceptions/{date}` · `setCalendarWorkingDayException` · `api/calendar.yaml:473`
- [ ] `DELETE /users/calendar/working-hours/exceptions/{date}` · `deleteCalendarWorkingDayException` · `api/calendar.yaml:509`
- [ ] `DELETE /users/calendar/proposals/{proposalId}` · `withdrawCalendarMoveProposal` · `api/calendar.yaml:584`
- [ ] `POST /users/calendar/proposals/{proposalId}/accept` · `acceptCalendarMoveProposal` · `api/calendar.yaml:605`
- [ ] `POST /users/calendar/proposals/{proposalId}/decline` · `declineCalendarMoveProposal` · `api/calendar.yaml:637`
- [ ] `PUT /users/calendar/colleague-appointments/{appointmentId}` · `updateCalendarColleagueAppointment` · `api/calendar.yaml:691`
- [ ] `DELETE /users/calendar/colleague-appointments/{appointmentId}` · `cancelCalendarColleagueAppointment` · `api/calendar.yaml:723`
- [ ] `POST /users/calendar/colleague-appointments/{appointmentId}/accept` · `acceptCalendarColleagueAppointment` · `api/calendar.yaml:743`
- [ ] `POST /users/calendar/colleague-appointments/{appointmentId}/decline` · `declineCalendarColleagueAppointment` · `api/calendar.yaml:769`
- [ ] `GET /users/calendar/group-appointments/availability` · `calendarRoomAvailability` · `api/calendar.yaml:818`
- [ ] `PUT /users/calendar/group-appointments/{appointmentId}` · `updateCalendarGroupAppointment` · `api/calendar.yaml:834`
- [ ] `DELETE /users/calendar/group-appointments/{appointmentId}` · `cancelCalendarGroupAppointment` · `api/calendar.yaml:861`
- [ ] `POST /users/calendar/group-appointments/{appointmentId}/accept` · `acceptCalendarGroupAppointment` · `api/calendar.yaml:891`
- [ ] `POST /users/calendar/group-appointments/{appointmentId}/decline` · `declineCalendarGroupAppointment` · `api/calendar.yaml:913`
- [ ] `POST /users/calendar/group-appointments/{appointmentId}/join` · `joinCalendarGroupAppointment` · `api/calendar.yaml:931`
- [ ] `GET /conversations/consultants/enquiries/registered` · `getRegisteredEnquiries` · `api/conversationservice.yaml:8`
- [ ] `GET /conversations/consultants/enquiries/anonymous` · `getAnonymousEnquiries` · `api/conversationservice.yaml:47`
- [ ] `GET /conversations/consultants/mymessages/archive` · `getArchivedSessions` · `api/conversationservice.yaml:86`
- [ ] `GET /conversations/consultants/teamsessions/archive` · `getArchivedTeamSessions` · `api/conversationservice.yaml:125`
- [ ] `GET /users/sessions/{sessionId}/appointments` · `getSessionAppointments` · `api/sessionappointments.yaml:8`
- [ ] `POST /users/sessions/{sessionId}/appointments` · `createSessionAppointment` · `api/sessionappointments.yaml:33`
- [ ] `GET /users/sessions/{sessionId}/appointments/summary` · `getSessionAppointmentSummary` · `api/sessionappointments.yaml:66`
- [ ] `PUT /users/sessions/{sessionId}/appointments/{appointmentId}` · `rescheduleSessionAppointment` · `api/sessionappointments.yaml:92`
- [ ] `POST /users/sessions/{sessionId}/appointments/{appointmentId}/cancel` · `cancelSessionAppointment` · `api/sessionappointments.yaml:128`
- [ ] `GET /users/sessions/{sessionId}/appointment-slots` · `getSessionAppointmentSlots` · `api/sessionappointments.yaml:154`
- [ ] `POST /users/sessions/{sessionId}/appointment-slots/booking` · `bookSessionAppointmentSlot` · `api/sessionappointments.yaml:211`
- [ ] `POST /users/sessions/{sessionId}/appointments/{appointmentId}/confirm` · `confirmSessionAppointment` · `api/sessionappointments.yaml:259`
- [ ] `POST /users/sessions/{sessionId}/appointments/{appointmentId}/decline` · `declineSessionAppointment` · `api/sessionappointments.yaml:297`
- [ ] `POST /users/sessions/{sessionId}/appointments/{appointmentId}/expiry-notice` · `claimSessionAppointmentExpiryNotice` · `api/sessionappointments.yaml:332`
- [ ] `GET /users/sessions/{sessionId}/appointments/{appointmentId}/reminder` · `getPersonalReminder` · `api/sessionappointments.yaml:382`
- [ ] `PUT /users/sessions/{sessionId}/appointments/{appointmentId}/reminder` · `putPersonalReminder` · `api/sessionappointments.yaml:403`
- [ ] `DELETE /users/sessions/{sessionId}/appointments/{appointmentId}/reminder` · `deletePersonalReminder` · `api/sessionappointments.yaml:428`
- [ ] `GET /useradmin/accounts/{accountId}/status` · `getManagedAccountStatus` · `api/useradmin-account-status.yaml:20`
- [ ] `PUT /useradmin/accounts/{accountId}/status` · `updateManagedAccountStatus` · `api/useradmin-account-status.yaml:31`
- [ ] `GET /useradmin/consultants/{consultantId}/picture` · `getConsultantPicture` · `api/useradmin-consultant-picture.yaml:25`
- [ ] `PUT /useradmin/consultants/{consultantId}/picture` · `putConsultantPicture` · `api/useradmin-consultant-picture.yaml:38`
- [ ] `DELETE /useradmin/consultants/{consultantId}/picture` · `deleteConsultantPicture` · `api/useradmin-consultant-picture.yaml:63`
- [ ] `GET /useradmin/consultants/{consultantId}/picture/visibility` · `getConsultantPictureVisibility` · `api/useradmin-consultant-picture.yaml:78`
- [ ] `PUT /useradmin/consultants/{consultantId}/picture/visibility` · `putConsultantPictureVisibility` · `api/useradmin-consultant-picture.yaml:90`
- [ ] `GET /users/consultants/{consultantId}/picture` · `getPublishedConsultantPicture` · `api/useradmin-consultant-picture.yaml:114`
- [ ] `PUT /users/account-invites/{token}/onboarding/picture` · `putOnboardingConsultantPicture` · `api/useradmin-consultant-picture.yaml:135`
- [ ] `PUT /users/account-invites/{token}/onboarding/picture/visibility` · `putOnboardingConsultantPictureVisibility` · `api/useradmin-consultant-picture.yaml:167`
- [ ] `POST /useradmin/identity-observations` · `observeIdentityOccupancy` · `api/useradminservice.yaml:11`
- [ ] `POST /useradmin/consultants/{consultantId}/chat-identity` · `repairConsultantChatIdentity` · `api/useradminservice.yaml:285`
- [ ] `GET /useradmin/tenants/{tenantId}/contactperson/candidates` · `getTenantContactPersonCandidates` · `api/useradminservice.yaml:763`
- [ ] `GET /useradmin/askers/{askerId}` · `getAsker` · `api/useradminservice.yaml:878`
- [ ] `GET /useradmin/report` · `generateViolationReport` · `api/useradminservice.yaml:939`
- [ ] `GET /useradmin/agencies/{agencyId}/consultants` · `getAgencyConsultants` · `api/useradminservice.yaml:960`
- [ ] `DELETE /useradmin/consultants/{consultantId}/agencies/{agencyId}` · `deleteConsultantAgency` · `api/useradminservice.yaml:1081`
- [ ] `GET /useradmin/agencyadmins/{adminId}/agencies` · `getAdminAgencies` · `api/useradminservice.yaml:1391`
- [ ] `POST /useradmin/agencyadmins/{adminId}/agencies` · `createAdminAgencyRelation` · `api/useradminservice.yaml:1424`
- [ ] `GET /useradmin/tenantadmins/login-emails` · `getTenantAdminLoginEmails` · `api/useradminservice.yaml:1578`
- [ ] `DELETE /useradmin/account-invites/{inviteId}` · `deleteAccountInvite` · `api/useradminservice.yaml:2056`
- [ ] `POST /useradmin/account-invites/{inviteId}/revoke` · `revokeAccountInvite` · `api/useradminservice.yaml:2076`
- [ ] `PUT /useradmin/account-invites/{inviteId}/topic-permission` · `updateAccountInviteTopicPermission` · `api/useradminservice.yaml:2098`
- [ ] `POST /useradmin/account-invites/{inviteId}/waive-two-factor` · `waiveAccountInviteTwoFactor` · `api/useradminservice.yaml:2242`
- [ ] `POST /useradmin/accounts/{identityId}/setup-link` · `reissueExistingAccountSetup` · `api/useradminservice.yaml:2325`
- [ ] `PUT /useradmin/list-preferences/sorts/{tab}` · `putOwnAdminListSort` · `api/useradminservice.yaml:2461`
- [ ] `POST /users/identity-suggestions` · `suggestGuestIdentities` · `api/userservice.yaml:11`
- [ ] `GET /users/chat/{chatId}/invite-context` · `getGroupInviteContext` · `api/userservice.yaml:67`
- [ ] `PUT /users/chat/{chatId}/waiting` · `waitInGroupChat` · `api/userservice.yaml:424`
- [ ] `GET /users/temporary-account` · `getOwnTemporaryAccount` · `api/userservice.yaml:502`
- [ ] `PUT /users/temporary-account/message-retention` · `decideTemporaryAccountMessageRetention` · `api/userservice.yaml:517`
- [ ] `GET /users/sessions/{sessionId}/enquiry/permission` · `checkEnquiryPermission` · `api/userservice.yaml:816`
- [ ] `PUT /users/sessions/{sessionId}/data` · `updateSessionData` · `api/userservice.yaml:906`
- [ ] `PUT /users/sessions/{sessionId}/consent` · `recordSessionConsent` · `api/userservice.yaml:1176`
- [ ] `PUT /users/consultants/absences` · `updateAbsence` · `api/userservice.yaml:1282`
- [ ] `PUT /users/mobiletoken` · `updateMobileToken` · `api/userservice.yaml:1472`
- [ ] `POST /users/consultants/import` · `importConsultants` · `api/userservice.yaml:1580`
- [ ] `POST /users/messages/key` · `updateKey` · `api/userservice.yaml:1914`
- [ ] `GET /users/chat/internal-subset/recipients` · `listInternalSubsetChatRecipients` · `api/userservice.yaml:2176`
- [ ] `GET /users/chat/internal-subset/{chatId}/recipients` · `listInternalChatInvitationRecipients` · `api/userservice.yaml:2282`
- [ ] `POST /users/chat/internal-subset/{chatId}/participants` · `inviteInternalChatParticipant` · `api/userservice.yaml:2323`
- [ ] `PUT /users/chat/{chatId}/verify` · `verifyCanModerateChat` · `api/userservice.yaml:2720`
- [ ] `GET /users/sessions/{sessionId}/case-handover/consent-preference` · `getCaseHandoverConsentPreference` · `api/userservice.yaml:3021`
- [ ] `PUT /users/sessions/{sessionId}/case-handover/consent-preference` · `updateCaseHandoverConsentPreference` · `api/userservice.yaml:3050`
- [ ] `GET /users/sessions/{sessionId}/case-handover/{requestId}` · `getCaseHandoverRequestStatus` · `api/userservice.yaml:3088`
- [ ] `POST /users/sessions/{sessionId}/case-handover/{requestId}/client-consent` · `decideCaseHandoverClientConsent` · `api/userservice.yaml:3225`
- [ ] `PUT /users/sessions/{sessionId}/supervisors/{supervisorId}/return` · `answerSupervisorReturn` · `api/userservice.yaml:3289`
- [ ] `PUT /users/sessions/{sessionId}/supervisors/{supervisorId}` · `replaceSessionSupervisor` · `api/userservice.yaml:3312`
- [ ] `POST /users/sessions/{sessionId}/case-handover/reclaim` · `reclaimCaseHandover` · `api/userservice.yaml:3378`
- [ ] `PUT /users/chat-series/{seriesId}/occurrences/override` · `overrideChatSeriesOccurrence` · `api/userservice.yaml:3649`
- [ ] `PUT /users/chat-series/{seriesId}/participants/{consultantId}/role` · `changeChatSeriesParticipantRole` · `api/userservice.yaml:3670`
- [ ] `POST /users/chat-series/{seriesId}/moderator-power` · `repairChatSeriesModeratorPower` · `api/userservice.yaml:3694`
- [ ] `GET /users/chat-series/consultants` · `getChatSeriesConsultants` · `api/userservice.yaml:3714`
- [ ] `DELETE /users/chat-series/{seriesId}/participants/{consultantId}` · `removeChatSeriesParticipant` · `api/userservice.yaml:3732`
- [ ] `POST /users/chat-series/{seriesId}/transfer-ownership` · `transferChatSeriesOwnership` · `api/userservice.yaml:3752`
- [ ] `GET /users/admin/service-notices/drafts/{campaignKey}/preview` · `previewServiceNoticeDraft` · `api/userservice.yaml:3825`
- [ ] `GET /users/admin/service-notices/drafts/{campaignKey}/dry-run` · `dryRunServiceNoticeDraft` · `api/userservice.yaml:3854`
- [ ] `POST /users/admin/service-notices/drafts/{campaignKey}/confirm` · `confirmServiceNoticeDraft` · `api/userservice.yaml:3881`
