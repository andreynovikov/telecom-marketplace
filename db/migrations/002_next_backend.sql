-- Up Migration
ALTER TABLE public.cart ALTER COLUMN created SET DEFAULT localtimestamp;
ALTER TABLE public."order" ALTER COLUMN created SET DEFAULT localtimestamp;
ALTER TABLE public."order" ALTER COLUMN status SET DEFAULT 0;
ALTER TABLE public."user" ALTER COLUMN admin SET DEFAULT false;
ALTER TABLE public.contractor ALTER COLUMN status SET DEFAULT 0;
ALTER TABLE public.contractor ALTER COLUMN end_consumer SET DEFAULT false;
ALTER TABLE public.catalogue ALTER COLUMN approved SET DEFAULT false;
ALTER TABLE public.geography ALTER COLUMN approved SET DEFAULT false;

ALTER TABLE public.cart ADD CONSTRAINT cart_user_product_unique UNIQUE (user_id, product_id);
ALTER TABLE public.contractoruser ADD CONSTRAINT contractoruser_pair_unique UNIQUE (contractor_id, user_id);
ALTER TABLE public.catalogue ADD CONSTRAINT catalogue_pair_unique UNIQUE (contractor_id, service_id);
ALTER TABLE public.geography ADD CONSTRAINT geography_pair_unique UNIQUE (contractor_id, subject_id);
ALTER TABLE public."order" ADD COLUMN checkout_key uuid;
ALTER TABLE public."order" ADD CONSTRAINT order_checkout_key_unique UNIQUE (user_id, checkout_key);

CREATE TABLE public.used_captcha (
    challenge text PRIMARY KEY,
    expires_at timestamptz NOT NULL
);
CREATE INDEX used_captcha_expiry ON public.used_captcha (expires_at);

CREATE FUNCTION public.refresh_product_search() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.fts_vector :=
        setweight(to_tsvector('russian', coalesce(NEW.code, '')) ||
                  to_tsvector('russian', coalesce(NEW.name, '')) ||
                  to_tsvector('russian', coalesce((SELECT name FROM public.brand WHERE id = NEW.brand_id), '')), 'A') ||
        setweight(to_tsvector('russian', coalesce(NEW.description, '')), 'B') ||
        setweight(to_tsvector('russian', coalesce((SELECT name FROM public.productcategory WHERE id = NEW.category_id), '')), 'C');
    RETURN NEW;
END
$$;

CREATE FUNCTION public.refresh_service_search() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.fts_vector :=
        setweight(to_tsvector('russian', coalesce(NEW.name, '')), 'A') ||
        setweight(to_tsvector('russian', coalesce(NEW.description, '')), 'B') ||
        setweight(to_tsvector('russian', coalesce((SELECT name FROM public.servicecategory WHERE id = NEW.category_id), '')), 'C');
    RETURN NEW;
END
$$;

CREATE TRIGGER product_search BEFORE INSERT OR UPDATE OF name, code, brand_id, category_id, description
    ON public.product FOR EACH ROW EXECUTE FUNCTION public.refresh_product_search();
CREATE TRIGGER service_search BEFORE INSERT OR UPDATE OF name, category_id, description
    ON public.service FOR EACH ROW EXECUTE FUNCTION public.refresh_service_search();

CREATE FUNCTION public.refresh_linked_search() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    CASE TG_TABLE_NAME
        WHEN 'brand' THEN UPDATE public.product SET name = name WHERE brand_id = NEW.id;
        WHEN 'productcategory' THEN UPDATE public.product SET name = name WHERE category_id = NEW.id;
        WHEN 'servicecategory' THEN UPDATE public.service SET name = name WHERE category_id = NEW.id;
    END CASE;
    RETURN NEW;
END
$$;

CREATE TRIGGER brand_search AFTER UPDATE OF name ON public.brand
    FOR EACH ROW WHEN (OLD.name IS DISTINCT FROM NEW.name) EXECUTE FUNCTION public.refresh_linked_search();
CREATE TRIGGER product_category_search AFTER UPDATE OF name ON public.productcategory
    FOR EACH ROW WHEN (OLD.name IS DISTINCT FROM NEW.name) EXECUTE FUNCTION public.refresh_linked_search();
CREATE TRIGGER service_category_search AFTER UPDATE OF name ON public.servicecategory
    FOR EACH ROW WHEN (OLD.name IS DISTINCT FROM NEW.name) EXECUTE FUNCTION public.refresh_linked_search();

UPDATE public.product SET name = name;
UPDATE public.service SET name = name;
