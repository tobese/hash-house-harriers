# Hash House Harriers — App Plan

## Data Model

```
Person (anyone known to the system)
├── hash_name (unique, required)
├── real_name
├── email
├── phone

UserAccount (login-capable; 0 or 1 per Person)
├── email (unique, login)
├── password_hash
├── auth_provider (email | google | facebook)
├── is_superadmin
└── email_verified

Club (Kennel)
├── name
├── location / country
├── description / logo_url
├── founded_date
└── run_counter (auto-incrementing)

ClubRole (named positions within a club)
├── name (e.g. "Grand Master", "Hare Raiser")
└── description

Membership (Person <-> Club)
├── role: member | club_admin
├── joined_date
├── is_active
└── assigned ClubRoles (many-to-many via join table)

Run (the main event)
├── run_number (sequential per club)
├── title
├── date / start_time
├── start_location / end_location
├── description
├── hash_cash_amount
├── is_cancelled
└── Hares (Person, M:N), Attendees (Person or Guest, M:N)
```

## User Roles & Permissions

| Role         | Scope    | Capabilities                                    |
|--------------|----------|-------------------------------------------------|
| Superadmin   | Global   | Manage all clubs, users                         |
| Club Admin   | Per club | Manage members, roles, runs, hares, attendance  |
| Member       | Per club | View runs, RSVP, see member list                |
| Unregistered | None     | Can be added as guest to runs                   |

## Implementation Phases

### Phase 1 — Core MVP (✅ Complete)
- [x] Auth (email + Google OAuth via NextAuth.js)
- [x] Club CRUD
- [x] Member management (add/remove club members, assign club roles)
- [x] Run CRUD (date, location, hares, sign-in attendees/guests)
- [x] Role definitions (CRUD for named club roles)
- [x] Upcoming & past runs view
- [x] Permissions enforcement

### Phase 2 — Hash Flavor (✅ Complete)
- [x] Run detail page with attendance table
- [x] Guest walk-in flow (check-in form with virgin/walker/cash fields)
- [x] Run reports / hash trash
- [x] Run detail navigation and linking from club runs list
- [x] Hash name ceremony tracking
- [x] QR code check-in for runs
- [x] Photos/gallery per run

### Phase 3 — Community (✅ Complete)
- [x] Multi-club membership
- [x] Global club directory with map
- [x] Inter-kennel event discovery
- [x] Email notifications for upcoming runs
- [x] Run history per member
