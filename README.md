# კოტეჯები (Kotejebi)

Next.js App Router + TypeScript + Tailwind + Supabase Auth + Supabase Postgres პროექტი.

ეს README არის პრაქტიკული ინსტრუქცია:  
როგორ გაუშვა პროექტი ლოკალურად, როგორ დააყენო Supabase, როგორ გააკეთო SQL მიგრაციები სწორად და რატომ შეიძლება `/login`-ზე გიბრუნებდეს.

## 1) რა გჭირდება წინასწარ

- Node.js `20+`
- npm `10+`
- Supabase პროექტი
- Stripe (test key საკმარისია ლოკალურად)
- Cloudinary ანგარიში
- Google reCAPTCHA v2 (checkbox)
- Formspree form endpoint (Contact გვერდისთვის)

## 2) პროექტის გაშვება ლოკალურად

```bash
git clone https://github.com/Rost1kaa/Kotejebi---Hotel.git
cd Kotejebi---Hotel
npm install
```

`.env.local` შექმენი `.env.example`-დან:

```bash
cp .env.example .env.local
```

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

## 3) ENV ცვლადები

`.env.local`-ში შეავსე:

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

## 4) Supabase Dashboard Setup

### 4.1 API keys

Supabase Dashboard -> `Project Settings` -> `API`

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 4.2 Auth URL Configuration

Supabase Dashboard -> `Authentication` -> `URL Configuration`

- `Site URL`:
  - ლოკალურად: `http://localhost:3000`
  - პროდაქშენში: შენი რეალური დომენი
- `Redirect URLs` აუცილებლად დაამატე:
  - `http://localhost:3000/auth/callback`
  - `https://YOUR_PRODUCTION_DOMAIN/auth/callback`

### 4.3 Google OAuth

Supabase Dashboard -> `Authentication` -> `Providers` -> `Google` -> Enable.

Google Cloud Console-ში OAuth Client-ისთვის:

- `Authorized redirect URI`:
  - `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
- `Authorized JavaScript origins`:
  - `http://localhost:3000`
  - `https://YOUR_PRODUCTION_DOMAIN`

## 5) Database მიგრაცია (ძალიან მნიშვნელოვანი)

Supabase Dashboard -> `SQL Editor`.

ფაილები გაუშვი **ზუსტად ამ რიგით**:

1. `sql/20260222_auth_rate_limits.sql`
2. `sql/20260222_profiles_cottages.sql`
3. `sql/20260223_marketplace_listings.sql`
4. `sql/20260223_auth_profiles_roles.sql`

### 5.1 რატომ არის ეს საჭირო?

თუ migrations ბოლომდე არაა გაშვებული:

- `profiles` შეიძლება არ იყოს სრულად შექმნილი/შევსებული
- `role`/`is_admin`/RLS პოლიტიკები არ იმუშავებს
- session გაქვს, მაგრამ დაცულ გვერდზე (`/listings/new`, `/dashboard`, `/admin`) მაინც `/login`-ზე დაგაბრუნებს

### 5.2 ძველი auth users-ის პროფილების backfill

თუ პროექტში user-ები უკვე არსებობენ და profile არ აქვთ, გაუშვი:

```sql
insert into public.profiles (id, email, full_name, role, is_admin)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', ''),
  'user',
  false
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;
```

## 6) Admin როლის მინიჭება

```sql
update public.profiles
set
  role = 'admin',
  is_admin = true,
  updated_at = now()
where id = 'YOUR_USER_UUID';
```

`YOUR_USER_UUID` ნახე: Supabase -> `Authentication` -> `Users`.

ამის შემდეგ გააკეთე logout/login.

## 7) ლოკალურად გაშვება

```bash
npm run dev
```

გახსენი:

- `http://localhost:3000`

## 8) სწრაფი შემოწმება (auth/session)

1. დარეგისტრირდი ან გაიარე login
2. გადადი `/dashboard`
3. გადადი `/listings/new`
4. refresh გააკეთე `/dashboard`-ზე
5. გახსენი debug endpoint:
   - `http://localhost:3000/api/auth/debug`
   - უნდა დაბრუნდეს `isAuthenticated: true`

## 9) რატომ მაბრუნებს ისევ /login-ზე? (Checklist)

თუ ისევ გიბრუნებს:

1. გადაამოწმე migrations სრულადაა თუ არა გაშვებული (პუნქტი 5).
2. გადაამოწმე `profiles` ჩანაწერი არსებობს თუ არა ამ user-ისთვის.
3. გადაამოწმე `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL`
4. Google OAuth-ის redirect URL-ები სწორია თუ არა.
5. browser-ში ძველი cookies თუა, ერთხელ logout -> login გააკეთე.
6. AdBlock/Privacy extension თუ ბლოკავს სკრიპტებს (`ERR_BLOCKED_BY_CLIENT`), auth core უნდა იმუშაოს მაინც, მაგრამ captcha შეიძლება ვერ ჩაიტვირთოს.

## 10) Build/Production Check

```bash
npm run lint
npm run build
npm run start
```

## 11) Vercel-ზე რა env უნდა იყოს

Vercel -> Project -> `Settings` -> `Environment Variables`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
- `NEXT_PUBLIC_FORMSPREE_ENDPOINT`
- `RECAPTCHA_SECRET_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `DATABASE_URL`

---

თუ გინდა, შემდეგ ეტაპზე დაგიმატებ `SUPABASE CHECKLIST (copy-paste)` ბლოკსაც, რომ deploy-ის წინ 2 წუთში ერთიანად გადაამოწმო ყველაფერი.
