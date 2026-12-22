# Auto Kenya

A mobile-first curated spare-parts marketplace foundation for Kenya.

## Current starter features
- Marketplace landing page and responsive catalogue
- Search by part, vehicle, seller or location
- Category filtering
- Product detail view and seller-direct order request demo
- Seller and admin portal placeholders
- Supabase client environment wiring
- Initial Supabase SQL schema with roles, shops, categories, configurable category capacity, products, images, orders and subscriptions

## Important
The current UI uses sample product/shop listings. It is not connected to live order processing yet. The order form deliberately does not send a real order. No customer payment is collected by Auto Kenya; customers pay sellers directly.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env` when connecting Supabase. Never put a Supabase secret/service-role key in frontend environment variables.

## Deploy
Push the repository to GitHub, import it into Vercel, and use:
- Build command: `npm run build`
- Output directory: `dist`

Add the two public environment variables in Vercel project settings.

## Supabase setup
1. Open Supabase SQL Editor.
2. Review `supabase/schema.sql`.
3. Run the schema in a new project.
4. Configure Storage policies before allowing seller uploads.
5. Create the first admin profile securely; do not let users self-select the admin role.

## Next implementation stages
1. Auth, seller onboarding and role-aware routing.
2. Admin shop approval and category seller-capacity controls.
3. Seller product CRUD and multi-image uploads.
4. Secure order creation and seller order management.
5. Deterministic downloadable order receipt PDF and email delivery.
6. Subscription plans, admin payment recording and reporting.
7. Vehicle fitment catalogue, moderation and production security review.
