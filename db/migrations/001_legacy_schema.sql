-- Up Migration
CREATE TABLE public.brand (
    id integer NOT NULL,
    name character varying(255) NOT NULL
);

CREATE SEQUENCE public.brand_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.brand_id_seq OWNED BY public.brand.id;

CREATE TABLE public.cart (
    id integer NOT NULL,
    user_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity smallint NOT NULL,
    created timestamp without time zone NOT NULL
);

CREATE SEQUENCE public.cart_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.cart_id_seq OWNED BY public.cart.id;

CREATE TABLE public.catalogue (
    id integer NOT NULL,
    contractor_id integer NOT NULL,
    service_id integer NOT NULL,
    approved boolean NOT NULL
);

CREATE SEQUENCE public.catalogue_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.catalogue_id_seq OWNED BY public.catalogue.id;

CREATE TABLE public.contractor (
    id integer NOT NULL,
    status smallint NOT NULL,
    kind smallint NOT NULL,
    price_factor_id integer,
    end_consumer boolean NOT NULL,
    name character varying NOT NULL,
    inn character varying(12) NOT NULL,
    legal_address character varying NOT NULL,
    contact_phone character varying NOT NULL,
    cover_letter character varying,
    experience character varying,
    comment character varying,
    company_info_id integer,
    pricelist_id integer
);

CREATE SEQUENCE public.contractor_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.contractor_id_seq OWNED BY public.contractor.id;

CREATE TABLE public.contractoruser (
    id integer NOT NULL,
    contractor_id integer NOT NULL,
    user_id integer NOT NULL
);

CREATE SEQUENCE public.contractoruser_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.contractoruser_id_seq OWNED BY public.contractoruser.id;

CREATE TABLE public.geography (
    id integer NOT NULL,
    contractor_id integer NOT NULL,
    subject_id smallint NOT NULL,
    approved boolean NOT NULL
);

CREATE SEQUENCE public.geography_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.geography_id_seq OWNED BY public.geography.id;

CREATE TABLE public."order" (
    id integer NOT NULL,
    user_id integer NOT NULL,
    status smallint NOT NULL,
    created timestamp without time zone NOT NULL,
    comment character varying
);

CREATE SEQUENCE public.order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.order_id_seq OWNED BY public."order".id;

CREATE TABLE public.orderitem (
    id integer NOT NULL,
    order_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity smallint NOT NULL,
    price integer NOT NULL,
    cost integer NOT NULL
);

CREATE SEQUENCE public.orderitem_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.orderitem_id_seq OWNED BY public.orderitem.id;

CREATE TABLE public.pricefactor (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    factor numeric(4,2) NOT NULL
);

CREATE SEQUENCE public.pricefactor_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.pricefactor_id_seq OWNED BY public.pricefactor.id;

CREATE TABLE public.product (
    id integer NOT NULL,
    code character varying(30) NOT NULL,
    name character varying NOT NULL,
    brand_id integer NOT NULL,
    category_id integer NOT NULL,
    image character varying,
    description character varying,
    price integer DEFAULT 0 NOT NULL,
    add_watermark boolean DEFAULT false NOT NULL,
    fts_vector tsvector,
    stock integer
);

CREATE SEQUENCE public.product_id_seq1
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.product_id_seq1 OWNED BY public.product.id;

CREATE TABLE public.productcategory (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    seq smallint NOT NULL,
    parent_id integer
);

CREATE SEQUENCE public.productcategory_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.productcategory_id_seq OWNED BY public.productcategory.id;

CREATE TABLE public.productimage (
    id integer NOT NULL,
    product_id integer NOT NULL,
    file character varying NOT NULL,
    width smallint NOT NULL,
    height smallint NOT NULL,
    seq smallint NOT NULL
);

CREATE SEQUENCE public.productimage_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.productimage_id_seq OWNED BY public.productimage.id;

CREATE TABLE public.service (
    id integer NOT NULL,
    category_id integer NOT NULL,
    name character varying(255) NOT NULL,
    description character varying,
    short_name character varying(255) NOT NULL,
    fts_vector tsvector
);

CREATE SEQUENCE public.service_id_seq1
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.service_id_seq1 OWNED BY public.service.id;

CREATE TABLE public.servicecategory (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    seq smallint NOT NULL,
    parent_id integer
);

CREATE SEQUENCE public.servicecategory_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.servicecategory_id_seq OWNED BY public.servicecategory.id;

CREATE TABLE public.servicefile (
    id integer NOT NULL,
    service_id integer NOT NULL,
    name character varying NOT NULL,
    file character varying NOT NULL,
    size integer NOT NULL,
    seq smallint NOT NULL
);

CREATE SEQUENCE public.servicefile_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.servicefile_id_seq OWNED BY public.servicefile.id;

CREATE TABLE public.subject (
    code smallint NOT NULL,
    name character varying(255) NOT NULL
);

CREATE TABLE public."user" (
    id integer NOT NULL,
    email character varying NOT NULL,
    password character varying NOT NULL,
    admin boolean NOT NULL,
    name character varying NOT NULL,
    phone character varying,
    "position" character varying,
    provider boolean DEFAULT false NOT NULL,
    consumer boolean DEFAULT false NOT NULL
);

CREATE SEQUENCE public.user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.user_id_seq OWNED BY public."user".id;

CREATE TABLE public.userfile (
    id integer NOT NULL,
    user_id integer NOT NULL,
    name character varying NOT NULL,
    file character varying NOT NULL,
    size integer NOT NULL
);

CREATE SEQUENCE public.userfile_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.userfile_id_seq OWNED BY public.userfile.id;

ALTER TABLE ONLY public.brand ALTER COLUMN id SET DEFAULT nextval('public.brand_id_seq'::regclass);

ALTER TABLE ONLY public.cart ALTER COLUMN id SET DEFAULT nextval('public.cart_id_seq'::regclass);

ALTER TABLE ONLY public.catalogue ALTER COLUMN id SET DEFAULT nextval('public.catalogue_id_seq'::regclass);

ALTER TABLE ONLY public.contractor ALTER COLUMN id SET DEFAULT nextval('public.contractor_id_seq'::regclass);

ALTER TABLE ONLY public.contractoruser ALTER COLUMN id SET DEFAULT nextval('public.contractoruser_id_seq'::regclass);

ALTER TABLE ONLY public.geography ALTER COLUMN id SET DEFAULT nextval('public.geography_id_seq'::regclass);

ALTER TABLE ONLY public."order" ALTER COLUMN id SET DEFAULT nextval('public.order_id_seq'::regclass);

ALTER TABLE ONLY public.orderitem ALTER COLUMN id SET DEFAULT nextval('public.orderitem_id_seq'::regclass);

ALTER TABLE ONLY public.pricefactor ALTER COLUMN id SET DEFAULT nextval('public.pricefactor_id_seq'::regclass);

ALTER TABLE ONLY public.product ALTER COLUMN id SET DEFAULT nextval('public.product_id_seq1'::regclass);

ALTER TABLE ONLY public.productcategory ALTER COLUMN id SET DEFAULT nextval('public.productcategory_id_seq'::regclass);

ALTER TABLE ONLY public.productimage ALTER COLUMN id SET DEFAULT nextval('public.productimage_id_seq'::regclass);

ALTER TABLE ONLY public.service ALTER COLUMN id SET DEFAULT nextval('public.service_id_seq1'::regclass);

ALTER TABLE ONLY public.servicecategory ALTER COLUMN id SET DEFAULT nextval('public.servicecategory_id_seq'::regclass);

ALTER TABLE ONLY public.servicefile ALTER COLUMN id SET DEFAULT nextval('public.servicefile_id_seq'::regclass);

ALTER TABLE ONLY public."user" ALTER COLUMN id SET DEFAULT nextval('public.user_id_seq'::regclass);

ALTER TABLE ONLY public.userfile ALTER COLUMN id SET DEFAULT nextval('public.userfile_id_seq'::regclass);

ALTER TABLE ONLY public.brand
    ADD CONSTRAINT brand_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT cart_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.catalogue
    ADD CONSTRAINT catalogue_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contractor
    ADD CONSTRAINT contractor_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contractoruser
    ADD CONSTRAINT contractoruser_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.geography
    ADD CONSTRAINT geography_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public."order"
    ADD CONSTRAINT order_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.pricefactor
    ADD CONSTRAINT pricefactor_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey1 PRIMARY KEY (id);

ALTER TABLE ONLY public.productcategory
    ADD CONSTRAINT productcategory_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.productimage
    ADD CONSTRAINT productimage_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.service
    ADD CONSTRAINT service_pkey1 PRIMARY KEY (id);

ALTER TABLE ONLY public.servicecategory
    ADD CONSTRAINT servicecategory_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.servicefile
    ADD CONSTRAINT servicefile_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.subject
    ADD CONSTRAINT subject_pkey PRIMARY KEY (code);

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.userfile
    ADD CONSTRAINT userfile_pkey PRIMARY KEY (id);

CREATE INDEX cart_product_id ON public.cart USING btree (product_id);

CREATE INDEX cart_user_id ON public.cart USING btree (user_id);

CREATE INDEX catalogue_contractor_id ON public.catalogue USING btree (contractor_id);

CREATE INDEX catalogue_service_id ON public.catalogue USING btree (service_id);

CREATE INDEX contractor_company_info_id ON public.contractor USING btree (company_info_id);

CREATE UNIQUE INDEX contractor_inn ON public.contractor USING btree (inn);

CREATE INDEX contractor_kind ON public.contractor USING btree (kind);

CREATE INDEX contractor_price_factor_id ON public.contractor USING btree (price_factor_id);

CREATE INDEX contractor_pricelist_id ON public.contractor USING btree (pricelist_id);

CREATE INDEX contractor_status ON public.contractor USING btree (status);

CREATE INDEX contractoruser_contractor_id ON public.contractoruser USING btree (contractor_id);

CREATE INDEX contractoruser_user_id ON public.contractoruser USING btree (user_id);

CREATE INDEX geography_contractor_id ON public.geography USING btree (contractor_id);

CREATE INDEX geography_subject_id ON public.geography USING btree (subject_id);

CREATE INDEX order_status ON public."order" USING btree (status);

CREATE INDEX order_user_id ON public."order" USING btree (user_id);

CREATE INDEX orderitem_order_id ON public.orderitem USING btree (order_id);

CREATE INDEX orderitem_product_id ON public.orderitem USING btree (product_id);

CREATE INDEX product_brand_id ON public.product USING btree (brand_id);

CREATE INDEX product_category_id ON public.product USING btree (category_id);

CREATE UNIQUE INDEX product_code ON public.product USING btree (code);

CREATE INDEX product_fts_vector ON public.product USING gin (fts_vector);

CREATE INDEX productcategory_parent_id ON public.productcategory USING btree (parent_id);

CREATE INDEX productimage_product_id ON public.productimage USING btree (product_id);

CREATE INDEX service_category_id ON public.service USING btree (category_id);

CREATE INDEX service_fts_vector ON public.service USING gin (fts_vector);

CREATE INDEX servicecategory_parent_id ON public.servicecategory USING btree (parent_id);

CREATE INDEX servicefile_service_id ON public.servicefile USING btree (service_id);

CREATE UNIQUE INDEX user_email ON public."user" USING btree (email);

CREATE INDEX userfile_user_id ON public.userfile USING btree (user_id);

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT cart_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(id);

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT cart_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id);

ALTER TABLE ONLY public.catalogue
    ADD CONSTRAINT catalogue_contractor_id_fkey FOREIGN KEY (contractor_id) REFERENCES public.contractor(id);

ALTER TABLE ONLY public.catalogue
    ADD CONSTRAINT catalogue_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.service(id);

ALTER TABLE ONLY public.contractor
    ADD CONSTRAINT contractor_price_factor_id_fkey FOREIGN KEY (price_factor_id) REFERENCES public.pricefactor(id);

ALTER TABLE ONLY public.contractoruser
    ADD CONSTRAINT contractoruser_contractor_id_fkey FOREIGN KEY (contractor_id) REFERENCES public.contractor(id);

ALTER TABLE ONLY public.contractoruser
    ADD CONSTRAINT contractoruser_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id);

ALTER TABLE ONLY public.geography
    ADD CONSTRAINT geography_contractor_id_fkey FOREIGN KEY (contractor_id) REFERENCES public.contractor(id);

ALTER TABLE ONLY public.geography
    ADD CONSTRAINT geography_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subject(code);

ALTER TABLE ONLY public."order"
    ADD CONSTRAINT order_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id);

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_order_id_fkey FOREIGN KEY (order_id) REFERENCES public."order"(id);

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(id);

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_brand_id_fkey1 FOREIGN KEY (brand_id) REFERENCES public.brand(id);

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.productcategory(id);

ALTER TABLE ONLY public.productcategory
    ADD CONSTRAINT productcategory_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.productcategory(id);

ALTER TABLE ONLY public.productimage
    ADD CONSTRAINT productimage_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(id);

ALTER TABLE ONLY public.service
    ADD CONSTRAINT service_category_id_fkey1 FOREIGN KEY (category_id) REFERENCES public.servicecategory(id);

ALTER TABLE ONLY public.servicecategory
    ADD CONSTRAINT servicecategory_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.servicecategory(id);

ALTER TABLE ONLY public.servicefile
    ADD CONSTRAINT servicefile_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.service(id);

ALTER TABLE ONLY public.userfile
    ADD CONSTRAINT userfile_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id);
