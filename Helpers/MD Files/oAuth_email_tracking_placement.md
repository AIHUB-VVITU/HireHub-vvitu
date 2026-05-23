# OAuth Email Tracking for Placement Drives

## Opinion
This is a strong and practical feature for HireHub VVIT.

The placement process is currently fragmented because the actual source of truth lives outside the college system. Students apply on company portals, but the college only learns about progress through WhatsApp messages, manual follow-ups, and student self-reporting. That creates delays, missing data, and low transparency.

An OAuth-based email tracking flow is useful because it fits the real placement workflow without depending on company APIs or webhooks. It gives HireHub a direct visibility layer through the one system students already use for placement communication: their college email account.

## What Problem It Solves
- Manual tracking by CDC, HODs, and counselors
- Students forgetting to apply or missing deadlines
- No real-time visibility into application status
- No centralized status for confirmations, assessments, shortlist updates, and interview mails
- No reliable analytics for placement participation

## How I Would Integrate It Into HireHub

### 1. Student consent first
- Student connects their college email through OAuth.
- HireHub only starts tracking after explicit permission.
- Student can enable, pause, or revoke access anytime.

### 2. Secure email scope design
- Request only the minimum required Gmail/Outlook scopes.
- Avoid full mailbox access if possible.
- Use read-only access for placement-related emails.
- Store tokens securely and encrypt them.

### 3. Placement email classification
- Scan only placement-related keywords and sender patterns.
- Detect emails such as:
  - application confirmation
  - assessment link
  - shortlist notification
  - interview schedule
  - rejection mail
- Map emails to company, drive, and stage.

### 4. Automatic status timeline
- Each student gets a placement journey timeline.
- Example stages:
  - drive viewed
  - application pending
  - application submitted
  - assessment received
  - shortlisted
  - interview scheduled
  - selected / rejected

### 5. CDC and counselor dashboard
- CDC sees aggregate status by batch, branch, and company.
- Counselors see students who have not applied or have not responded.
- HOD can view participation by department.

### 6. Smart reminders
- If a drive deadline is near and no application email is found, send reminders.
- If assessment email arrives, notify the student and CDC.
- If shortlist or interview mail arrives, update the dashboard automatically.

### 7. Analytics layer later
- Track application completion rate.
- Track missed opportunities.
- Track company-wise conversion from application to shortlist.
- Track batch-wise placement readiness trends.

## Recommended Data Flow
- Student authorizes Gmail or Microsoft mail.
- Backend stores refresh token securely.
- A background job scans new emails periodically.
- Parsed events are written into HireHub placement records.
- Frontend dashboards read the unified placement tracking data.

## Important Safety Notes
- Make this opt-in, not forced.
- Show a clear privacy policy and data usage explanation.
- Never expose mail content unnecessarily in the UI.
- Store only placement-relevant metadata where possible.
- Provide a disconnect option.

## Best HireHub Positioning
This should be treated as a "Placement Progress Intelligence" feature, not just an email feature.

The value is:
- less manual coordination
- better student accountability
- higher application completion
- stronger reporting for CDC and HODs
- future-ready analytics for the college

## My Recommendation
I would implement this in phases:
1. OAuth connection and token storage
2. Email scanning and event extraction
3. Student timeline UI
4. CDC batch/company tracking dashboard
5. Notifications and analytics
6. Advanced prediction and insights later

## Final View
This is one of the most useful missing features in HireHub because it closes the gap between external company portals and the internal college placement workflow. It makes HireHub a true placement operations system instead of only a notification and application portal.
