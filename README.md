# CampusConnect – Student and Admin Demo Prototype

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

## Academic Integrity and AI Use Declaration

I developed the CampusConnect prototype through my own practical work, manually working on the project files and developing the application structure and interface.

During development, I used AI tools for assistance with understanding code, solving programming problems and implementing or improving selected functionalities. The specific areas where I received AI assistance included:

- Developing the email and password login functionality.
- Implementing the search bar.
- Developing the filtering functionality.
- Connecting student-submitted requests to the administrator panel using browser LocalStorage.
- Implementing request status updates in the administrator panel and displaying the updated status in the student panel.

I reviewed the AI-assisted suggestions, worked with the code and tested the relevant features during development. I remain responsible for the final prototype and its functionality, and I can explain the main features and technical decisions used in the project.
