param(
  [string]$StackName = "elora-couture-sync",
  [string]$Region = "ap-south-1",
  [string]$BucketName = "elora-couture-portal-$(Get-Random -Minimum 10000 -Maximum 99999)"
)

$ErrorActionPreference = "Stop"

Write-Host "Deploying AWS SAM stack ($StackName) in $Region with S3 bucket $BucketName..."
sam deploy `
  --template-file "$PSScriptRoot\template.yaml" `
  --stack-name $StackName `
  --region $Region `
  --capabilities CAPABILITY_IAM `
  --resolve-s3 `
  --parameter-overrides WebsiteBucketName=$BucketName

$outputs = aws cloudformation describe-stacks --stack-name $StackName --region $Region --query "Stacks[0].Outputs" | ConvertFrom-Json
$siteUrl = ($outputs | Where-Object { $_.OutputKey -eq "WebsiteURL" }).OutputValue
$apiUrl  = ($outputs | Where-Object { $_.OutputKey -eq "ApiBaseUrl" }).OutputValue

Write-Host "Uploading index.html to s3://$BucketName/index.html ..."
aws s3 cp "$PSScriptRoot\..\index.html" "s3://$BucketName/index.html" --content-type "text/html; charset=utf-8" --region $Region

Write-Host ""
Write-Host "Deployment Complete!"
Write-Host "Live Website URL : $siteUrl"
Write-Host "Cloud Sync API   : $apiUrl"
Write-Host "Next step: Sign in to Admin CMS -> Tab '11. AWS Cloud Sync', paste Cloud Sync API, check Enable Live Sync, and click Save Config."
