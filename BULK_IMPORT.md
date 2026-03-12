# Bulk Employee Import

## Requirements
- A Firebase service account JSON file
- Node 18+

## Prepare

Set the service account path:

```
$env:FIREBASE_SERVICE_ACCOUNT = "C:\path\to\service-account.json"
```

(Optional) Use a custom input file:

```
$env:EMPLOYEES_FILE = "data\employees.tsv"
```

## Dry run

```
node scripts/import-employees.js
```

## Apply

```
node scripts/import-employees.js --apply
```

## Input format

Tab-separated values:

```
NAME<TAB>OFFICE
```

Example:

```
Juan Dela Cruz	RO-ORD
```

