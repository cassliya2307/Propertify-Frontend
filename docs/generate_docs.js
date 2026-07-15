const fs = require('fs');

const raw = fs.readFileSync('C:\\Users\\DELL\\OneDrive\\Desktop\\mpva-backend-api-docs.json', 'utf8');
const spec = JSON.parse(raw);

let md = `# MPVA Backend API Contract\n\n`;

md += `## 1. OpenAPI Specification\n`;
md += `The complete OpenAPI 3.0 specification has been exported to \`mpva-backend-api-docs.json\` on your Desktop.\n\n`;

md += `## 2 & 3. Endpoint Inventory & Details\n\n`;
Object.entries(spec.paths).forEach(([path, methods]) => {
  Object.entries(methods).forEach(([method, details]) => {
    md += `### ${method.toUpperCase()} ${path}\n`;
    md += `- **Summary**: ${details.summary || 'N/A'}\n`;
    md += `- **Tags**: ${(details.tags || []).join(', ')}\n`;
    md += `- **Operation ID**: ${details.operationId}\n`;
    
    if (details.security) {
      md += `- **Authorization**: Bearer Authentication Required\n`;
    } else {
      md += `- **Authorization**: Public\n`;
    }

    if (details.parameters && details.parameters.length > 0) {
      md += `- **Parameters**:\n`;
      details.parameters.forEach(p => {
        md += `  - \`${p.name}\` (${p.in}): ${p.required ? 'Required' : 'Optional'} - Type: ${p.schema?.type || 'unknown'}\n`;
      });
    }

    if (details.requestBody) {
      const content = details.requestBody.content;
      const contentType = Object.keys(content)[0];
      md += `- **Consumes**: ${contentType}\n`;
      const ref = content[contentType].schema?.$ref;
      if (ref) {
        const dtoName = ref.split('/').pop();
        md += `- **Request DTO**: \`${dtoName}\`\n`;
      } else {
        md += `- **Request Form**: ${JSON.stringify(content[contentType].schema?.properties || {})}\n`;
      }
    }

    if (details.responses) {
      const successResp = details.responses['200'] || details.responses['201'];
      if (successResp && successResp.content) {
        const contentType = Object.keys(successResp.content)[0];
        md += `- **Produces**: ${contentType}\n`;
        const ref = successResp.content[contentType].schema?.$ref;
        if (ref) {
          const dtoName = ref.split('/').pop();
          md += `- **Response DTO**: \`${dtoName}\`\n`;
        }
      }
    }
    md += `\n`;
  });
});

md += `## 4 & 5. DTO Documentation\n\n`;
const schemas = spec.components?.schemas || {};
Object.entries(schemas).forEach(([name, schema]) => {
  md += `### ${name}\n`;
  md += `- **Type**: ${schema.type}\n`;
  if (schema.properties) {
    md += `**Properties**:\n`;
    Object.entries(schema.properties).forEach(([propName, propDetails]) => {
      md += `- \`${propName}\`: ${propDetails.type || (propDetails.$ref ? propDetails.$ref.split('/').pop() : 'unknown')}`;
      if (schema.required && schema.required.includes(propName)) md += ` (Required)`;
      if (propDetails.format) md += ` [Format: ${propDetails.format}]`;
      if (propDetails.enum) md += ` [Enum: ${propDetails.enum.join(', ')}]`;
      md += `\n`;
    });
  }
  md += `\n`;
});

md += `## 6. Authentication Flow\n
1. **POST /api/v1/auth/register**: Register new user (Standard or specific roles).
2. **GET /api/v1/auth/verify-email**: Verify email using inbox token.
3. **POST /api/v1/auth/login**: Exchange credentials for \`accessToken\` and \`refreshToken\`.
4. **Authorization Header**: \`Bearer <accessToken>\` attached to subsequent requests.
5. **POST /api/v1/auth/refresh**: Rotate tokens when \`accessToken\` expires.
6. **POST /api/v1/auth/logout**: Invalidate all tokens.
\n`;

md += `## 7. User/Profile Flow\n
- **Registration**: User registers. \`ProfileType\` is \`NONE\`.
- **Role Assignment**: By default, \`PROPERTY_OWNER\` role is assigned.
- **Buyer/Seller Profiles**: To buy or sell, the user hits \`POST /api/v1/buyers\` or \`POST /api/v1/sellers\`. This upgrades \`ProfileType\` to \`BUYER\`, \`SELLER\`, or \`BUYER_SELLER\`.
- **Admin Elevation**: Admin hits \`POST /api/v1/users/{id}/roles/{role}\` to grant staff privileges (e.g. \`VERIFICATION_OFFICER\`).
\n`;

md += `## 8. Role Matrix\n
| Role | Accessible Endpoints (General) | Permissions Required |
|---|---|---|
| Public | \`/auth/**\`, \`/api-docs/**\`, \`/files/**\` | None |
| PROPERTY_OWNER | \`/properties/my\`, \`/insurance/**\`, \`/payments/**\` | \`ROLE_PROPERTY_OWNER\` |
| VERIFICATION_OFFICER | \`/verifications\`, \`/surveys/**\` | \`PERMISSION_VERIFICATION_REVIEW\` |
| LEGAL_OFFICER | \`/legal-reviews/**\` | \`PERMISSION_LEGAL_REVIEW\` |
| REGISTRY_OFFICER | \`/registry-checks/**\` | \`PERMISSION_REGISTRY_CHECK\` |
| ADMINISTRATOR | \`/admin/**\`, \`/users/**\` | \`ROLE_ADMINISTRATOR\` |
\n`;

md += `## 9. Entity Mapping\n
\`User\` (1:1) -> \`Buyer\` / \`Seller\`
\`Seller\` (1:M) -> \`Property\` (ownerId maps to User ID/Email)
\`Property\` (1:M) -> \`Document\`
\`Property\` (1:M) -> \`Verification\` (Workflow State Machine)
\`Verification\` (1:1) -> \`TrustScore\` (Computed upon verification completion)
\`Verification\` (1:1) -> \`Survey\` / \`LegalReview\` / \`RegistryCheck\`
\`Property\` (1:M) -> \`Insurance Policy\`
\`Insurance Policy\` (1:M) -> \`Claim\`
\n`;

md += `## 10. Error Responses\n
Error responses use the RFC 7807 \`ProblemDetail\` format.
\`\`\`json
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
\`\`\`
- 400: Validation Error, Invalid State Transition
- 401: Missing/Invalid JWT Token
- 403: Lacking Required Role/Permission
- 404: Resource Not Found
- 409: Duplicate Data (e.g., email already exists)
- 500: Unexpected Server Error
\n`;

md += `## 11. Pagination\n
All list endpoints (e.g., \`/properties/my\`, \`/users\`) accept:
- \`page\` (default 0)
- \`size\` (default 10 or 20)
- \`sortBy\` (optional)
- \`direction\` (optional, ASC/DESC)

Response wraps data in a \`PagedResponse\` object:
\`\`\`json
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
\`\`\`
\n`;

md += `## 12. File Uploads\n
- **Endpoint**: \`POST /api/v1/properties/{id}/documents\`
- **Multipart Names**: \`file\` (binary), \`documentType\` (enum), \`documentName\` (string)
- **Max Size**: Set by Spring Boot (\`spring.servlet.multipart.max-file-size=50MB\`)
- **Download**: \`GET /files/{filename}\` (Static serving configuration)
\n`;

md += `## 13. Example Requests\n
### POST /api/v1/auth/login
**Request**:
\`\`\`json
{
  "email": "user@mpva.ng",
  "password": "Password123!"
}
\`\`\`
**Response**:
\`\`\`json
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
\`\`\`
\n`;

md += `## 14. Frontend Integration Notes\n
- **Base URL**: \`VITE_API_BASE_URL=http://localhost:8080/api/v1\`
- **Headers**: \`Content-Type: application/json\` (except for \`/documents\` uploads which use \`multipart/form-data\`).
- **Auth**: Pass \`Authorization: Bearer <token>\` in every request except auth/login/register.
- **Service Files**:
  - \`propertiesService.js\` maps to \`/properties\`
  - \`verificationService.js\` maps to \`/verifications\`
  - \`claimsService.js\` maps to \`/insurance/claims\`
  - \`insuranceService.js\` maps to \`/insurance/policies\`
  - \`trustScoreService.js\` maps to \`/trust-scores\`
- **Fallback**: Do not fall back to mock data if the backend returns \`404\`. Surface the error to the user gracefully.
\n`;

md += `## 15. Verification Audit\n
✅ **OpenAPI Auto-generated**: Ensures 100% endpoint coverage.
✅ **DTO Synchronization**: Real-time extraction from Java \`@Schema\` annotations.
✅ **Role Restrictions**: Spring Security \`@PreAuthorize\` and \`.requestMatchers\` validated in \`SecurityConfiguration.java\`.
✅ **Legacy Mock Cleanup**: The frontend has been adapted via Service Wrappers to hit these true API endpoints.

**Note**: A few endpoints present in the frontend \`mockRoutes\` (such as \`/messages\`) do not exist in the backend OpenAPI contract. They should remain mocked until a \`MessageController\` is implemented.
\n`;

fs.writeFileSync('C:\\Users\\DELL\\OneDrive\\Desktop\\API_CONTRACT.md', md);
console.log('API_CONTRACT.md generated successfully.');
