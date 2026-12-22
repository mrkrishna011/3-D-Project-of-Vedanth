# Admissions and campus visit requests

The guide posts JSON to `/api/enquiry`. The API records requests. Registration, assessment and appointment confirmation remain with the admissions team. A visit request does not reserve a time slot.

## Local preview

Run `node server.js` and open the address printed by the server. Use fictional test data. The loopback server writes one JSON file per accepted request to `../.vedanth-enquiries` relative to the project. The acknowledgement tells the visitor that only a local copy was created. The server cannot deliver the request to the academy without an approved receiving integration.

Set `VEDANTH_ENQUIRY_DIR` to an absolute private directory outside the web root to change the destination. Keep the directory out of source control, sync folders, uploads and deployment packages. The files contain personal information in plain text. Restrict local access and delete test files when finished. The local writer accepts loopback clients only and is disabled when `VERCEL` is set.

## Production integration

Configure these server-side environment variables on the hosting platform, then redeploy.

| Variable | Purpose |
| --- | --- |
| `VEDANTH_WEBHOOK` | HTTPS URL of an academy-approved admissions receiver |
| `VEDANTH_WEBHOOK_TOKEN` | Secret sent to the receiver as a Bearer token |

Keep these values out of `config.js` and browser code. Use separate settings for preview environments and a test receiver. When both values are set, the webhook takes precedence even on localhost. The site never retries against another destination. An unconfigured Vercel function returns HTTP 503 and the visitor can use the supplied phone or email links.

The receiving service must accept authenticated JSON POSTs and respond with a 2xx status and `{"ok": true}` once the record has been stored. A redirect, rejection, timeout, missing acknowledgement or unavailable integration leaves the form open. The visitor sees an acknowledgement only after confirmation. A timeout may occur after a receiver has stored a record. Reconcile potential duplicates before following up.

### Receiver fields

| Key | Value |
| --- | --- |
| `id` | Unique server-generated request UUID |
| `receivedAt` | UTC timestamp in ISO 8601 format |
| `student`, `parent` | Names, each up to 90 characters |
| `phone`, `email` | Contact phone with 10 to 15 digits and an email address |
| `currentClass` | String containing 9, 10, 11, 12 or other |
| `programme` | mpc, bipc or unsure |
| `campus` | boys, girls or unsure |
| `visit` | yes or no |
| `date` | Preferred visit date in YYYY-MM-DD, checked against India time, or empty |
| `message` | Optional text up to 1,000 characters |
| `consent` | Boolean true |

The endpoint validates input on the server, restricts content type, checks the origin when available, limits JSON size to 12 KiB and caps attempts per client within each active process. This last check is local to a server instance. For public traffic, configure platform-level abuse controls and confirm proxy IP handling. Restrict access at the receiver, agree on retention, verify parental consent wording with the academy, and publish the approved privacy information before collecting real student data.

## Public information

Update the phone numbers, address, links and academy name in `config.js`. Leave `academicYear` empty until the admissions campaign is confirmed. The map points to the landmark supplied by the academy. The WhatsApp destination is the admissions chat linked in the Word draft. Verify these contacts again before launch.
