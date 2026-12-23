-- b444: with more than one player, "any signed-in user may list the photo bucket" would show everyone's file names, and a name is
-- all it takes to open a photo. Players may now only list their own. (Uploads still work: upsert only needs to see your own rows.)
drop policy if exists "blobs read" on storage.objects;
create policy "blobs read" on storage.objects for select to authenticated using (bucket_id = 'blobs' and owner = auth.uid());
