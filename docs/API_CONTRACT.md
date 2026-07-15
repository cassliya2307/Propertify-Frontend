# MPVA Backend API Contract

## 1. OpenAPI Specification
The complete OpenAPI 3.0 specification has been exported to `mpva-backend-api-docs.json` on your Desktop.

## 2 & 3. Endpoint Inventory & Details

### PUT /api/v1/users/me/profile
- **Summary**: Update current user's profile
- **Tags**: Users
- **Operation ID**: updateProfile
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `UpdateProfileRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### GET /api/v1/properties/{id}
- **Summary**: Get property by ID
- **Tags**: Properties
- **Operation ID**: getProperty
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponsePropertyResponse`

### PUT /api/v1/properties/{id}
- **Summary**: Update property details
- **Tags**: Properties
- **Operation ID**: updateProperty
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `UpdatePropertyRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponsePropertyResponse`

### DELETE /api/v1/properties/{id}
- **Summary**: Soft-delete a property
- **Tags**: Properties
- **Operation ID**: deleteProperty
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### PUT /api/v1/admin/configs/{key}
- **Summary**: Update a dynamic platform parameter or configuration weight
- **Tags**: Administration
- **Operation ID**: updateConfig
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `key` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `UpdateConfigRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponsePlatformConfigResponse`

### GET /api/v1/verifications
- **Summary**: List verifications by status (officer/admin)
- **Tags**: Verification
- **Operation ID**: listByStatus
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `status` (query): Optional - Type: string
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponseVerificationResponse`

### POST /api/v1/verifications
- **Summary**: Submit a property for verification
- **Tags**: Verification
- **Operation ID**: createVerification
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateVerificationRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/survey/complete
- **Summary**: Mark survey step as completed
- **Tags**: Verification
- **Operation ID**: completeSurvey
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `StepCompletionRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/registry/complete
- **Summary**: Mark registry check step as completed
- **Tags**: Verification
- **Operation ID**: completeRegistry
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `StepCompletionRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/legal/complete
- **Summary**: Mark legal review step as completed
- **Tags**: Verification
- **Operation ID**: completeLegal
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `StepCompletionRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/fail
- **Summary**: Fail a verification
- **Tags**: Verification
- **Operation ID**: failVerification
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `OutcomeRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/escalate
- **Summary**: Escalate a verification
- **Tags**: Verification
- **Operation ID**: escalate
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `EscalationRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/complete
- **Summary**: Complete verification (approve)
- **Tags**: Verification
- **Operation ID**: completeVerification
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `OutcomeRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/verifications/{id}/assign
- **Summary**: Assign verification to an officer
- **Tags**: Verification
- **Operation ID**: assign
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `AssignOfficerRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### POST /api/v1/users/{id}/suspend
- **Summary**: Suspend a user account
- **Tags**: Users
- **Operation ID**: suspendUser
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `reason` (query): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### POST /api/v1/users/{id}/roles/{role}
- **Summary**: Assign a role to a user
- **Tags**: Users
- **Operation ID**: assignRole
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `role` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### DELETE /api/v1/users/{id}/roles/{role}
- **Summary**: Remove a role from a user
- **Tags**: Users
- **Operation ID**: removeRole
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `role` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### POST /api/v1/users/{id}/reactivate
- **Summary**: Reactivate a suspended user
- **Tags**: Users
- **Operation ID**: reactivateUser
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### POST /api/v1/trust-scores/calculate
- **Summary**: Calculate trust score for a property
- **Tags**: Trust Score
- **Operation ID**: calculate
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CalculateTrustScoreRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseTrustScoreResponse`

### POST /api/v1/surveys
- **Summary**: Schedule a survey inspection
- **Tags**: Survey
- **Operation ID**: createSurvey
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateSurveyRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseSurveyResponse`

### POST /api/v1/surveys/{id}/start
- **Summary**: Start a survey inspection
- **Tags**: Survey
- **Operation ID**: startSurvey
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseSurveyResponse`

### POST /api/v1/surveys/{id}/complete
- **Summary**: Complete a survey inspection with findings
- **Tags**: Survey
- **Operation ID**: completeSurvey_1
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `CompleteSurveyRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseSurveyResponse`

### GET /api/v1/sellers
- **Summary**: List all sellers
- **Tags**: Sellers
- **Operation ID**: getAllSellers
- **Authorization**: Bearer Authentication Required
- **Produces**: */*
- **Response DTO**: `ApiResponseListSellerResponse`

### POST /api/v1/sellers
- **Summary**: Register a new seller
- **Tags**: Sellers
- **Operation ID**: registerSeller
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateSellerRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseSellerResponse`

### POST /api/v1/reports/verification/{propertyId}
- **Summary**: Generate a verification report for a property
- **Tags**: Reports
- **Operation ID**: generateVerificationReport
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `propertyId` (path): Required - Type: string
  - `verificationId` (query): Required - Type: string
  - `ownerId` (query): Required - Type: string
- **Consumes**: application/json
- **Request Form**: {}
- **Produces**: */*
- **Response DTO**: `ApiResponseGeneratedReport`

### POST /api/v1/reports/trust-certificate/{propertyId}
- **Summary**: Generate a trust certificate for a verified property
- **Tags**: Reports
- **Operation ID**: generateTrustCertificate
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `propertyId` (path): Required - Type: string
  - `ownerId` (query): Required - Type: string
- **Consumes**: application/json
- **Request Form**: {}
- **Produces**: */*
- **Response DTO**: `ApiResponseGeneratedReport`

### POST /api/v1/reports/insurance-certificate/{policyId}
- **Summary**: Generate an insurance certificate for a policy
- **Tags**: Reports
- **Operation ID**: generateInsuranceCertificate
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `policyId` (path): Required - Type: string
  - `ownerId` (query): Required - Type: string
- **Consumes**: application/json
- **Request Form**: {}
- **Produces**: */*
- **Response DTO**: `ApiResponseGeneratedReport`

### POST /api/v1/registry-checks
- **Summary**: Initiate a registry check for a property
- **Tags**: Registry
- **Operation ID**: createCheck
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateRegistryCheckRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseRegistryCheckResponse`

### POST /api/v1/registry-checks/{id}/start
- **Summary**: Start the registry check process
- **Tags**: Registry
- **Operation ID**: startCheck
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseRegistryCheckResponse`

### POST /api/v1/registry-checks/{id}/complete
- **Summary**: Submit registry check results
- **Tags**: Registry
- **Operation ID**: completeCheck
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `CompleteRegistryCheckRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseRegistryCheckResponse`

### POST /api/v1/properties
- **Summary**: Create a new property
- **Tags**: Properties
- **Operation ID**: createProperty
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreatePropertyRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponsePropertyResponse`

### POST /api/v1/properties/{id}/submit
- **Summary**: Submit property for verification
- **Tags**: Properties
- **Operation ID**: submitProperty
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponsePropertyResponse`

### POST /api/v1/properties/{id}/documents
- **Summary**: Upload an ownership document
- **Tags**: Properties
- **Operation ID**: uploadDocument
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `documentType` (query): Required - Type: string
  - `documentName` (query): Required - Type: string
- **Consumes**: multipart/form-data
- **Request Form**: {"file":{"type":"string","format":"binary"}}
- **Produces**: */*
- **Response DTO**: `ApiResponseDocumentResponse`

### POST /api/v1/payments
- **Summary**: Initiate a payment
- **Tags**: Payments
- **Operation ID**: initiatePayment
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `InitiatePaymentRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponsePaymentResponse`

### POST /api/v1/payments/{id}/refund
- **Summary**: Process a refund for a completed payment
- **Tags**: Payments
- **Operation ID**: processRefund
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `RefundRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponsePaymentResponse`

### POST /api/v1/payments/webhook
- **Summary**: Process payment provider webhook — no auth required, verify by signature
- **Tags**: Payments
- **Operation ID**: handleWebhook
- **Authorization**: Public
- **Parameters**:
  - `X-Paystack-Signature` (header): Optional - Type: string
- **Consumes**: application/json
- **Request DTO**: `WebhookPayload`

### POST /api/v1/legal-reviews
- **Summary**: Create a legal review for a property
- **Tags**: Legal Reviews
- **Operation ID**: createReview
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateLegalReviewRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseLegalReviewResponse`

### POST /api/v1/legal-reviews/{id}/reject
- **Summary**: Reject a legal review
- **Tags**: Legal Reviews
- **Operation ID**: reject
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `RejectionRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseLegalReviewResponse`

### POST /api/v1/legal-reviews/{id}/assign
- **Summary**: Assign a legal reviewer
- **Tags**: Legal Reviews
- **Operation ID**: assignReviewer
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `AssignReviewerRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseLegalReviewResponse`

### POST /api/v1/legal-reviews/{id}/approve
- **Summary**: Approve a legal review
- **Tags**: Legal Reviews
- **Operation ID**: approve
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `ApprovalRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseLegalReviewResponse`

### POST /api/v1/insurance/policies/{id}/cancel
- **Summary**: Cancel an insurance policy
- **Tags**: Insurance
- **Operation ID**: cancelPolicy
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `reason` (query): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseInsurancePolicyResponse`

### POST /api/v1/insurance/policies/{id}/activate
- **Summary**: Activate a policy after payment
- **Tags**: Insurance
- **Operation ID**: activatePolicy
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `ActivatePolicyRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseInsurancePolicyResponse`

### POST /api/v1/insurance/policies/quotes
- **Summary**: Generate an insurance quote for a verified property
- **Tags**: Insurance
- **Operation ID**: generateQuote
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `GenerateQuoteRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseInsurancePolicyResponse`

### POST /api/v1/insurance/claims
- **Summary**: Submit an insurance claim
- **Tags**: Claims
- **Operation ID**: submitClaim
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `SubmitClaimRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseClaimResponse`

### POST /api/v1/insurance/claims/{id}/settle
- **Summary**: Settle an approved claim
- **Tags**: Claims
- **Operation ID**: settleClaim
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `SettlementRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseClaimResponse`

### POST /api/v1/insurance/claims/{id}/review
- **Summary**: Start claim review
- **Tags**: Claims
- **Operation ID**: startReview
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `reviewerId` (query): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseClaimResponse`

### POST /api/v1/insurance/claims/{id}/reject
- **Summary**: Reject a claim
- **Tags**: Claims
- **Operation ID**: rejectClaim
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `RejectionRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseClaimResponse`

### POST /api/v1/insurance/claims/{id}/approve
- **Summary**: Approve a claim
- **Tags**: Claims
- **Operation ID**: approveClaim
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Consumes**: application/json
- **Request DTO**: `ReviewDecisionRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseClaimResponse`

### POST /api/v1/documents
- **Summary**: Upload and register a new document
- **Tags**: Document
- **Operation ID**: createDocument
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateDocumentRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseDocumentResponse`

### POST /api/v1/documents/{id}/verify
- **Summary**: Verify a document
- **Tags**: Document
- **Operation ID**: verify
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseDocumentResponse`

### GET /api/v1/buyers
- **Summary**: List all buyers
- **Tags**: Buyers
- **Operation ID**: getAllBuyers
- **Authorization**: Bearer Authentication Required
- **Produces**: */*
- **Response DTO**: `ApiResponseListBuyerResponse`

### POST /api/v1/buyers
- **Summary**: Register a new buyer
- **Tags**: Buyers
- **Operation ID**: registerBuyer
- **Authorization**: Bearer Authentication Required
- **Consumes**: application/json
- **Request DTO**: `CreateBuyerRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseBuyerResponse`

### POST /api/v1/auth/reset-password
- **Summary**: Reset password using a valid reset token
- **Tags**: Authentication
- **Operation ID**: resetPassword
- **Authorization**: Public
- **Consumes**: application/json
- **Request DTO**: `ResetPasswordRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### POST /api/v1/auth/register
- **Summary**: Register a new user
- **Tags**: Authentication
- **Operation ID**: register
- **Authorization**: Public
- **Consumes**: application/json
- **Request DTO**: `RegisterRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### POST /api/v1/auth/refresh
- **Summary**: Refresh access token using a valid refresh token
- **Tags**: Authentication
- **Operation ID**: refresh
- **Authorization**: Public
- **Consumes**: application/json
- **Request DTO**: `RefreshTokenRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseTokenResponse`

### POST /api/v1/auth/logout
- **Summary**: Logout — invalidates access and refresh tokens
- **Tags**: Authentication
- **Operation ID**: logout
- **Authorization**: Public
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### POST /api/v1/auth/login
- **Summary**: Login and receive JWT tokens
- **Tags**: Authentication
- **Operation ID**: login
- **Authorization**: Public
- **Consumes**: application/json
- **Request DTO**: `LoginRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseTokenResponse`

### POST /api/v1/auth/forgot-password
- **Summary**: Request a password reset email
- **Tags**: Authentication
- **Operation ID**: forgotPassword
- **Authorization**: Public
- **Consumes**: application/json
- **Request DTO**: `ForgotPasswordRequest`
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### POST /api/v1/admin/configs/initialize
- **Summary**: Seed default platform configuration values (admin initialization)
- **Tags**: Administration
- **Operation ID**: initializeConfigs
- **Authorization**: Bearer Authentication Required
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### GET /api/v1/verifications/reference/{reference}
- **Summary**: Get verification by reference number
- **Tags**: Verification
- **Operation ID**: getByReference
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `reference` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### GET /api/v1/verifications/property/{propertyId}
- **Summary**: Get verification for a specific property
- **Tags**: Verification
- **Operation ID**: getByProperty
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `propertyId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseVerificationResponse`

### GET /api/v1/users
- **Summary**: List all users (admin)
- **Tags**: Users
- **Operation ID**: listUsers
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
  - `sortBy` (query): Optional - Type: string
  - `direction` (query): Optional - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponseUserResponse`

### GET /api/v1/users/{id}
- **Summary**: Get user by ID (admin)
- **Tags**: Users
- **Operation ID**: getUserById
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### DELETE /api/v1/users/{id}
- **Summary**: Soft-delete a user (admin)
- **Tags**: Users
- **Operation ID**: deleteUser
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### GET /api/v1/users/me
- **Summary**: Get current authenticated user's profile
- **Tags**: Users
- **Operation ID**: getCurrentUser
- **Authorization**: Bearer Authentication Required
- **Produces**: */*
- **Response DTO**: `ApiResponseUserResponse`

### GET /api/v1/trust-scores/verification/{verificationId}
- **Summary**: Get trust score by verification ID
- **Tags**: Trust Score
- **Operation ID**: getByVerification
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `verificationId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseTrustScoreResponse`

### GET /api/v1/trust-scores/property/{propertyId}
- **Summary**: Get trust score by property ID
- **Tags**: Trust Score
- **Operation ID**: getByProperty_1
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `propertyId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseTrustScoreResponse`

### GET /api/v1/surveys/verification/{verificationId}
- **Summary**: Get survey for a verification
- **Tags**: Survey
- **Operation ID**: getByVerification_1
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `verificationId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseSurveyResponse`

### GET /api/v1/sellers/{id}
- **Summary**: Get seller by ID
- **Tags**: Sellers
- **Operation ID**: getSellerById
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseSellerResponse`

### GET /api/v1/reports/{reportId}
- **Summary**: Get a report by ID
- **Tags**: Reports
- **Operation ID**: getReport
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `reportId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseGeneratedReport`

### GET /api/v1/reports/{reportId}/download
- **Summary**: Get a time-limited download URL for a report
- **Tags**: Reports
- **Operation ID**: getDownloadUrl
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `reportId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseString`

### GET /api/v1/reports/verify/{entityId}
- **Summary**: Public report verification endpoint (no auth) — used in QR codes
- **Tags**: Reports
- **Operation ID**: verifyReport
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `entityId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseString`

### GET /api/v1/registry-checks/verification/{verificationId}
- **Summary**: Get registry check by verification ID
- **Tags**: Registry
- **Operation ID**: getByVerification_2
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `verificationId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseRegistryCheckResponse`

### GET /api/v1/properties/search
- **Summary**: Search properties (admin/officer)
- **Tags**: Properties
- **Operation ID**: searchProperties
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `status` (query): Optional - Type: string
  - `propertyType` (query): Optional - Type: string
  - `state` (query): Optional - Type: string
  - `ownerId` (query): Optional - Type: string
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponsePropertyResponse`

### GET /api/v1/properties/my
- **Summary**: Get all properties for the current user
- **Tags**: Properties
- **Operation ID**: getMyProperties
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponsePropertyResponse`

### GET /api/v1/payments/{reference}
- **Summary**: Get payment by reference
- **Tags**: Payments
- **Operation ID**: getPayment
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `reference` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponsePaymentResponse`

### GET /api/v1/payments/history
- **Summary**: Get current user's payment history
- **Tags**: Payments
- **Operation ID**: getHistory
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponsePaymentResponse`

### GET /api/v1/notifications
- **Summary**: Get notification history for current user
- **Tags**: Notifications
- **Operation ID**: getMyNotifications
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
  - `sortBy` (query): Optional - Type: string
  - `direction` (query): Optional - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponseNotificationResponse`

### GET /api/v1/notifications/{id}
- **Summary**: Get specific notification detail (admin or recipient)
- **Tags**: Notifications
- **Operation ID**: getNotification
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseNotificationResponse`

### GET /api/v1/legal-reviews/verification/{verificationId}
- **Summary**: Get legal review by verification ID
- **Tags**: Legal Reviews
- **Operation ID**: getByVerification_3
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `verificationId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseLegalReviewResponse`

### GET /api/v1/insurance/policies/{id}
- **Summary**: Get insurance policy by ID
- **Tags**: Insurance
- **Operation ID**: getPolicy
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseInsurancePolicyResponse`

### GET /api/v1/insurance/policies/number/{policyNumber}
- **Summary**: Get insurance policy by policy number
- **Tags**: Insurance
- **Operation ID**: getByPolicyNumber
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `policyNumber` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseInsurancePolicyResponse`

### GET /api/v1/insurance/policies/my
- **Summary**: Get all policies for the current user
- **Tags**: Insurance
- **Operation ID**: getMyPolicies
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponseInsurancePolicyResponse`

### GET /api/v1/insurance/claims/{id}
- **Summary**: Get claim by ID
- **Tags**: Claims
- **Operation ID**: getClaim
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseClaimResponse`

### GET /api/v1/insurance/claims/my
- **Summary**: Get all claims for the current user
- **Tags**: Claims
- **Operation ID**: getMyClaims
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponseClaimResponse`

### GET /api/v1/documents/{id}
- **Summary**: Get a document by ID
- **Tags**: Document
- **Operation ID**: getById
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseDocumentResponse`

### GET /api/v1/documents/verification/{verificationRequestId}
- **Summary**: Get documents attached to a verification request
- **Tags**: Document
- **Operation ID**: getByVerification_4
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `verificationRequestId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseListDocumentResponse`

### GET /api/v1/documents/seller/{sellerId}
- **Summary**: Get documents attached to a seller
- **Tags**: Document
- **Operation ID**: getBySeller
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `sellerId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseListDocumentResponse`

### GET /api/v1/documents/property/{propertyId}
- **Summary**: Get documents attached to a property
- **Tags**: Document
- **Operation ID**: getByProperty_2
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `propertyId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseListDocumentResponse`

### GET /api/v1/buyers/{id}
- **Summary**: Get buyer by ID
- **Tags**: Buyers
- **Operation ID**: getBuyerById
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseBuyerResponse`

### GET /api/v1/auth/verify-email
- **Summary**: Verify email with token sent to inbox
- **Tags**: Authentication
- **Operation ID**: verifyEmail
- **Authorization**: Public
- **Parameters**:
  - `token` (query): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

### GET /api/v1/admin/dashboard/stats
- **Summary**: Get high-level dashboard and metrics summary
- **Tags**: Administration
- **Operation ID**: getStats
- **Authorization**: Bearer Authentication Required
- **Produces**: */*
- **Response DTO**: `ApiResponseDashboardStats`

### GET /api/v1/admin/configs
- **Summary**: Get all dynamic platform parameters and configurations
- **Tags**: Administration
- **Operation ID**: getConfigs
- **Authorization**: Bearer Authentication Required
- **Produces**: */*
- **Response DTO**: `ApiResponseListPlatformConfigResponse`

### GET /api/v1/admin/audit-logs
- **Summary**: Search platform security and operation audit logs
- **Tags**: Administration
- **Operation ID**: getAuditLogs
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `actorEmail` (query): Optional - Type: string
  - `action` (query): Optional - Type: string
  - `resource` (query): Optional - Type: string
  - `page` (query): Optional - Type: integer
  - `size` (query): Optional - Type: integer
- **Produces**: */*
- **Response DTO**: `ApiResponsePagedResponseAuditLogResponse`

### DELETE /api/v1/properties/{id}/documents/{documentId}
- **Summary**: Delete a property document
- **Tags**: Properties
- **Operation ID**: deleteDocument
- **Authorization**: Bearer Authentication Required
- **Parameters**:
  - `id` (path): Required - Type: string
  - `documentId` (path): Required - Type: string
- **Produces**: */*
- **Response DTO**: `ApiResponseVoid`

## 4 & 5. DTO Documentation

### UpdateProfileRequest
- **Type**: object
**Properties**:
- `firstName`: string
- `lastName`: string
- `middleName`: string
- `dateOfBirth`: string [Format: date]
- `gender`: string
- `streetAddress`: string
- `city`: string
- `localGovernmentArea`: string
- `state`: string

### ApiResponseUserResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: UserResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### UserResponse
- **Type**: object
**Properties**:
- `id`: string
- `email`: string
- `name`: string
- `phoneNumber`: string
- `status`: string [Enum: PENDING_VERIFICATION, ACTIVE, SUSPENDED, DEACTIVATED]
- `roles`: array
- `profileType`: string [Enum: NONE, BUYER, SELLER, BOTH]
- `firstName`: string
- `lastName`: string
- `fullName`: string
- `dateOfBirth`: string [Format: date]
- `gender`: string
- `emailVerified`: boolean
- `phoneVerified`: boolean
- `lastLoginAt`: string [Format: date-time]
- `createdAt`: string [Format: date-time]

### UpdatePropertyRequest
- **Type**: object
**Properties**:
- `title`: string
- `description`: string
- `propertyType`: string [Enum: RESIDENTIAL, COMMERCIAL, INDUSTRIAL, AGRICULTURAL, MIXED_USE, LAND]
- `estimatedValue`: number
- `bedrooms`: integer [Format: int32]
- `bathrooms`: integer [Format: int32]
- `yearBuilt`: integer [Format: int32]

### ApiResponsePropertyResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PropertyResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### DocumentResponse
- **Type**: object
**Properties**:
- `id`: string
- `documentType`: string
- `documentName`: string
- `contentType`: string
- `fileSizeBytes`: integer [Format: int64]
- `verified`: boolean
- `createdAt`: string [Format: date-time]

### PropertyResponse
- **Type**: object
**Properties**:
- `id`: string
- `ownerId`: string
- `title`: string
- `description`: string
- `propertyType`: string [Enum: RESIDENTIAL, COMMERCIAL, INDUSTRIAL, AGRICULTURAL, MIXED_USE, LAND]
- `status`: string [Enum: DRAFT, SUBMITTED, UNDER_VERIFICATION, VERIFIED, REJECTED, SUSPENDED, ARCHIVED]
- `streetAddress`: string
- `city`: string
- `localGovernmentArea`: string
- `state`: string
- `estimatedValue`: number
- `bedrooms`: integer [Format: int32]
- `bathrooms`: integer [Format: int32]
- `yearBuilt`: integer [Format: int32]
- `verificationReference`: string
- `trustScore`: integer [Format: int32]
- `documents`: array
- `createdAt`: string [Format: date-time]
- `updatedAt`: string [Format: date-time]

### UpdateConfigRequest
- **Type**: object
**Properties**:
- `value`: string

### ApiResponsePlatformConfigResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PlatformConfigResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PlatformConfigResponse
- **Type**: object
**Properties**:
- `id`: string
- `configKey`: string
- `configValue`: string
- `description`: string
- `category`: string

### CreateVerificationRequest
- **Type**: object
**Properties**:
- `propertyId`: string (Required)
- `priority`: string (Required) [Enum: STANDARD, EXPRESS, URGENT]

### ApiResponseVerificationResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: VerificationResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### TimelineEntry
- **Type**: object
**Properties**:
- `id`: string
- `status`: string
- `actorId`: string
- `actorName`: string
- `notes`: string
- `occurredAt`: string [Format: date-time]

### VerificationResponse
- **Type**: object
**Properties**:
- `id`: string
- `reference`: string
- `propertyId`: string
- `ownerId`: string
- `buyerId`: string
- `status`: string [Enum: PENDING, ASSIGNED, IN_PROGRESS, SURVEY_COMPLETED, LEGAL_REVIEW_COMPLETED, REGISTRY_CHECK_COMPLETED, COMPLETED, FAILED, ESCALATED, CANCELLED]
- `trustScore`: number [Format: float]
- `priority`: string [Enum: STANDARD, EXPRESS, URGENT]
- `assignedOfficerId`: string
- `assignedAt`: string [Format: date-time]
- `dueDate`: string [Format: date-time]
- `completedAt`: string [Format: date-time]
- `outcomeNotes`: string
- `failureReason`: string
- `surveyCompleted`: boolean
- `legalReviewCompleted`: boolean
- `registryCheckCompleted`: boolean
- `escalationCount`: integer [Format: int32]
- `timeline`: array
- `createdAt`: string [Format: date-time]

### StepCompletionRequest
- **Type**: object
**Properties**:
- `notes`: string (Required)

### OutcomeRequest
- **Type**: object
**Properties**:
- `notes`: string (Required)

### EscalationRequest
- **Type**: object
**Properties**:
- `reason`: string (Required)

### AssignOfficerRequest
- **Type**: object
**Properties**:
- `officerId`: string (Required)
- `officerName`: string (Required)

### CalculateTrustScoreRequest
- **Type**: object
**Properties**:
- `propertyId`: string (Required)
- `verificationId`: string (Required)
- `ownerId`: string (Required)
- `registryPassed`: boolean
- `ownerMatches`: boolean
- `legalApproved`: boolean
- `noEncumbrance`: boolean
- `noDispute`: boolean
- `boundaryVerified`: boolean
- `surveyPassed`: boolean
- `documentCount`: integer [Format: int32]
- `hasPriorHistory`: boolean

### ApiResponseTrustScoreResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: TrustScoreResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### TrustScoreResponse
- **Type**: object
**Properties**:
- `id`: string
- `propertyId`: string
- `verificationId`: string
- `ownerId`: string
- `score`: integer [Format: int32]
- `riskClassification`: string [Enum: HIGH_RISK, MEDIUM_RISK, LOW_RISK, VERY_LOW_RISK]
- `registryScore`: integer [Format: int32]
- `legalScore`: integer [Format: int32]
- `surveyScore`: integer [Format: int32]
- `documentScore`: integer [Format: int32]
- `historyScore`: integer [Format: int32]
- `insuranceEligible`: boolean
- `calculatedAt`: string [Format: date-time]

### CreateSurveyRequest
- **Type**: object
**Properties**:
- `propertyId`: string (Required)
- `verificationId`: string (Required)
- `surveyorId`: string (Required)
- `scheduledDate`: string (Required) [Format: date]

### ApiResponseSurveyResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: SurveyResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### SurveyResponse
- **Type**: object
**Properties**:
- `id`: string
- `propertyId`: string
- `verificationId`: string
- `surveyorId`: string
- `status`: string [Enum: SCHEDULED, IN_PROGRESS, COMPLETED, FAILED, CANCELLED]
- `scheduledDate`: string [Format: date]
- `inspectionDate`: string [Format: date]
- `latitude`: number
- `longitude`: number
- `boundaryVerified`: boolean
- `actualAreaSqm`: number
- `surveyPlanNumber`: string
- `inspectionFindings`: string
- `recommendations`: string
- `photoCount`: integer [Format: int32]
- `completedAt`: string [Format: date-time]
- `createdAt`: string [Format: date-time]

### CompleteSurveyRequest
- **Type**: object
**Properties**:
- `latitude`: number (Required)
- `longitude`: number (Required)
- `gpsAccuracyMeters`: number
- `boundaryVerified`: boolean
- `actualAreaSqm`: number
- `surveyPlanNumber`: string
- `inspectionFindings`: string (Required)
- `recommendations`: string
- `photoCount`: integer [Format: int32]

### CreateSellerRequest
- **Type**: object

### ApiResponseSellerResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: SellerResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### SellerResponse
- **Type**: object
**Properties**:
- `id`: string
- `email`: string
- `name`: string
- `status`: string [Enum: PENDING_VERIFICATION, ACTIVE, SUSPENDED, DEACTIVATED]
- `role`: string [Enum: NONE, BUYER, SELLER, BOTH]

### ApiResponseGeneratedReport
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: GeneratedReport
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### GeneratedReport
- **Type**: object
**Properties**:
- `id`: string
- `version`: integer [Format: int64]
- `createdAt`: string [Format: date-time]
- `updatedAt`: string [Format: date-time]
- `createdBy`: string
- `updatedBy`: string
- `deleted`: boolean
- `deletedAt`: string [Format: date-time]
- `deletedBy`: string
- `entityId`: string
- `ownerId`: string
- `reportType`: string [Enum: VERIFICATION_REPORT, TRUST_CERTIFICATE, INSURANCE_CERTIFICATE, RISK_REPORT, PROPERTY_SUMMARY]
- `fileKey`: string
- `fileName`: string
- `qrCodeUrl`: string
- `generatedAt`: string [Format: date-time]
- `expiresAt`: string [Format: date-time]

### CreateRegistryCheckRequest
- **Type**: object
**Properties**:
- `propertyId`: string (Required)
- `verificationId`: string (Required)
- `officerId`: string (Required)

### ApiResponseRegistryCheckResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: RegistryCheckResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### RegistryCheckResponse
- **Type**: object
**Properties**:
- `id`: string
- `propertyId`: string
- `verificationId`: string
- `officerId`: string
- `status`: string [Enum: PENDING, IN_PROGRESS, VERIFIED, NOT_FOUND, DISCREPANCY, MANUAL_REVIEW_REQUIRED, COMPLETED]
- `registryName`: string
- `registryReference`: string
- `registeredOwnerName`: string
- `registeredOwnerMatches`: boolean
- `plotNumberVerified`: boolean
- `hasGovernmentAcquisition`: boolean
- `discrepancyNotes`: string
- `completedAt`: string [Format: date-time]
- `createdAt`: string [Format: date-time]

### CompleteRegistryCheckRequest
- **Type**: object
**Properties**:
- `registryName`: string (Required)
- `registryReference`: string
- `registeredOwnerName`: string
- `registeredOwnerMatches`: boolean
- `plotNumberVerified`: boolean
- `hasGovernmentAcquisition`: boolean
- `outcome`: string (Required) [Enum: PENDING, IN_PROGRESS, VERIFIED, NOT_FOUND, DISCREPANCY, MANUAL_REVIEW_REQUIRED, COMPLETED]
- `discrepancyNotes`: string

### CreatePropertyRequest
- **Type**: object
**Properties**:
- `title`: string (Required)
- `description`: string
- `propertyType`: string (Required) [Enum: RESIDENTIAL, COMMERCIAL, INDUSTRIAL, AGRICULTURAL, MIXED_USE, LAND]
- `streetAddress`: string (Required)
- `city`: string (Required)
- `localGovernmentArea`: string
- `state`: string (Required)
- `estimatedValue`: number
- `bedrooms`: integer [Format: int32]
- `bathrooms`: integer [Format: int32]
- `yearBuilt`: integer [Format: int32]

### ApiResponseDocumentResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: DocumentResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### InitiatePaymentRequest
- **Type**: object
**Properties**:
- `userId`: string (Required)
- `entityId`: string
- `purpose`: string (Required) [Enum: VERIFICATION_FEE, EXPRESS_VERIFICATION_FEE, SELLER_LISTING_FEE, BUYER_VERIFICATION_FEE, INSURANCE_PREMIUM, CLAIM_SETTLEMENT, REFUND]
- `amount`: number (Required)
- `customerEmail`: string (Required)
- `provider`: string

### ApiResponsePaymentResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PaymentResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PaymentResponse
- **Type**: object
**Properties**:
- `id`: string
- `paymentReference`: string
- `userId`: string
- `entityId`: string
- `purpose`: string [Enum: VERIFICATION_FEE, EXPRESS_VERIFICATION_FEE, SELLER_LISTING_FEE, BUYER_VERIFICATION_FEE, INSURANCE_PREMIUM, CLAIM_SETTLEMENT, REFUND]
- `status`: string [Enum: PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED, PARTIALLY_REFUNDED, CANCELLED]
- `amount`: number
- `currency`: string
- `provider`: string
- `providerReference`: string
- `channel`: string
- `customerEmail`: string
- `refundAmount`: number
- `completedAt`: string [Format: date-time]
- `expiresAt`: string [Format: date-time]
- `createdAt`: string [Format: date-time]

### RefundRequest
- **Type**: object
**Properties**:
- `refundAmount`: number (Required)
- `reason`: string (Required)

### WebhookPayload
- **Type**: object
**Properties**:
- `event`: string (Required)
- `reference`: string (Required)
- `providerReference`: string
- `channel`: string
- `amount`: number
- `status`: string
- `reason`: string

### CreateLegalReviewRequest
- **Type**: object
**Properties**:
- `propertyId`: string (Required)
- `verificationId`: string (Required)

### ApiResponseLegalReviewResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: LegalReviewResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### LegalReviewResponse
- **Type**: object
**Properties**:
- `id`: string
- `propertyId`: string
- `verificationId`: string
- `reviewerId`: string
- `status`: string [Enum: PENDING, IN_REVIEW, APPROVED, REJECTED, REQUIRES_FURTHER_REVIEW]
- `ownershipValid`: boolean
- `hasEncumbrance`: boolean
- `encumbranceDetails`: string
- `hasCourtDispute`: boolean
- `courtDisputeDetails`: string
- `legalRemarks`: string
- `rejectionReason`: string
- `completedAt`: string [Format: date-time]
- `createdAt`: string [Format: date-time]

### RejectionRequest
- **Type**: object
**Properties**:
- `reason`: string (Required)

### AssignReviewerRequest
- **Type**: object
**Properties**:
- `reviewerId`: string (Required)

### ApprovalRequest
- **Type**: object
**Properties**:
- `ownershipValid`: boolean
- `hasEncumbrance`: boolean
- `encumbranceDetails`: string
- `hasCourtDispute`: boolean
- `courtDisputeDetails`: string
- `legalRemarks`: string (Required)

### ApiResponseInsurancePolicyResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: InsurancePolicyResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### InsurancePolicyResponse
- **Type**: object
**Properties**:
- `id`: string
- `policyNumber`: string
- `propertyId`: string
- `ownerId`: string
- `buyerId`: string
- `status`: string [Enum: QUOTE_GENERATED, PENDING_PAYMENT, ACTIVE, EXPIRED, CANCELLED, CLAIMED]
- `propertyValue`: number
- `coverageAmount`: number
- `annualPremium`: number
- `coveragePercentage`: integer [Format: int32]
- `riskClassification`: string
- `trustScore`: integer [Format: int32]
- `startDate`: string [Format: date]
- `expiryDate`: string [Format: date]
- `quoteValidUntil`: string [Format: date-time]
- `paymentReference`: string
- `createdAt`: string [Format: date-time]

### ActivatePolicyRequest
- **Type**: object
**Properties**:
- `paymentReference`: string (Required)

### GenerateQuoteRequest
- **Type**: object
**Properties**:
- `propertyId`: string (Required)
- `ownerId`: string (Required)
- `buyerId`: string
- `propertyValue`: number
- `trustScore`: integer [Format: int32]
- `riskClassification`: string

### SubmitClaimRequest
- **Type**: object
**Properties**:
- `policyId`: string (Required)
- `propertyId`: string (Required)
- `ownerId`: string (Required)
- `claimAmount`: number (Required)
- `claimDescription`: string (Required)
- `incidentDate`: string (Required) [Format: date]

### ApiResponseClaimResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: ClaimResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ClaimResponse
- **Type**: object
**Properties**:
- `id`: string
- `claimNumber`: string
- `policyId`: string
- `propertyId`: string
- `ownerId`: string
- `status`: string [Enum: SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, SETTLED, WITHDRAWN]
- `claimAmount`: number
- `approvedAmount`: number
- `claimDescription`: string
- `incidentDate`: string [Format: date]
- `reviewerId`: string
- `reviewNotes`: string
- `rejectionReason`: string
- `settlementReference`: string
- `resolvedAt`: string [Format: date-time]
- `createdAt`: string [Format: date-time]

### SettlementRequest
- **Type**: object
**Properties**:
- `settlementReference`: string (Required)

### ReviewDecisionRequest
- **Type**: object
**Properties**:
- `reviewerId`: string (Required)
- `approvedAmount`: number
- `notes`: string (Required)

### CreateDocumentRequest
- **Type**: object
**Properties**:
- `type`: string (Required) [Enum: CERTIFICATE_OF_OCCUPANCY, DEED_OF_ASSIGNMENT, SURVEY_PLAN, BUILDING_APPROVAL, TAX_CLEARANCE, PURCHASE_RECEIPT, COURT_ORDER, GAZETTE, POWER_OF_ATTORNEY, OTHER]
- `fileUrl`: string (Required)
- `propertyId`: string
- `verificationRequestId`: string
- `sellerId`: string

### CreateBuyerRequest
- **Type**: object
**Properties**:
- `budget`: number [Format: float]

### ApiResponseBuyerResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: BuyerResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### BuyerResponse
- **Type**: object
**Properties**:
- `id`: string
- `email`: string
- `name`: string
- `status`: string [Enum: PENDING_VERIFICATION, ACTIVE, SUSPENDED, DEACTIVATED]
- `role`: string [Enum: NONE, BUYER, SELLER, BOTH]
- `budget`: number [Format: float]

### ResetPasswordRequest
- **Type**: object
**Properties**:
- `token`: string (Required)
- `newPassword`: string (Required)

### ApiResponseVoid
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: object
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### RegisterRequest
- **Type**: object
**Properties**:
- `email`: string (Required)
- `phoneNumber`: string (Required)
- `password`: string (Required)
- `firstName`: string (Required)
- `lastName`: string (Required)
- `accountType`: string

### RefreshTokenRequest
- **Type**: object
**Properties**:
- `refreshToken`: string (Required)

### ApiResponseTokenResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: TokenResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### TokenResponse
- **Type**: object
**Properties**:
- `accessToken`: string
- `refreshToken`: string
- `expiresIn`: integer [Format: int64]
- `refreshExpiresIn`: integer [Format: int64]
- `tokenType`: string
- `user`: UserResponse

### LoginRequest
- **Type**: object
**Properties**:
- `email`: string (Required)
- `password`: string (Required)

### ForgotPasswordRequest
- **Type**: object
**Properties**:
- `email`: string (Required)

### ApiResponsePagedResponseVerificationResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponseVerificationResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PagedResponseVerificationResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponsePagedResponseUserResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponseUserResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PagedResponseUserResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponseListSellerResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: array
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ApiResponseString
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: string
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ApiResponsePagedResponsePropertyResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponsePropertyResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PagedResponsePropertyResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponsePagedResponsePaymentResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponsePaymentResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PagedResponsePaymentResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponsePagedResponseNotificationResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponseNotificationResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### NotificationResponse
- **Type**: object
**Properties**:
- `id`: string
- `recipientId`: string
- `recipientAddress`: string
- `channel`: string [Enum: EMAIL, SMS, PUSH]
- `status`: string [Enum: PENDING, SENT, DELIVERED, FAILED, SKIPPED]
- `subject`: string
- `body`: string
- `sentAt`: string [Format: date-time]
- `failureReason`: string
- `retryCount`: integer [Format: int32]
- `createdAt`: string [Format: date-time]

### PagedResponseNotificationResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponseNotificationResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: NotificationResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ApiResponsePagedResponseInsurancePolicyResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponseInsurancePolicyResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PagedResponseInsurancePolicyResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponsePagedResponseClaimResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponseClaimResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### PagedResponseClaimResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

### ApiResponseListDocumentResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: array
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ApiResponseListBuyerResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: array
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ApiResponseDashboardStats
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: DashboardStats
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### DashboardStats
- **Type**: object
**Properties**:
- `totalUsers`: integer [Format: int64]
- `totalProperties`: integer [Format: int64]
- `verifiedProperties`: integer [Format: int64]
- `pendingVerifications`: integer [Format: int64]
- `activePolicies`: integer [Format: int64]
- `pendingClaims`: integer [Format: int64]
- `totalPremiumsCollected`: number
- `userCountByRole`: object
- `propertyCountByStatus`: object

### ApiResponseListPlatformConfigResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: array
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### ApiResponsePagedResponseAuditLogResponse
- **Type**: object
**Properties**:
- `success`: boolean
- `message`: string
- `data`: PagedResponseAuditLogResponse
- `traceId`: string
- `path`: string
- `timestamp`: string [Format: date-time]

### AuditLogResponse
- **Type**: object
**Properties**:
- `id`: string
- `actorId`: string
- `actorEmail`: string
- `action`: string
- `resource`: string
- `resourceId`: string
- `details`: string
- `ipAddress`: string
- `timestamp`: string [Format: date-time]

### PagedResponseAuditLogResponse
- **Type**: object
**Properties**:
- `content`: array
- `page`: integer [Format: int32]
- `size`: integer [Format: int32]
- `totalElements`: integer [Format: int64]
- `totalPages`: integer [Format: int32]
- `first`: boolean
- `last`: boolean

## 6. Authentication Flow

1. **POST /api/v1/auth/register**: Register new user (Standard or specific roles).
2. **GET /api/v1/auth/verify-email**: Verify email using inbox token.
3. **POST /api/v1/auth/login**: Exchange credentials for `accessToken` and `refreshToken`.
4. **Authorization Header**: `Bearer <accessToken>` attached to subsequent requests.
5. **POST /api/v1/auth/refresh**: Rotate tokens when `accessToken` expires.
6. **POST /api/v1/auth/logout**: Invalidate all tokens.

## 7. User/Profile Flow

- **Registration**: User registers. `ProfileType` is `NONE`.
- **Role Assignment**: By default, `PROPERTY_OWNER` role is assigned.
- **Buyer/Seller Profiles**: To buy or sell, the user hits `POST /api/v1/buyers` or `POST /api/v1/sellers`. This upgrades `ProfileType` to `BUYER`, `SELLER`, or `BUYER_SELLER`.
- **Admin Elevation**: Admin hits `POST /api/v1/users/{id}/roles/{role}` to grant staff privileges (e.g. `VERIFICATION_OFFICER`).

## 8. Role Matrix

| Role | Accessible Endpoints (General) | Permissions Required |
|---|---|---|
| Public | `/auth/**`, `/api-docs/**`, `/files/**` | None |
| PROPERTY_OWNER | `/properties/my`, `/insurance/**`, `/payments/**` | `ROLE_PROPERTY_OWNER` |
| VERIFICATION_OFFICER | `/verifications`, `/surveys/**` | `PERMISSION_VERIFICATION_REVIEW` |
| LEGAL_OFFICER | `/legal-reviews/**` | `PERMISSION_LEGAL_REVIEW` |
| REGISTRY_OFFICER | `/registry-checks/**` | `PERMISSION_REGISTRY_CHECK` |
| ADMINISTRATOR | `/admin/**`, `/users/**` | `ROLE_ADMINISTRATOR` |

## 9. Entity Mapping

`User` (1:1) -> `Buyer` / `Seller`
`Seller` (1:M) -> `Property` (ownerId maps to User ID/Email)
`Property` (1:M) -> `Document`
`Property` (1:M) -> `Verification` (Workflow State Machine)
`Verification` (1:1) -> `TrustScore` (Computed upon verification completion)
`Verification` (1:1) -> `Survey` / `LegalReview` / `RegistryCheck`
`Property` (1:M) -> `Insurance Policy`
`Insurance Policy` (1:M) -> `Claim`

## 10. Error Responses

Error responses use the RFC 7807 `ProblemDetail` format.
```json
{
  "type": "https://mpva.ng/errors/400",
  "title": "Bad Request",
  "status": 400,
  "detail": "Validation failed",
  "instance": "/api/v1/auth/login",
  "timestamp": "2026-07-14T11:54:00Z",
  "errors": {
     "password": "Must not be empty"
  }
}
```
- 400: Validation Error, Invalid State Transition
- 401: Missing/Invalid JWT Token
- 403: Lacking Required Role/Permission
- 404: Resource Not Found
- 409: Duplicate Data (e.g., email already exists)
- 500: Unexpected Server Error

## 11. Pagination

All list endpoints (e.g., `/properties/my`, `/users`) accept:
- `page` (default 0)
- `size` (default 10 or 20)
- `sortBy` (optional)
- `direction` (optional, ASC/DESC)

Response wraps data in a `PagedResponse` object:
```json
{
  "success": true,
  "data": {
    "content": [...],
    "page": 0,
    "size": 20,
    "totalElements": 45,
    "totalPages": 3,
    "last": false
  }
}
```

## 12. File Uploads

- **Endpoint**: `POST /api/v1/properties/{id}/documents`
- **Multipart Names**: `file` (binary), `documentType` (enum), `documentName` (string)
- **Max Size**: Set by Spring Boot (`spring.servlet.multipart.max-file-size=50MB`)
- **Download**: `GET /files/{filename}` (Static serving configuration)

## 13. Example Requests

### POST /api/v1/auth/login
**Request**:
```json
{
  "email": "user@mpva.ng",
  "password": "Password123!"
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "d7a8...",
    "expiresIn": 86400,
    "tokenType": "Bearer",
    "user": {
       "id": "123",
       "email": "user@mpva.ng",
       "roles": ["PROPERTY_OWNER"]
    }
  }
}
```

## 14. Frontend Integration Notes

- **Base URL**: `VITE_API_BASE_URL=http://localhost:8080/api/v1`
- **Headers**: `Content-Type: application/json` (except for `/documents` uploads which use `multipart/form-data`).
- **Auth**: Pass `Authorization: Bearer <token>` in every request except auth/login/register.
- **Service Files**:
  - `propertiesService.js` maps to `/properties`
  - `verificationService.js` maps to `/verifications`
  - `claimsService.js` maps to `/insurance/claims`
  - `insuranceService.js` maps to `/insurance/policies`
  - `trustScoreService.js` maps to `/trust-scores`
- **Fallback**: Do not fall back to mock data if the backend returns `404`. Surface the error to the user gracefully.

## 15. Verification Audit

✅ **OpenAPI Auto-generated**: Ensures 100% endpoint coverage.
✅ **DTO Synchronization**: Real-time extraction from Java `@Schema` annotations.
✅ **Role Restrictions**: Spring Security `@PreAuthorize` and `.requestMatchers` validated in `SecurityConfiguration.java`.
✅ **Legacy Mock Cleanup**: The frontend has been adapted via Service Wrappers to hit these true API endpoints.

**Note**: A few endpoints present in the frontend `mockRoutes` (such as `/messages`) do not exist in the backend OpenAPI contract. They should remain mocked until a `MessageController` is implemented.

