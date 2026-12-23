# Cloud database setup #12 — success

Wed Dec 23 03:29:10 UTC 2026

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
v1.83.0: Pulling from supabase/edge-runtime
b1dd3d113aab: Pulling fs layer
e0abc569db8a: Pulling fs layer
b32a6a2ae6c8: Pulling fs layer
3168c878309a: Pulling fs layer
f96d47fd1dba: Pulling fs layer
bbbb54b72890: Pulling fs layer
3168c878309a: Download complete
ac9f0ab55c0e: Download complete
44136fa355b3: Already exists
b1dd3d113aab: Download complete
e0abc569db8a: Download complete
b32a6a2ae6c8: Download complete
bbbb54b72890: Download complete
b1dd3d113aab: Pull complete
f96d47fd1dba: Download complete
3168c878309a: Pull complete
b32a6a2ae6c8: Pull complete
bbbb54b72890: Pull complete
f96d47fd1dba: Pull complete
e0abc569db8a: Pull complete
Digest: sha256:d32ddd1cc4e9f050997e31093c3708536a21b697594824fc3a10d2e715fd829b
Status: Downloaded newer image for public.ecr.aws/supabase/edge-runtime:v1.83.0
public.ecr.aws/supabase/edge-runtime:v1.83.0
Deploying Function: claude (script size: 4.9 kB)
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
Confirmed by --yes: Apply 2 migrations on project tega (rlgoetbrlrsdijtlwnsb) · production
Applying migration 20261222000000_ai_daily_cap.sql...
Applying migration 20261223000000_private_blobs_list.sql...
Finished supabase db push.
ALL DONE
```
