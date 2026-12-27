var e=`-- The project's own fix, limited to the tables of this case; adaptations are listed in SOURCE.md.

DROP POLICY IF EXISTS "Enable update for authenticated users" ON "public"."credits";

DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON "public"."credits";

REVOKE ALL ON TABLE "public"."credits" FROM "anon";

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE "public"."credits" FROM "authenticated";

GRANT SELECT ON TABLE "public"."credits" TO "authenticated";

REVOKE ALL ON SEQUENCE "public"."credits_id_seq" FROM "anon", "authenticated";
`;export{e as default};