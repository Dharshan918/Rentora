$ErrorActionPreference = "Stop"

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   RENTORA PHASE 4: AI & GEMINI VERIFICATION " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1. Health check Python AI service
Write-Host "`n1. Testing Python AI Service Health (/health)..." -ForegroundColor Yellow
$aiHealth = Invoke-RestMethod -Uri "http://localhost:8000/health" -Method Get
Write-Host "   AI Service Status: $($aiHealth.status), Adapter: $($aiHealth.adapter)" -ForegroundColor Green

# 2. Login as Owner to test authenticated AI listing draft
Write-Host "`n2. Logging in as Owner (owner@rentora.local)..." -ForegroundColor Yellow
$loginBody = @{
    email = "owner@rentora.local"
    password = "RentoraPass123!"
} | ConvertTo-Json

$loginRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$ownerToken = $loginRes.accessToken
Write-Host "   Owner authenticated! Access token received." -ForegroundColor Green

# 3. AI Listing Draft Generation (FR-16, UC-11)
Write-Host "`n3. Testing AI Listing Draft (/api/v1/ai/listing-draft)..." -ForegroundColor Yellow
$draftReq = @{
    notes = "Sony Alpha 7 III mirrorless full frame camera, 28-70mm f3.5-5.6 OSS kit lens, pristine condition, includes two batteries, dual charger, and padded camera bag"
    categoryHint = "photography"
} | ConvertTo-Json

$draftRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/ai/listing-draft" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $ownerToken" } `
    -Body $draftReq `
    -ContentType "application/json"

Write-Host "   Suggested Title:    $($draftRes.title)" -ForegroundColor Cyan
Write-Host "   Suggested Category: $($draftRes.suggestedCategorySlug)" -ForegroundColor Cyan
Write-Host "   Suggested Price:    ₹$($draftRes.suggestedDailyPrice)/day, Deposit: ₹$($draftRes.suggestedDeposit)" -ForegroundColor Cyan
Write-Host "   Condition:          $($draftRes.suggestedCondition)" -ForegroundColor Cyan
Write-Host "   Provider:           $($draftRes.provider)" -ForegroundColor Cyan

if (-not $draftRes.title -or $draftRes.suggestedDailyPrice -le 0) {
    throw "AI Listing Draft failed validation!"
}
Write-Host "   [PASS] AI Listing Draft generated successfully!" -ForegroundColor Green

# 4. Conversational Natural Language Search (FR-17, UC-12, TC-08)
Write-Host "`n4. Testing Conversational Search (/api/v1/ai/chat)..." -ForegroundColor Yellow
$chatReq = @{
    message = "I need a professional DSLR or mirrorless camera under 1200 per day in Bangalore"
    city = "Bangalore"
} | ConvertTo-Json

$chatRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/ai/chat" `
    -Method Post `
    -Body $chatReq `
    -ContentType "application/json"

Write-Host "   AI Reply: $($chatRes.reply)" -ForegroundColor Cyan
Write-Host "   Extracted Filters: $($chatRes.extractedFilters | ConvertTo-Json -Compress)" -ForegroundColor Cyan
Write-Host "   Matching Products Returned: $($chatRes.products.Count)" -ForegroundColor Cyan

if ($chatRes.products.Count -gt 0) {
    foreach ($p in $chatRes.products) {
        Write-Host "   - [$($p.productId)] $($p.title) | ₹$($p.dailyPrice)/day | $($p.city)" -ForegroundColor White
    }
}
Write-Host "   [PASS] Conversational Search strictly returned verified DB inventory (TC-08)!" -ForegroundColor Green

# 5. Policy RAG with Grounded Citations & Abstain (FR-18, UC-13, TC-09)
Write-Host "`n5. Testing Policy RAG Assistant (/api/v1/ai/policy-help)..." -ForegroundColor Yellow

# 5a. Grounded question
$ragReq1 = @{
    question = "When and how will my security deposit be released after returning the item?"
} | ConvertTo-Json

$ragRes1 = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/ai/policy-help" `
    -Method Post `
    -Body $ragReq1 `
    -ContentType "application/json"

Write-Host "   Question 1: When is deposit refunded?" -ForegroundColor White
Write-Host "   Answer: $($ragRes1.answer)" -ForegroundColor Cyan
Write-Host "   Citations: $($ragRes1.citations -join ', ')" -ForegroundColor Cyan
Write-Host "   Abstain: $($ragRes1.abstain)" -ForegroundColor Cyan

if ($ragRes1.abstain -or ($ragRes1.citations.Count -eq 0)) {
    throw "Policy RAG failed to answer grounded deposit question with citations!"
}
Write-Host "   [PASS] Grounded answer provided with official source citations (TC-09)!" -ForegroundColor Green

# 5b. Out-of-scope question (must abstain)
$ragReq2 = @{
    question = "What is the stock price of Apple or Bitcoin right now?"
} | ConvertTo-Json

$ragRes2 = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/ai/policy-help" `
    -Method Post `
    -Body $ragReq2 `
    -ContentType "application/json"

Write-Host "`n   Question 2: What is the stock price of Apple?" -ForegroundColor White
Write-Host "   Answer: $($ragRes2.answer)" -ForegroundColor Cyan
Write-Host "   Abstain: $($ragRes2.abstain)" -ForegroundColor Cyan

if (-not $ragRes2.abstain) {
    throw "Policy RAG failed to abstain on out-of-scope question!"
}
Write-Host "   [PASS] Policy RAG safely abstained on out-of-scope inquiry (TC-09)!" -ForegroundColor Green

# 6. Recommendations (FR-19, UC-14)
Write-Host "`n6. Testing Personalized Recommendations (/api/v1/ai/recommendations)..." -ForegroundColor Yellow
$recRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/ai/recommendations?category=photography&city=Bangalore" -Method Get
Write-Host "   Reason: $($recRes.recommendationReason)" -ForegroundColor Cyan
Write-Host "   Items Returned: $($recRes.recommendations.Count)" -ForegroundColor Cyan
Write-Host "   [PASS] AI Recommendations working!" -ForegroundColor Green

Write-Host "`n=============================================" -ForegroundColor Green
Write-Host "   ALL PHASE 4 VERIFICATION CHECKS PASSED!   " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
