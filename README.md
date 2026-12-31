# Nexuusinfra

Responsive multi-page corporate website; semantic HTML5, CSS and dependency-free JavaScript.
Run `python3 -m http.server 8080` from the site root for local preview.

## Content and deployment
Cloudflare Pages root directory; no build step. Domain https://nexuusinfra.com.
Home retains the original plant carousel and sector scroller. Secondary pages: About, Our Business, Projects, Pump Rental, Insights, Careers, Contact.
Plant photos and pump reference photo are supplied by the site owner; TrackMyRMC icon is the official asset from goldetech1208/Track-My-RMC, frontend/assets/images/play-store-icon-512.png.
Project sectors and grade examples are illustrative, not confirmed contracts or product inventory. Pump model/availability must be confirmed on enquiry.
All 5 requested departmental addresses are published as mailto links. Hosting and mailbox activation are separate; check mail delivery before advertising externally.
Forms run locally and open WhatsApp; no website data storage. The theoretical rectangular volume estimator is for planning only.

## RMC delivery booking
`booking.html` collects delivery and optional pumping requirements, captures a fresh selfie via local camera access and previews a site photo. Photos and booking data are not uploaded or retained by the website. The customer opens the prefilled WhatsApp chat at +91 86693 40309, sends the text and attaches photos, or uses the device's file-sharing sheet where supported. No slot is reserved until the owner replies. The live selfie capture is not identity or liveness verification. Camera access requires HTTPS (localhost is sufficient for testing); no API token, Worker, database or R2 bucket is needed.
