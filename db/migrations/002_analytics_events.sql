CREATE TABLE IF NOT EXISTS public.analytics_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  session_id varchar(80) NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('page_view','interaction')),
  page_path varchar(300) NOT NULL,
  event_name varchar(80),
  referrer_host varchar(253),
  country_code varchar(2),
  region_code varchar(8),
  city varchar(80),
  device_type text CHECK (device_type IN ('desktop','mobile','tablet')),
  browser varchar(40),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analytics_events_created_at_idx ON public.analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_session_created_idx ON public.analytics_events (session_id, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_page_created_idx ON public.analytics_events (page_path, created_at DESC);
