# Northside Training Centre – IT Support Tickets

## 1. Project overview

This web application was developed for the ICTPRG535 Build Advanced User Interfaces assessment. It replaces Northside Training Centre's spreadsheet-based IT support ticket process with a shared web application connected to a hosted PostgreSQL database.

The application allows staff to:

- Create support tickets using an employee name, department, issue type and issue description.
- View, edit and delete individual support tickets.
- Search tickets by employee name, department, reference number, issue type, description or status.
- Filter active tickets (Open and In Progress) and completed tickets (Resolved and Closed).
- Review previous issues by searching completed ticket history.

Completed tickets remain in the database unless explicitly deleted. Employee last names and email addresses are not collected following assessor feedback.

This is an educational demonstration using fictional records. Authentication is outside the agreed assessment scope. The database policies below permit anonymous access and are not appropriate for a public production system containing real employee information.

## 2. Technologies and prerequisites

The project uses React, TypeScript, Vite, Material UI (MUI), React Router, Supabase (PostgreSQL), GitHub and Vercel.

Before installing, ensure you have:

- Node.js and npm compatible with the Vite version in `package.json` (a supported Node.js release; the project was developed using Node.js 26).
- Git.
- A code editor, such as Visual Studio Code.
- A modern web browser.
- A Supabase account and project.
- A GitHub and Vercel account if deploying online.

Check your local tools:

```bash
node -v
npm -v
git --version
```

## 3. Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/ShuaibKangan/northside_ticket_support.git
cd northside_ticket_support
npm ci
```

If you do not have a package lock file, use `npm install` instead. The dependencies in `package.json` include React, React DOM, React Router, Material UI, Emotion and the Supabase JavaScript client. npm installs these automatically along with the TypeScript and Vite development tools.

If using Windows PowerShell and npm scripts are blocked by the execution policy, use Command Prompt or run `npm.cmd` in place of `npm`.

## 4. Environment variables

Create a file named `.env.local` in the root directory, alongside `package.json`. Add the following variables and replace the placeholder values with your own Supabase project URL and publishable key:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

The Supabase client in `src/lib/supabase.ts` reads these values using `import.meta.env`. Restart the development server after changing the file.

Do not place `.env.local` inside `src`. Do not commit it to GitHub. Vite exposes `VITE_` variables in the browser bundle, so use only the browser-safe Supabase publishable key, never a secret key, service-role key or database password.

## 5. Database setup

Create a Supabase project, then open its SQL Editor. Run the following SQL once in a **new, empty assessment database**. If using the existing Northside project, skip table creation; do not recreate or drop its existing tables.

### Create the database tables

```sql
CREATE TABLE public.employee (
    employee_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_name VARCHAR(100) NOT NULL,
    employee_role VARCHAR(100),
    employee_department VARCHAR(100) NOT NULL,
    CHECK (LENGTH(TRIM(employee_name)) > 0),
    CHECK (LENGTH(TRIM(employee_department)) > 0)
);

CREATE TABLE public.it (
    it_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    CHECK (LENGTH(TRIM(department_name)) > 0)
);

CREATE TABLE public.support_ticket (
    reference_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES public.employee(employee_id),
    it_id INTEGER NOT NULL REFERENCES public.it(it_id),
    category VARCHAR(50) NOT NULL,
    issue VARCHAR(2000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Open',
    CHECK (category IN ('Hardware', 'Software', 'Network', 'Other')),
    CHECK (LENGTH(TRIM(issue)) > 0),
    CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed'))
);
```

Each support ticket references one employee and one IT department. An employee can have multiple tickets. Ticket status determines whether it appears in the active or completed section; completed tickets do not require a separate table.

### Configure database access

For the assessment demonstration, enable Row Level Security and grant the anonymous browser role the access required by the application:

```sql
ALTER TABLE public.employee ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.it ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT, INSERT ON public.employee TO anon;
GRANT SELECT ON public.it TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.support_ticket TO anon;

CREATE POLICY "Read employees"
ON public.employee FOR SELECT TO anon USING (true);

CREATE POLICY "Create employees"
ON public.employee FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Read IT departments"
ON public.it FOR SELECT TO anon USING (true);

CREATE POLICY "Read support tickets"
ON public.support_ticket FOR SELECT TO anon USING (true);

CREATE POLICY "Create support tickets"
ON public.support_ticket FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Update support tickets"
ON public.support_ticket FOR UPDATE TO anon
USING (true) WITH CHECK (true);

CREATE POLICY "Delete support tickets"
ON public.support_ticket FOR DELETE TO anon USING (true);
```

These policies intentionally permit unauthenticated ticket CRUD operations for the simulated assessment. Use fictional data only. A real production deployment would require authentication and restrictive access policies.

### Insert the required IT department

The ticket creation page looks for an IT department named `IT Support`. Insert it before creating tickets:

```sql
INSERT INTO public.it (department_name)
VALUES ('IT Support')
ON CONFLICT (department_name) DO NOTHING;
```

You can now create fictional employees and tickets through the web application. No manual employee or ticket inserts are required.

The application identifies returning employees using an exact match of their name and department. This is suitable for a small demonstration, but it cannot reliably distinguish staff with identical names and departments. A production system should use a unique staff identifier and stronger data-integrity rules.

## 6. Running locally

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed in the terminal, normally `http://localhost:5173/`. The application should display the homepage with buttons for creating and viewing support tickets. Press Ctrl+C to stop the development server.

### Application routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage |
| `/tickets/create` | Create a support ticket |
| `/tickets` | Search, filter and browse support tickets |
| `/tickets/:id` | View an individual support ticket |
| `/tickets/:id/edit` | Edit ticket category, description and status |

## 7. Building for production

Run:

```bash
npm run build
```

The build script runs TypeScript compilation and Vite's production build. Generated files are placed in `dist/`.

To preview the generated build locally, run:

```bash
npm run preview
```

Open the URL printed by Vite. A large JavaScript chunk warning may appear during building. This is a performance warning rather than a compilation failure if the build otherwise succeeds.

## 8. Deployment to Vercel

1. Push the application source to GitHub.
2. Sign into Vercel and import the GitHub repository as a Vite project.
3. Set the build command to `npm run build` and the output directory to `dist` if not automatically detected.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the project's environment variables for Production and any other environments you intend to use.
5. Deploy the project. If environment variables are changed after deployment, redeploy so Vite includes the new values in the build.
6. Verify the homepage, ticket creation, ticket search, viewing, editing, status filtering, deletion and direct navigation to ticket URLs using fictional records.

The repository includes a `vercel.json` rewrite configuration so React Router routes work when accessed directly or refreshed:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 9. Troubleshooting

| Problem | Possible solution |
| --- | --- |
| Blank page or `supabaseUrl is required` | Confirm `.env.local` is alongside `package.json`, check the variable names and restart Vite. On Vercel, check the environment variables and redeploy. |
| Ticket creation fails because the IT department cannot be found | Verify that the `it` table contains a row named `IT Support`. |
| Database permission error | Check the database grants and Row Level Security policies for the `anon` role. Do not use a secret key to bypass permissions. |
| Multiple employee records returned | Check for duplicate employee name and department combinations. Do not delete employee records without checking their linked tickets. |
| Vercel reports `Cannot find module` but Windows builds successfully | Check that import paths exactly match filename capitalisation, for example `Header.tsx`, `Footer.tsx` and `HomePage.tsx`. Linux is case-sensitive. |
| Vercel builds older source code | Run `git status`, commit pending changes, push to `origin/main` and confirm the deployment uses the latest commit. |
| Refreshing a ticket page returns 404 | Confirm that `vercel.json` exists at the repository root with the SPA rewrite and has been pushed to GitHub. |
| Port 5173 is already in use | Stop the other Vite process, or use the alternative local URL displayed by Vite. |
| PowerShell blocks npm scripts | Use Command Prompt or run `npm.cmd run dev` in PowerShell. |
| Large JavaScript chunk warning | This warning does not prevent a successful build; code splitting can be considered as a future performance improvement. |

## 10. Repository and project scope

GitHub: https://github.com/ShuaibKangan/northside_ticket_support

This project is intended for the simulated Northside Training Centre assessment. It does not implement authentication, email or SMS notifications, or a separate mobile application. Employee names and issue descriptions used for demonstrations should be fictional.
