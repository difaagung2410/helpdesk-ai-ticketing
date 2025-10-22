# App Flow Document

## Onboarding and Sign-In/Sign-Up

When a new user arrives at the Helpdesk AI Ticketing System, they first land on the public welcome page. This page offers a concise introduction to the platform’s purpose and a clear invitation to create an account. Below the introduction, the user finds two prominent buttons: one for signing in and another for signing up. If the user chooses to sign up, they are guided to a registration form that requests their name, email address, and a password. After completing these fields and submitting the form, the system validates the inputs and, on success, creates a new user record in the PostgreSQL database via the Drizzle ORM. The user then receives a confirmation on screen and is automatically redirected to the main dashboard.

If a returning user clicks on the sign-in button instead, they are taken to a login page where they enter their registered email and password. The system checks these credentials against stored values and, on success, initiates a secure session with a JSON Web Token stored in an HttpOnly cookie. If the credentials do not match, a friendly error message appears below the form explaining that the email or password is incorrect. For those who have forgotten their password, a link labeled “Forgot Password?” leads to a recovery page. On this page, the user provides their email address and requests a reset link. The application sends an email via a configured mailer service containing a secure one-time link. When the user clicks this link, they are brought to a reset page where they can enter a new password. After successful password reset, they can sign in normally.

A signed-in user can always sign out by clicking the profile avatar in the header, which opens a dropdown menu containing a “Logout” option. Selecting this option clears the authentication token and returns the user to the public welcome page.

## Main Dashboard or Home Page

Immediately after signing in, the user lands on the dashboard. The dashboard features a persistent sidebar on the left and a fixed header at the top. In the sidebar, the user sees navigation links for Dashboard, My Tickets, Create Ticket, AI Assistant, Settings, and Logout. The header contains a theme toggle for light and dark mode, a notification bell icon for system alerts, and the user’s avatar for quick access to profile actions.

The center of the dashboard displays a dynamic table of tickets. Each row shows ticket title, creation date, current status badge, and a short summary. Above the table is a filter bar where the user can filter tickets by status or search by keyword. At the bottom of the table is pagination controls for navigating through pages of tickets. On the top right corner of this table section is a “New Ticket” button that opens the ticket creation flow.

From the dashboard, the user can click any ticket row to navigate to its detailed view page. They can also switch to My Tickets to see only the tickets they created. The Create Ticket link in the sidebar leads directly to the ticket creation form, and the AI Assistant link opens the chat interface for asking questions.

## Detailed Feature Flows and Page Transitions

### Ticket Creation Flow

When the user chooses to create a new ticket, they arrive at a full-page form that prompts for a title and description. After filling in these fields and submitting, the frontend calls the POST /api/tickets endpoint. If the server accepts the data, a green toast notification appears confirming ticket creation. The user is then redirected back to the dashboard, where the new ticket appears at the top of the list with its status set to “open.” If validation fails—for example, if the description is too short—error messages display below the corresponding fields.

### Ticket Viewing and Status Updates

Clicking on a ticket row leads the user to a page with the route /dashboard/tickets/[id]. This detailed view shows all ticket information, including title, full description, creation date, update history, and comments. If the user has an agent role, they see a status dropdown that allows changing the ticket status to on-progress, resolved, or done. Upon selecting a new status and clicking “Update Status,” a PATCH request is sent to /api/tickets/[id]. On success, the page reloads to reflect the new status badge and a toast notification confirms the change. Regular users cannot see or use the status dropdown and only see the current status.

### AI Assistant Flow

The AI Assistant is accessible either by clicking the “AI Assistant” link in the sidebar or by using a floating chat icon over the dashboard. Activating the assistant opens a modal chat window. The user types a question and presses send. The frontend calls POST /api/ai/ask with the user’s query. The backend forwards this to the configured AI provider, streams back the response, and the assistant displays it line by line in the chat interface. If the AI service returns an error, the chat window shows a message explaining the failure and suggests retrying.

### Navigation and Logout Flow

At any point, the user can switch pages by using the sidebar links or header logo to return to the dashboard. Clicking the avatar in the header opens a menu where “Logout” ends the session. The user then sees the public welcome page and must sign in again to access the dashboard.

## Settings and Account Management

Within the sidebar, clicking “Settings” navigates the user to a profile page where they can update their name, email, and password. Upon submitting changes, a PATCH request is sent to /api/users/[id]. The system validates each field, and on success, displays a confirmation message. For password changes, the user must enter their current password followed by the new password twice. If the current password is incorrect or the new passwords do not match, inline error messages guide the user to correct the inputs. Notification preferences—such as opting in for email alerts on status changes—are managed on the same page. Changes to preferences are saved with the profile update.

After saving settings, the user can return to the dashboard by clicking the Dashboard link in the sidebar or the home icon in the header.

## Error States and Alternate Paths

If the user attempts to sign in with invalid credentials, the login form displays an error message and highlights the problematic fields. During ticket creation or updating, if the network connection fails, a full-screen toast appears advising the user to check their connection and retry. When a user without agent privileges tries to access the status dropdown or agent-only routes, the system returns a 403 response and shows a permission error page with a link back to the dashboard. If an API call times out or the backend returns a server error, the application shows a generic error banner at the top of the page and offers a retry button. For any undefined route—such as a mistyped URL—the user sees a friendly 404 page with a button to navigate back to the dashboard or the welcome page, depending on their authentication state.

## Conclusion and Overall App Journey

In summary, a new user discovers the platform on the public welcome page and signs up with an email and password. After confirming their account, they sign in and arrive at the dashboard, which provides a clear overview of existing tickets and navigation to core features. From there, they can create a ticket, view its details, and consult the AI Assistant for guidance. An agent can update ticket statuses and add comments. Users manage their profile and notification preferences in settings, and they can sign out easily from any page. Throughout the experience, the app handles errors gracefully and provides clear paths back to normal operation, ensuring a smooth end-to-end journey from initial sign-up to everyday helpdesk usage.