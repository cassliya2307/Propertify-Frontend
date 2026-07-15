$ErrorActionPreference = 'Stop'
$baseUrl = "http://localhost:8080"
$email = "smoketest$(Get-Date -Format 'yyyyMMddHHmmss')@propertify.ng"

Write-Host "--- INITIALIZING TEST SUITE ---"
# 1. Register & Login
$regBody = @{ email = $email; phoneNumber = "08099$(Get-Date -Format 'HHmmss')"; password = "Password123!"; firstName = "Test"; lastName = "Runner" } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/register" -Method Post -Body $regBody -ContentType "application/json" | Out-Null
$loginResp = Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/login" -Method Post -Body (@{ email = $email; password = "Password123!" } | ConvertTo-Json) -ContentType "application/json"
$token = $loginResp.data.accessToken
$headers = @{ "Authorization" = "Bearer $token" }

# 2. Get Endpoints from Swagger
$json = Get-Content "C:\Users\DELL\OneDrive\Desktop\mpva-frontend\docs\mpva-backend-api-docs.json" | ConvertFrom-Json
$paths = $json.paths.psobject.properties

Write-Host "--- RUNNING SMOKE TESTS FOR ALL ENDPOINTS ---"

foreach ($path in $paths) {
    $endpointUrl = $path.Name
    # Replace path variables with dummy values
    $endpointUrl = $endpointUrl -replace "\{id\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{propertyId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{sellerId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{verificationRequestId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{verificationId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{policyId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{reportId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{entityId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{policyNumber\}", "POL-12345"
    $endpointUrl = $endpointUrl -replace "\{documentId\}", "123e4567-e89b-12d3-a456-426614174000"
    $endpointUrl = $endpointUrl -replace "\{key\}", "test_key"
    $endpointUrl = $endpointUrl -replace "\{role\}", "ADMIN"
    $endpointUrl = $endpointUrl -replace "\{reference\}", "REF-123"
    
    $methods = $path.Value.psobject.properties
    foreach ($method in $methods) {
        $httpMethod = $method.Name.ToUpper()
        $fullUrl = "$baseUrl$endpointUrl"
        
        # Skip logout so we don't kill our token
        if ($fullUrl -match "/logout" -or $fullUrl -match "/refresh") { continue }
        
        Write-Host "Testing [$httpMethod] $endpointUrl" -NoNewline
        try {
            if ($httpMethod -eq "GET" -or $httpMethod -eq "DELETE") {
                $resp = Invoke-RestMethod -Uri $fullUrl -Method $httpMethod -Headers $headers -ContentType "application/json"
            } else {
                $resp = Invoke-RestMethod -Uri $fullUrl -Method $httpMethod -Headers $headers -Body "{}" -ContentType "application/json"
            }
            Write-Host " ? ? SUCCESS (200)"
        } catch {
            $err = $_.Exception.Message
            if ($err -match "\((.*?)\)") {
                $statusCode = $matches[1]
                Write-Host " ? ? FAILED ($statusCode)"
            } else {
                Write-Host " ? ? FAILED ($err)"
            }
        }
    }
}
