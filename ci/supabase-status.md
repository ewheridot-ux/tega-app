# Cloud database setup #11 — success

Mon Dec 21 04:09:33 UTC 2026

```
Warning: --project-ref is deprecated and will be removed in v4. Use --remote=<ref> instead
Target: project rlgoetbrlrsdijtlwnsb
Confirmed by --yes: Set 1 secret on project rlgoetbrlrsdijtlwnsb
│
◇  Setting secrets...
Finished supabase secrets set.
Warning: --project-ref is deprecated and will be removed in v4. Use --remote=<ref> instead
Target: project tega (rlgoetbrlrsdijtlwnsb) · production
Confirmed by --yes: Deploy 1 Function on project tega (rlgoetbrlrsdijtlwnsb) · production
Bundling Function: claude
v1.82.0: Pulling from supabase/edge-runtime
b32a6a2ae6c8: Pulling fs layer
0a6037556585: Pulling fs layer
3168c878309a: Pulling fs layer
b1dd3d113aab: Pulling fs layer
ba9a572c6843: Pulling fs layer
c6a60aae0f61: Pulling fs layer
0a6037556585: Download complete
3168c878309a: Download complete
b1dd3d113aab: Download complete
b32a6a2ae6c8: Download complete
ba9a572c6843: Download complete
44136fa355b3: Already exists
c6a60aae0f61: Download complete
94d58326acc1: Download complete
b1dd3d113aab: Pull complete
3168c878309a: Pull complete
b32a6a2ae6c8: Pull complete
ba9a572c6843: Pull complete
c6a60aae0f61: Pull complete
0a6037556585: Pull complete
Digest: sha256:fbb04a1cd39e603ea1fd9da2277dd5ce45368ee069ded446a9e6601ee955ee22
Status: Downloaded newer image for public.ecr.aws/supabase/edge-runtime:v1.82.0
public.ecr.aws/supabase/edge-runtime:v1.82.0
Deploying Function: claude (script size: 3.7 kB)
Deployed Functions on project rlgoetbrlrsdijtlwnsb: claude
You can inspect your deployment in the Dashboard: https://supabase.com/dashboard/project/rlgoetbrlrsdijtlwnsb/functions
Warning: --project-ref is deprecated and will be removed in v4. Use --remote=<ref> instead
Target: project tega (rlgoetbrlrsdijtlwnsb) · production
Confirmed by --yes: Deploy 1 Function on project tega (rlgoetbrlrsdijtlwnsb) · production
Bundling Function: delete-account
Deploying Function: delete-account (script size: 2.3 kB)
Deployed Functions on project rlgoetbrlrsdijtlwnsb: delete-account
You can inspect your deployment in the Dashboard: https://supabase.com/dashboard/project/rlgoetbrlrsdijtlwnsb/functions
Target: project tega (rlgoetbrlrsdijtlwnsb) · production
Finished supabase link.
Warning: --linked is deprecated and will be removed in v4. Use --remote instead
Target: project tega (rlgoetbrlrsdijtlwnsb) · production
Confirmed by --yes: Apply 1 migration on project tega (rlgoetbrlrsdijtlwnsb) · production
Applying migration 20261220000000_delete_account.sql...
Finished supabase db push.
ALL DONE
```
