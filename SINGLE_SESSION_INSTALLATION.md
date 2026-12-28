# Single interactive session for Wiki.js 2.5.298

## Behavior

- Covers Local, Google, LDAP / Active Directory and OAuth interactive login.
- The active session is claimed only after TFA and mandatory password-change steps are complete.
- A second login is rejected while the user's current session is unexpired.
- Authenticated browser activity renews the 24-hour inactivity window.
- Logout removes only the matching session.
- Administrators with `manage:users` or `manage:system` can release a user's session through GraphQL.
- API keys remain independent of browser sessions.

## Deployment

1. Back up the Wiki.js application directory and PostgreSQL database.
2. Deploy the changed files from this branch to the matching Wiki.js 2.5.298 installation.
3. Start Wiki.js. The standard migration runner creates the `userSessions` table.
4. Confirm the migration completed successfully in the Wiki.js startup log and database migration table.
5. Sign in as a test user, then attempt a second login for that account in another browser. The second login must be rejected.
6. Verify logout permits a new login and administrator release permits a new login.
7. Test each configured provider and TFA before production rollout.

## Administrator release mutation

Run through the authenticated GraphQL endpoint with a user ID:

```graphql
mutation {
  users {
    releaseSession(id: 3) {
      responseResult {
        succeeded
        message
      }
    }
  }
}
```

Replace `3` with the target user ID. System accounts (IDs 1 and 2) are protected.

## Notes

- The inactivity timeout is 24 hours from the last authenticated browser request.
- Existing sessions created before deployment have no session row; users must sign in again after deployment.
- This is a source customization for Wiki.js 2.5.298. Validate in a staging copy before production use.
