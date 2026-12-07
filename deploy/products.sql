--
-- PostgreSQL database dump
--


-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.categories (id, parent_id, name, slug, description, image_url, sort_order, is_active, created_at, updated_at) VALUES (1, NULL, 'Epoxy Resin', 'epoxy-resin', 'Two-part epoxy resin for table tops, art and casting.', NULL, 1, true, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.categories (id, parent_id, name, slug, description, image_url, sort_order, is_active, created_at, updated_at) VALUES (2, NULL, 'Glitter Powder', 'glitter-powder', 'Fine glitter powders for resin art.', NULL, 2, true, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.categories (id, parent_id, name, slug, description, image_url, sort_order, is_active, created_at, updated_at) VALUES (3, NULL, 'Chunk Glitter', 'chunk-glitter', 'Glitter shapes and flakes for resin art.', NULL, 3, true, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.products (id, category_id, name, slug, short_description, description, meta_title, meta_description, hsn_code, gst_rate, is_active, is_featured, sort_order, created_at, updated_at) VALUES (1, 1, 'Table Top Epoxy Resin', 'table-top-epoxy-resin', 'Crystal clear, low-yellowing resin for river tables and coatings.', 'Crystal clear, low-yellowing resin for river tables and coatings.', NULL, NULL, NULL, 18.00, true, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.products (id, category_id, name, slug, short_description, description, meta_title, meta_description, hsn_code, gst_rate, is_active, is_featured, sort_order, created_at, updated_at) VALUES (2, 1, 'Art Epoxy Resin', 'art-epoxy-resin', 'Thin pour resin for coasters, jewellery and wall art.', 'Thin pour resin for coasters, jewellery and wall art.', NULL, NULL, NULL, 18.00, true, true, 1, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.products (id, category_id, name, slug, short_description, description, meta_title, meta_description, hsn_code, gst_rate, is_active, is_featured, sort_order, created_at, updated_at) VALUES (3, 1, 'Deep Cast Epoxy Resin', 'deep-cast-epoxy-resin', 'Slow curing resin for thick pours and casting.', 'Slow curing resin for thick pours and casting.', NULL, NULL, NULL, 18.00, true, false, 2, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.products (id, category_id, name, slug, short_description, description, meta_title, meta_description, hsn_code, gst_rate, is_active, is_featured, sort_order, created_at, updated_at) VALUES (4, 2, 'Fine Glitter Powder', 'fine-glitter-powder', 'Super fine glitter that mixes evenly in resin.', 'Super fine glitter that mixes evenly in resin.', NULL, NULL, NULL, 18.00, true, true, 3, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.products (id, category_id, name, slug, short_description, description, meta_title, meta_description, hsn_code, gst_rate, is_active, is_featured, sort_order, created_at, updated_at) VALUES (5, 3, 'Star Chunk Glitter', 'star-chunk-glitter', 'Star shaped glitter pieces for resin art.', 'Star shaped glitter pieces for resin art.', NULL, NULL, NULL, 18.00, true, false, 4, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.products (id, category_id, name, slug, short_description, description, meta_title, meta_description, hsn_code, gst_rate, is_active, is_featured, sort_order, created_at, updated_at) VALUES (6, 3, 'Heart Chunk Glitter', 'heart-chunk-glitter', 'Heart shaped glitter pieces for resin art.', 'Heart shaped glitter pieces for resin art.', NULL, NULL, NULL, 18.00, true, false, 5, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');


--
-- Data for Name: product_variants; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (2, 1, 'TT-3000', '3 kg', NULL, 2700.00, 2050.00, 15, NULL, true, 1, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (4, 2, 'ART-750', '750 g', NULL, 1500.00, 1150.00, 25, NULL, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (5, 2, 'ART-1500', '1.5 kg', NULL, 2600.00, 1990.00, 12, NULL, true, 1, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (6, 3, 'CAST-1500', '1.5 kg', NULL, 1700.00, 1300.00, 10, NULL, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (7, 3, 'CAST-4500', '4.5 kg', NULL, 4600.00, 3550.00, 6, NULL, true, 1, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (9, 4, 'GP-SILV-50', '50 g', 'Silver', 150.00, 110.00, 50, NULL, true, 1, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (10, 4, 'GP-HOLO-50', '50 g', 'Holographic', 180.00, 135.00, 40, NULL, true, 2, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (11, 5, 'CG-STAR-GOLD', '20 g', 'Gold', 120.00, 90.00, 30, NULL, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (12, 5, 'CG-STAR-SILV', '20 g', 'Silver', 120.00, 90.00, 0, NULL, true, 1, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (13, 6, 'CG-HEART-RED', '20 g', 'Red', 120.00, 90.00, 30, NULL, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-11-29 01:28:30.705001+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (3, 1, 'TT-15000', '15 kg', NULL, 10500.00, 8100.00, 5, NULL, true, 2, '2026-11-29 01:28:30.705001+05:30', '2026-12-03 00:49:29.102106+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (8, 4, 'GP-GOLD-50', '50 g', 'Gold', 150.00, 110.00, 50, NULL, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-12-04 23:25:45.437086+05:30');
INSERT INTO public.product_variants (id, product_id, sku, size, colour, mrp, price, stock, weight_grams, is_active, sort_order, created_at, updated_at) VALUES (1, 1, 'TT-1500', '1.5 kg', NULL, 1400.00, 1050.00, 17, NULL, true, 0, '2026-11-29 01:28:30.705001+05:30', '2026-12-04 23:33:26.363238+05:30');


--
-- Data for Name: product_images; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.product_images (id, product_id, variant_id, url, alt, sort_order) VALUES (2, 1, NULL, 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQyQ_ByTIeQ7juZsY2sqM7ygm-qpfvOfI5h-Xh82Sj3fS-w9-KAADrhfsfJAfLUnceImK4aozDznnl84Eonh3fteaIa4byqiO2YtVaR8oPr', 'tEST', 0);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_id_seq', 3, true);


--
-- Name: product_images_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_images_id_seq', 2, true);


--
-- Name: product_variants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_variants_id_seq', 15, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 7, true);


--
-- PostgreSQL database dump complete
--


