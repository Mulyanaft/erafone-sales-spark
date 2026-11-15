
CREATE TYPE public.app_role AS ENUM ('admin','store_leader','sales_staff');

CREATE TABLE public.stores (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text UNIQUE NOT NULL, name text NOT NULL, area text, is_pilot boolean NOT NULL DEFAULT false, status text NOT NULL DEFAULT 'aktif', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, full_name text NOT NULL DEFAULT '', email text, status text NOT NULL DEFAULT 'aktif', last_active_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, store_id uuid REFERENCES public.stores(id) ON DELETE CASCADE, UNIQUE (user_id, role, store_id));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE OR REPLACE FUNCTION public.is_store_member(_user_id uuid, _store_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND (store_id=_store_id OR (role='admin' AND store_id IS NULL))) $$;
CREATE OR REPLACE FUNCTION public.is_store_leader(_user_id uuid, _store_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.has_role(_user_id,'admin') OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role='store_leader' AND store_id=_store_id) $$;

CREATE TABLE public.products (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sku text UNIQUE NOT NULL, name text NOT NULL, brand text NOT NULL DEFAULT '', category text NOT NULL, base_price bigint NOT NULL DEFAULT 0, colors text[] NOT NULL DEFAULT '{}', specs jsonb NOT NULL DEFAULT '{}', highlights text[] NOT NULL DEFAULT '{}', selling_points text[] NOT NULL DEFAULT '{}', target_customers text[] NOT NULL DEFAULT '{}', scores jsonb NOT NULL DEFAULT '{}', status text NOT NULL DEFAULT 'draft', is_sample boolean NOT NULL DEFAULT false, updated_by uuid, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.product_images (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, path text NOT NULL, sort int NOT NULL DEFAULT 0);
CREATE TABLE public.store_inventory (store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE, product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, stock int NOT NULL DEFAULT 0, price_override bigint, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (store_id, product_id));

CREATE TABLE public.promotions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, type text NOT NULL, description text NOT NULL DEFAULT '', benefit_label text NOT NULL DEFAULT '', start_date date NOT NULL, end_date date NOT NULL, terms text[] NOT NULL DEFAULT '{}', is_sample boolean NOT NULL DEFAULT false, created_by uuid, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.promotion_products (promotion_id uuid NOT NULL REFERENCES public.promotions(id) ON DELETE CASCADE, product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, PRIMARY KEY (promotion_id, product_id));
CREATE TABLE public.promotion_stores (promotion_id uuid NOT NULL REFERENCES public.promotions(id) ON DELETE CASCADE, store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE, PRIMARY KEY (promotion_id, store_id));

CREATE TABLE public.knowledge_articles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, category text NOT NULL, summary text NOT NULL DEFAULT '', body text NOT NULL DEFAULT '', tags text[] NOT NULL DEFAULT '{}', store_id uuid REFERENCES public.stores(id) ON DELETE CASCADE, status text NOT NULL DEFAULT 'terbit', author_id uuid, is_sample boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.training_modules (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, description text NOT NULL DEFAULT '', category text NOT NULL DEFAULT '', level text NOT NULL DEFAULT 'Dasar', duration_minutes int NOT NULL DEFAULT 0, status text NOT NULL DEFAULT 'terbit', is_sample boolean NOT NULL DEFAULT false);
CREATE TABLE public.training_lessons (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE CASCADE, sort int NOT NULL DEFAULT 0, title text NOT NULL, content text NOT NULL DEFAULT '');
CREATE TABLE public.training_quiz_questions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE CASCADE, question text NOT NULL, options text[] NOT NULL DEFAULT '{}', answer_index int NOT NULL DEFAULT 0);
CREATE TABLE public.training_progress (user_id uuid NOT NULL, module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE CASCADE, progress int NOT NULL DEFAULT 0, quiz_score int, completed_at timestamptz, PRIMARY KEY (user_id, module_id));

CREATE TABLE public.copilot_conversations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, store_id uuid REFERENCES public.stores(id) ON DELETE SET NULL, title text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.copilot_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid NOT NULL REFERENCES public.copilot_conversations(id) ON DELETE CASCADE, role text NOT NULL, content text NOT NULL, product_ids uuid[] NOT NULL DEFAULT '{}', sources jsonb NOT NULL DEFAULT '[]', feedback smallint, created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE public.product_import_jobs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), file_name text NOT NULL, uploaded_by uuid, status text NOT NULL DEFAULT 'diproses', valid_rows int NOT NULL DEFAULT 0, failed_rows int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.product_import_rows (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), job_id uuid NOT NULL REFERENCES public.product_import_jobs(id) ON DELETE CASCADE, line int NOT NULL, data jsonb NOT NULL, errors text[] NOT NULL DEFAULT '{}');
CREATE TABLE public.activity_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), store_id uuid REFERENCES public.stores(id) ON DELETE SET NULL, user_id uuid, action text NOT NULL, entity text, entity_id text, description text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());

DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['stores','profiles','user_roles','products','product_images','store_inventory','promotions','promotion_products','promotion_stores','knowledge_articles','training_modules','training_lessons','training_quiz_questions','training_progress','copilot_conversations','copilot_messages','product_import_jobs','product_import_rows','activity_logs'] LOOP
 EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
 EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
 EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
END LOOP; END $$;

-- stores
CREATE POLICY "members read stores" ON public.stores FOR SELECT TO authenticated USING (public.is_store_member(auth.uid(), id));
CREATE POLICY "admin manage stores" ON public.stores FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
-- profiles
CREATE POLICY "read own or managed profiles" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = profiles.id AND public.is_store_leader(auth.uid(), r.store_id)));
CREATE POLICY "update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "admin manage profiles" ON public.profiles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
-- roles
CREATE POLICY "read own or store roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.is_store_leader(auth.uid(), store_id));
CREATE POLICY "admin manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
-- catalog
CREATE POLICY "signed in read products" ON public.products FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin manage products" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "signed in read images" ON public.product_images FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin manage images" ON public.product_images FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "members read inventory" ON public.store_inventory FOR SELECT TO authenticated USING (public.is_store_member(auth.uid(), store_id));
CREATE POLICY "admin manage inventory" ON public.store_inventory FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
-- promos
CREATE POLICY "members read promos" ON public.promotions FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR created_by = auth.uid() OR EXISTS (SELECT 1 FROM public.promotion_stores s WHERE s.promotion_id = promotions.id AND public.is_store_member(auth.uid(), s.store_id)));
CREATE POLICY "leaders insert promos" ON public.promotions FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'store_leader'));
CREATE POLICY "leaders edit promos" ON public.promotions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin') OR (created_by = auth.uid() AND public.has_role(auth.uid(),'store_leader')));
CREATE POLICY "leaders delete promos" ON public.promotions FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin') OR (created_by = auth.uid() AND public.has_role(auth.uid(),'store_leader')));
CREATE POLICY "read promo products" ON public.promotion_products FOR SELECT TO authenticated USING (true);
CREATE POLICY "leaders manage promo products" ON public.promotion_products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'store_leader')) WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'store_leader'));
CREATE POLICY "members read promo stores" ON public.promotion_stores FOR SELECT TO authenticated USING (public.is_store_member(auth.uid(), store_id));
CREATE POLICY "leaders manage promo stores" ON public.promotion_stores FOR ALL TO authenticated USING (public.is_store_leader(auth.uid(), store_id)) WITH CHECK (public.is_store_leader(auth.uid(), store_id));
-- knowledge
CREATE POLICY "members read knowledge" ON public.knowledge_articles FOR SELECT TO authenticated USING (store_id IS NULL OR public.is_store_member(auth.uid(), store_id));
CREATE POLICY "leaders manage knowledge" ON public.knowledge_articles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin') OR (store_id IS NOT NULL AND public.is_store_leader(auth.uid(), store_id))) WITH CHECK (public.has_role(auth.uid(),'admin') OR (store_id IS NOT NULL AND public.is_store_leader(auth.uid(), store_id)));
-- training
CREATE POLICY "read modules" ON public.training_modules FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin manage modules" ON public.training_modules FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "read lessons" ON public.training_lessons FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin manage lessons" ON public.training_lessons FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "read quiz" ON public.training_quiz_questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin manage quiz" ON public.training_quiz_questions FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "own progress" ON public.training_progress FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "leaders read progress" ON public.training_progress FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = training_progress.user_id AND public.is_store_leader(auth.uid(), r.store_id)));
-- copilot
CREATE POLICY "own conversations" ON public.copilot_conversations FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own messages" ON public.copilot_messages FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.copilot_conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.copilot_conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid()));
-- import
CREATE POLICY "admin import jobs" ON public.product_import_jobs FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin import rows" ON public.product_import_rows FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
-- activity
CREATE POLICY "leaders read activity" ON public.activity_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.is_store_leader(auth.uid(), store_id));
CREATE POLICY "users write own activity" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN INSERT INTO public.profiles (id, full_name, email) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)), NEW.email) ON CONFLICT DO NOTHING; RETURN NEW; END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.stores (code, name, area, is_pilot) VALUES ('ERF-CHN','Erafone Cihuni Gading Serpong','Gading Serpong, Tangerang', true);
