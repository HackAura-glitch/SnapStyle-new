# Setup checklist

## Local preview
- [ ] Install Node.js 20+
- [ ] Run `npm install`
- [ ] Run `npm run dev`

## Supabase
- [ ] Create a Supabase project
- [ ] Run `supabase/migrations/0001_initial_schema.sql`
- [ ] Add project URL and anon key to `.env`
- [ ] Enable email/password authentication
- [ ] Test registration, login and logout
- [ ] Verify storage bucket is private
- [ ] Test that one account cannot read another account's rows or files

## Integrations (not enabled in this starter)
- [ ] Choose a vision model/provider
- [ ] Store its API key as an Edge Function secret
- [ ] Implement and test the vision request/response schema
- [ ] Choose remove.bg or a self-hosted background-removal model
- [ ] Store credentials server-side
- [ ] Implement image fetch, processing, upload and job-status updates
- [ ] Test failures and retries without losing the original image

## Before public deployment
- [ ] Add server-side rate limits
- [ ] Add account deletion and storage cleanup
- [ ] Add privacy policy and age-appropriate safeguards
- [ ] Test mobile camera uploads
- [ ] Test image URLs and signed URL refresh
- [ ] Run `npm run build`
- [ ] Deploy only after end-to-end testing
