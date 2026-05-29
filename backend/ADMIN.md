Admin account management (secure)

Best practice (secure & professional):

- Do NOT keep admin-creation or password-reset scripts committed in the repository root or `cmd/` where they may be accidentally pushed.
- Keep one-time-use scripts locally in a directory that is ignored by Git, e.g. `backend/.secure/`.
- After using scripts, delete them or move them to an off-repo secure store.
- Always change any generated passwords immediately after first login.

Local usage (from project root):

Create a new admin (one-time):

Bash / Git Bash / WSL:

```bash
cd backend
ADMIN_NAME="Md. Tahmidul Alam Ahad" ADMIN_PHONE="01521733084" ADMIN_PASSWORD="ahad121" ADMIN_LOCATION="Chattogram" go run ./.secure/create_admin.go
```

PowerShell:

```powershell
$env:ADMIN_NAME="Md. Tahmidul Alam Ahad"; $env:ADMIN_PHONE="01521733084"; $env:ADMIN_PASSWORD="ahad121"; $env:ADMIN_LOCATION="Chattogram"; go run ./.secure/create_admin.go
```

Promote an existing user to admin (if user already exists):

```bash
cd backend
PROMOTE_PHONE="01521733084" go run ./.secure/promote_user.go
```

Reset a user's password locally:

```bash
cd backend
SET_PHONE="01521733084" NEW_PASSWORD="newStrongPassword" go run ./.secure/set_password.go
```

Cleanup after use:

```bash
# remove the secure scripts after use
rm -rf backend/.secure
```

Security notes:

- Only run these commands on a trusted machine.
- Do not store admin credentials in plaintext or share them over insecure channels.
- Consider rotating the JWT secret and updating environment secrets after creating an admin.

