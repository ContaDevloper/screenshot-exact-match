CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 roblox_user_id text UNIQUE,
 roblox_username text,
 roblox_avatar_url text,
 roblox_verified boolean NOT NULL DEFAULT false
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_own_read ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
INSERT INTO public.profiles(id,roblox_user_id,roblox_verified) SELECT user_id,roblox_user_id,true FROM public.roblox_identities;
CREATE TABLE public.roblox_verifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 pin_code text NOT NULL CHECK (pin_code ~ '^[0-9]{6}$'),
 expires_at timestamptz NOT NULL,
 verified boolean NOT NULL DEFAULT false,
 invalidated boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.roblox_verifications TO authenticated;
GRANT ALL ON public.roblox_verifications TO service_role;
ALTER TABLE public.roblox_verifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY verification_own_read ON public.roblox_verifications FOR SELECT TO authenticated USING(user_id = auth.uid());
CREATE UNIQUE INDEX roblox_active_pin ON public.roblox_verifications(pin_code) WHERE NOT verified AND NOT invalidated;
CREATE INDEX roblox_verifications_user ON public.roblox_verifications(user_id, created_at);
CREATE TABLE public.roblox_verification_attempts (
 roblox_user_id text PRIMARY KEY,
 window_start timestamptz NOT NULL DEFAULT now(),
 attempts integer NOT NULL DEFAULT 0
);
GRANT ALL ON public.roblox_verification_attempts TO service_role;
ALTER TABLE public.roblox_verification_attempts ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.issue_roblox_pin() RETURNS SETOF public.roblox_verifications LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE uid uuid := auth.uid(); b bytea; n integer; code text; latest timestamptz;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Entre novamente.'; END IF;
 PERFORM pg_advisory_xact_lock(879321);
 IF EXISTS(SELECT 1 FROM public.profiles WHERE id=uid AND roblox_verified) THEN RAISE EXCEPTION 'Conta Roblox já vinculada.'; END IF;
 SELECT max(created_at) INTO latest FROM public.roblox_verifications WHERE user_id=uid;
 IF latest > now()-interval '30 seconds' THEN RAISE EXCEPTION 'Aguarde 30 segundos para gerar outro código.'; END IF;
 IF (SELECT count(*) FROM public.roblox_verifications WHERE user_id=uid AND created_at>now()-interval '1 day') >=30 THEN RAISE EXCEPTION 'Limite diário de códigos atingido.'; END IF;
 UPDATE public.roblox_verifications SET invalidated=true WHERE NOT verified AND NOT invalidated AND (user_id=uid OR expires_at<=now());
 LOOP
  b := extensions.gen_random_bytes(3);
  n := get_byte(b,0)*65536+get_byte(b,1)*256+get_byte(b,2);
  IF n >= 16000000 THEN CONTINUE; END IF;
  code := lpad((n % 1000000)::text,6,'0');
  EXIT WHEN NOT EXISTS(SELECT 1 FROM public.roblox_verifications WHERE pin_code=code AND NOT verified AND NOT invalidated);
 END LOOP;
 RETURN QUERY INSERT INTO public.roblox_verifications(user_id,pin_code,expires_at) VALUES(uid,code,now()+interval '5 minutes') RETURNING *;
END $$;
REVOKE ALL ON FUNCTION public.issue_roblox_pin() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.issue_roblox_pin() TO authenticated;
CREATE FUNCTION public.check_roblox_pin(p_pin text,p_roblox_id text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE a public.roblox_verification_attempts;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_roblox_id,918));
 INSERT INTO public.roblox_verification_attempts(roblox_user_id,attempts) VALUES(p_roblox_id,1)
 ON CONFLICT(roblox_user_id) DO UPDATE SET attempts=CASE WHEN public.roblox_verification_attempts.window_start<now()-interval '1 minute' THEN 1 ELSE public.roblox_verification_attempts.attempts+1 END, window_start=CASE WHEN public.roblox_verification_attempts.window_start<now()-interval '1 minute' THEN now() ELSE public.roblox_verification_attempts.window_start END RETURNING * INTO a;
 IF a.attempts>10 THEN RETURN false; END IF;
 RETURN EXISTS(SELECT 1 FROM public.roblox_verifications WHERE pin_code=p_pin AND NOT verified AND NOT invalidated AND expires_at>now());
END $$;
REVOKE ALL ON FUNCTION public.check_roblox_pin(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.check_roblox_pin(text,text) TO service_role;
CREATE FUNCTION public.complete_roblox_pin(p_pin text,p_roblox_id text,p_username text,p_avatar text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v public.roblox_verifications;
BEGIN
 PERFORM pg_advisory_xact_lock(879321);
 SELECT * INTO v FROM public.roblox_verifications WHERE pin_code=p_pin AND NOT verified AND NOT invalidated AND expires_at>now() FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF EXISTS(SELECT 1 FROM public.profiles WHERE (roblox_user_id=p_roblox_id AND id<>v.user_id) OR (id=v.user_id AND roblox_verified)) OR EXISTS(SELECT 1 FROM public.roblox_identities WHERE roblox_user_id=p_roblox_id AND user_id<>v.user_id) THEN RETURN false; END IF;
 INSERT INTO public.profiles(id,roblox_user_id,roblox_username,roblox_avatar_url,roblox_verified) VALUES(v.user_id,p_roblox_id,p_username,p_avatar,true)
 ON CONFLICT(id) DO UPDATE SET roblox_user_id=EXCLUDED.roblox_user_id,roblox_username=EXCLUDED.roblox_username,roblox_avatar_url=EXCLUDED.roblox_avatar_url,roblox_verified=true;
 INSERT INTO public.roblox_identities(user_id,roblox_user_id) VALUES(v.user_id,p_roblox_id) ON CONFLICT(user_id) DO UPDATE SET roblox_user_id=EXCLUDED.roblox_user_id,verified_at=now();
 UPDATE public.roblox_verifications SET verified=true WHERE id=v.id;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.complete_roblox_pin(text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.complete_roblox_pin(text,text,text,text) TO service_role;
CREATE FUNCTION public.notify_roblox_verification() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.verified AND NOT OLD.verified THEN
 PERFORM realtime.send('{}'::jsonb,'verified','roblox-link:'||NEW.user_id::text,true);
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER roblox_verification_notification AFTER UPDATE ON public.roblox_verifications FOR EACH ROW EXECUTE FUNCTION public.notify_roblox_verification();
CREATE POLICY roblox_link_notifications ON realtime.messages FOR SELECT TO authenticated USING(realtime.topic()='roblox-link:'||auth.uid()::text);