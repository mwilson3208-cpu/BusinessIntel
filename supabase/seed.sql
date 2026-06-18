-- ============================================================================
-- EPN Lead Finder — Seed data
--
-- Optional. Inserts a handful of sample leads for an EXISTING user so you can
-- see the dashboard, table, scoring, and filters populated immediately.
--
-- HOW TO USE:
--   1. Sign up in the app first (this creates an auth user + profile).
--   2. Find your user id:  select id, email from auth.users;
--   3. Replace :user_id below with your uuid, then run this file.
--
-- These are clearly-marked SAMPLE records — not real contacts.
-- ============================================================================

-- \set user_id 'PASTE-YOUR-AUTH-USER-UUID-HERE'

do $$
declare
  v_user uuid;
  v_search uuid;
begin
  -- Use the most recently created user if you don't want to hardcode an id.
  select id into v_user from auth.users order by created_at desc limit 1;
  if v_user is null then
    raise notice 'No auth users found. Sign up in the app first.';
    return;
  end if;

  insert into public.lead_searches
    (user_id, search_name, target_type, industry_keywords, location_state, source_type, min_score)
  values
    (v_user, 'Austin Coaches (sample)', 'Coach', 'coach, executive coaching', 'TX', 'mock', 40)
  returning id into v_search;

  insert into public.leads
    (user_id, search_id, business_name, owner_name, title, website, email, phone,
     city, state, zip, industry, source_name, source_url, linkedin_url,
     lead_score, status, tags)
  values
    (v_user, v_search, 'Bennett Coaching Studio', 'Avery Bennett', 'Founder',
     'https://bennettcoaching.example.com', 'avery@bennettcoaching.example.com',
     '(512) 555-0142', 'Austin', 'TX', '78701', 'Executive Coaching',
     'Sample Data (Demo)', 'https://bennettcoaching.example.com',
     'https://www.linkedin.com/in/averybennett', 90, 'New', '{coaching,priority}'),

    (v_user, v_search, 'Carter Consulting Group', 'Jordan Carter', 'Principal',
     'https://carterconsulting.example.com', 'jordan@carterconsulting.example.com',
     '(303) 555-0188', 'Denver', 'CO', '80202', 'Management Consulting',
     'Sample Data (Demo)', 'https://carterconsulting.example.com', null,
     75, 'Saved', '{consulting}'),

    (v_user, v_search, 'Hayes Creative Co.', 'Taylor Hayes', 'Owner',
     'https://hayescreative.example.com', null, '(615) 555-0110',
     'Nashville', 'TN', '37201', 'Creative Agency',
     'Sample Data (Demo)', 'https://hayescreative.example.com', null,
     55, 'Contacted', '{agency,follow-up}'),

    (v_user, v_search, 'Owens Real Estate Partners', 'Morgan Owens', 'Managing Partner',
     null, 'morgan@owensrealty.example.com', null,
     'Tampa', 'FL', '33602', 'Residential Real Estate',
     'Sample Data (Demo)', null, null,
     40, 'New', '{real-estate}'),

    (v_user, v_search, 'Reyes Wellness Spa', 'Casey Reyes', 'CEO',
     null, null, null, 'Portland', 'OR', '97205', 'Wellness Spa',
     'Sample Data (Demo)', null, null,
     20, 'Not Interested', '{local-business}');

  raise notice 'Seeded sample leads for user %', v_user;
end $$;
