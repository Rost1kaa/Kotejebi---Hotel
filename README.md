# კოტეჯები (Kotejebi Hotel)

Next.js App Router + TypeScript + Tailwind + Supabase + PostgreSQL პროექტი კოტეჯების გაქირავება/დაჯავშნისთვის.

## 1) რა გჭირდება წინასწარ

- Node.js `20+`
- npm `10+`
- Supabase პროექტი (Auth + Postgres)
- Stripe ანგარიში (ტესტ რეჟიმი საკმარისია ლოკალურად)
- Cloudinary ანგარიში
- Google reCAPTCHA v2 (checkbox)
- Formspree ფორმა (`/f/xxxxxxx`)

## 2) პროექტის დაკლონვა და ინსტალაცია

```bash
git clone https://github.com/Rost1kaa/Kotejebi---Hotel.git
cd Kotejebi---Hotel
npm install
```

## 3) Environment Variables კონფიგი

`.env.local` შექმენი პროექტის root-ში (არ დაკომიტო):

```bash
cp .env.example .env.local
```

ან Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

შეავსე `.env.local`:

```env
# Client-safe
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_PUBLIC_ANON_KEY"
NEXT_PUBLIC_RECAPTCHA_SITE_KEY="YOUR_RECAPTCHA_V2_SITE_KEY"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_FORMSPREE_ENDPOINT="https://formspree.io/f/xxxxxxx"

# Server-only
RECAPTCHA_SECRET_KEY="YOUR_RECAPTCHA_SECRET_KEY"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
DATABASE_URL="postgresql://postgres:password@db.host.supabase.co:5432/postgres"
```

## 4) Supabase დაყენება (აუცილებელი)

### 4.1 პროექტის API keys

Supabase Dashboard -> **Project Settings** -> **API**

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 4.2 SQL მიგრაციები (მონაცემთა ბაზა)

Supabase Dashboard -> **SQL Editor**-ში გაუშვი ეს ფაილები ამ რიგით:

1. `sql/20260222_auth_rate_limits.sql`
2. `sql/20260222_profiles_cottages.sql`

ეს შექმნის:

- `auth_rate_limits` (DB-based rate limiting auth-ისთვის)
- `profiles` (`is_admin` როლით)
- `cottages` (listing-ები)
- trigger-ები, RLS policies, admin ფუნქციები

### 4.3 Google OAuth Redirect-ები

Auth -> URL Configuration:

- Site URL: `http://localhost:3000`
- დამატებითი Redirect URL:
  - `http://localhost:3000/auth/callback`

Auth -> Providers -> Google:

- Enable Google Provider
- Client ID/Secret შეიყვანე Google Cloud-იდან

Google Cloud Console-ში:

- Authorized redirect URI-ში დაამატე:
  - `https://<your-project-ref>.supabase.co/auth/v1/callback`

### 4.4 პირველი admin-ის შექმნა

1. დარეგისტრირდი საიტზე ჩვეულებრივად
2. SQL Editor-ში გაუშვი:

```sql
update public.profiles
set is_admin = true
where id = 'YOUR_USER_UUID';
```

`YOUR_USER_UUID` შეგიძლია ნახო Supabase -> Auth -> Users.

## 5) reCAPTCHA v2 დაყენება

Google reCAPTCHA Admin-ში შექმენი **reCAPTCHA v2 Checkbox**:

- Site Key -> `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
- Secret Key -> `RECAPTCHA_SECRET_KEY`
- Domains-ში დაამატე:
  - `localhost`
  - production domain (თუ გაქვს)

## 6) Cloudinary დაყენება

Cloudinary Dashboard-იდან აიღე:

- Cloud name -> `CLOUDINARY_CLOUD_NAME`
- API Key -> `CLOUDINARY_API_KEY`
- API Secret -> `CLOUDINARY_API_SECRET`

Admin panel (`/admin`) იყენებს signed upload flow-ს. Secret client-ზე არ გადის.

## 7) Stripe დაყენება

Stripe Dashboard -> Developers -> API keys:

- Secret key -> `STRIPE_SECRET_KEY`

Checkout API route: `src/app/api/stripe/checkout/route.ts`

> შენიშვნა: `STRIPE_WEBHOOK_SECRET` env მზად არის, მაგრამ ამ ეტაპზე webhook route ცალკე არ არის დამატებული.

## 8) Formspree (Contact გვერდი)

Formspree-ში შექმენი form და endpoint ჩასვი:

- `NEXT_PUBLIC_FORMSPREE_ENDPOINT="https://formspree.io/f/xxxxxxx"`

Contact გვერდი: `/contact`

## 9) ლოკალურად გაშვება

```bash
npm run dev
```

გახსენი:

- `http://localhost:3000`

## 10) Build / Production check

```bash
npm run lint
npm run build
npm run start
```

## 11) მარშრუტები

- `/` მთავარი
- `/cottages` listing/filter
- `/login` შესვლა
- `/register` რეგისტრაცია
- `/dashboard` user dashboard
- `/admin` admin panel (admin-only)
- `/about` about გვერდი
- `/contact` contact ფორმა

## 12) ხშირად შემხვედრი პრობლემები

### A) `Missing environment variable`

შეამოწმე `.env.local` და ყველა ცვლადი.

### B) OAuth callback არ მუშაობს

შეამოწმე:

- Supabase redirect URLs
- Google redirect URI
- `NEXT_PUBLIC_SITE_URL`

### C) `/admin` არ გეხსნება

შეამოწმე `profiles.is_admin = true` კონკრეტული user-ისთვის.

ადმინის მისანიჭებლად გამოიყენე ერთ-ერთი გზა:

1. `UUID`-ით (რეკომენდებული)

```sql
insert into public.profiles (id, full_name, is_admin)
values ('USER_UUID_HERE', '', true)
on conflict (id)
do update
set is_admin = true,
    updated_at = now();
```

2. `email`-ით

```sql
update public.profiles p
set is_admin = true,
    updated_at = now()
from auth.users u
where p.id = u.id
  and u.email = 'user@example.com';
```

შემოწმება:

```sql
select p.id, u.email, p.is_admin
from public.profiles p
join auth.users u on u.id = p.id
where p.is_admin = true;
```

მომხმარებელმა შემდეგ გააკეთოს `logout/login`, რომ admin role აისახოს UI-ზე.

### D) Cloudinary upload ვერ გადის

შეამოწმე `CLOUDINARY_*` env-ები და რომ user admin იყოს.

### E) DB კავშირის შეცდომა

შეამოწმე `DATABASE_URL` (Supabase Postgres connection string).

---

თუ გინდა, შემდეგ ეტაპზე README-ს დავამატებ:

- seed script-ს (`cottages` საწყისი მონაცემებით)
- Docker local Postgres ვარიანტს
- production checklist-ს (Vercel + Supabase + Stripe + Cloudinary end-to-end). 
