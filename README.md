# CampusConnect - Student and Admin Demo Prototype

## What is included

- Student demo login and Student Panel.
- Administrator demo login and Admin Panel.
- Student issue submission with basic form validation.
- Student request list and request details.
- Admin request queue and status updates.
- Shared request data in the same browser using LocalStorage.

## Run the prototype

1. Extract this ZIP file.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Keep the `assets` folder beside those files; it contains the local logo and reusable icons.
4. Open `index.html` in a modern browser (Chrome or Edge recommended).
5. Select Student or Administrator, then use the matching demo credentials below.

## Assets

- `assets/icons/` contains reusable interface and request-category icons.
- `assets/logos/` contains the CampusConnect brand mark.

## Demo login credentials

**Student**
- Email: `student@campusconnect.demo`
- Password: `student123`

**Administrator**
- Email: `admin@campusconnect.demo`
- Password: `admin123`

## Suggested demo flow

1. Sign in as Student.
2. Submit a sample campus issue.
3. Log out.
4. Sign in as Administrator.
5. Open Manage Requests and change the new issue from `Received` to `In progress` or `Resolved`.
6. Log out and sign back in as Student.
7. Open My Requests to view the updated request status.

## Important limitations

This is a front-end academic demonstration only. The email and password checks are performed in browser JavaScript and do not provide secure authentication. Request data is stored in the current browser's LocalStorage. It is not shared across different devices or browsers. There is no real server, database, email notification system or connection to campus staff. Do not enter sensitive personal information.

## Academic integrity note
This ZIP is an AI-generated demonstration/reference build created to illustrate a simple two-role flow. Your lecturer has instructed you to write the HTML, CSS, and JavaScript manually. Do not submit this generated code as your own manual coding. Use it only if your lecturer permits reference examples, study the structure, and recreate the required functionality yourself in your own code. Follow your lecturer's AI-use instructions and declare permitted assistance accurately.
