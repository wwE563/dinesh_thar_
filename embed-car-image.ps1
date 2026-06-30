# embed-car-image.ps1
# This script reads the uploaded car image and saves it to the project images folder

$src = "C:\Users\SAGAR\.gemini\antigravity\brain\1562113a-7eda-4fa4-bb3f-f053487e3293\media__1782731771645.png"
$dst = "C:\Users\SAGAR\.gemini\antigravity\scratch\thar-buying-portal\images\thar_hero.png"

try {
    [System.IO.File]::Copy($src, $dst, $true)
    Write-Host "SUCCESS: Car image copied to $dst"
} catch {
    Write-Host "ERROR: $_"
    
    # Fallback: try reading bytes
    try {
        $bytes = [System.IO.File]::ReadAllBytes($src)
        [System.IO.File]::WriteAllBytes($dst, $bytes)
        Write-Host "SUCCESS via bytes: Car image copied to $dst"
    } catch {
        Write-Host "FALLBACK ERROR: $_"
    }
}
