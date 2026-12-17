Backend test checklist (run after configuring MySQL):
1. Register a student with POST /api/auth/register.
2. Login with POST /api/auth/login and copy the returned token.
3. Submit POST /api/grievances with Authorization: Bearer <token>.
4. Fetch GET /api/grievances/my with the same token.
5. Create an admin by changing a registered account's role to ADMIN in MySQL.
6. Login as admin, then GET /api/admin/grievances and PUT /api/admin/grievances/{id}/status.
