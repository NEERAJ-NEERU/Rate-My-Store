# Register test users via API

$users = @(
    @{ name="Admin User Account Admin"; email="admin@ratemystore.com"; password="test123"; role="admin"; address="Admin Office, Tech Street" },
    @{ name="John Michael Store Owner"; email="john@example.com"; password="test123"; role="owner"; address="123 Main Street, New York, NY" },
    @{ name="Jane Anderson Store Owner"; email="jane@example.com"; password="test123"; role="owner"; address="456 Oak Avenue, Los Angeles, CA" },
    @{ name="Mike Johnson Regular User"; email="mike@example.com"; password="test123"; role="user"; address="789 Pine Road, Chicago, IL" },
    @{ name="Sarah Williams Regular User"; email="sarah@example.com"; password="test123"; role="user"; address="321 Elm Street, Boston, MA" },
    @{ name="Robert Brown Regular User"; email="robert@example.com"; password="test123"; role="user"; address="654 Maple Drive, Seattle, WA" }
)

foreach ($user in $users) {
    $body = $user | ConvertTo-Json
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/signup" `
            -Method POST `
            -Headers @{ "Content-Type" = "application/json" } `
            -Body $body `
            -ErrorAction Stop
        
        $result = $response.Content | ConvertFrom-Json
        Write-Host "✓ Registered $($user.email)" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response -and $_.Exception.Response.StatusCode -eq 400) {
            Write-Host "! $($user.email): User already exists" -ForegroundColor Yellow -BackgroundColor Black
        } else {
            Write-Host "✗ Error registering $($user.email): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    Start-Sleep -Milliseconds 200
}

Write-Host "`nUser registration complete! Use password: test123" -ForegroundColor Yellow -BackgroundColor Black
