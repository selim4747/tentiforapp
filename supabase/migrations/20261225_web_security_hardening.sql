-- Web security hardening: restrict contest bank writes to full admins and prevent
-- fan moderators from removing canon status from an existing canonical universe.

begin;

create or replace function public.yaris_icerik_yukle(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  y text;
  ilk boolean;
begin
  if not public.tam_yonetici_mi() then raise exception 'yetki yok'; end if;

  for y in select jsonb_object_keys(coalesce(p->'banka', '{}')) loop
    if not exists (select 1 from public.yaris_tanim where yaris = y) and y <> 'gunun_kelimesi' then continue; end if;
    delete from public.yaris_banka where yaris = y;
    insert into public.yaris_banka (yaris, no, soru, cevap)
      select y, e.ord::int, coalesce(e.v->'soru', '{}'), coalesce(e.v->'cevap', '{}')
      from jsonb_array_elements(p->'banka'->y) with ordinality as e(v, ord);
  end loop;

  -- İlk Kâşif: ilk yüklemede var olan her şey "eski" sayılır; sonra eklenenler yeni
  select not exists (select 1 from public.kesif_anahtarlari) into ilk;
  insert into public.kesif_anahtarlari (anahtar, eklenme)
    select a, case when ilk then timestamptz '2000-01-01' else now() end
    from jsonb_array_elements_text(coalesce(p->'kesif', '[]')) as a
  on conflict (anahtar) do nothing;

  -- liderlikteki sınırlar içerikle birlikte güncellenir
  if p ? 'sayilar' then
    update public.liderlik_ayar set
      karakter = greatest(coalesce((p->'sayilar'->>'karakter')::int, karakter), 1),
      katman   = greatest(coalesce((p->'sayilar'->>'katman')::int, katman), 1),
      galeri   = greatest(coalesce((p->'sayilar'->>'galeri')::int, galeri), 1),
      madalya  = greatest(coalesce((p->'sayilar'->>'madalya')::int, madalya), 1),
      oyun     = greatest(coalesce((p->'sayilar'->>'oyun')::int, oyun), 1)
    where id = 1;
  end if;

  -- içerik oylamasına açık yapımlar
  if p ? 'yapimlar' and to_regclass('public.oylanabilir') is not null then
    delete from public.oylanabilir where ad not in (select jsonb_array_elements_text(p->'yapimlar'));
    insert into public.oylanabilir (ad) select jsonb_array_elements_text(p->'yapimlar') on conflict do nothing;
  end if;

  update public.yaris_ayar set icerik_ozet = p->>'ozet', guncelleme = now() where id = 1;
  return jsonb_build_object('durum', 'tamam',
    'soru', (select count(*) from public.yaris_banka), 'kesif', (select count(*) from public.kesif_anahtarlari));
end;
$$;

create or replace function public.yayin_kanon(p_token text, p_slug text, p_kanon boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.tam_yonetici_mi() then
    if exists (select 1 from public.yayindaki_evrenler where slug = p_slug and kanon) then
      if not public.moderator_kanon_dogrula(p_token, true) then raise exception 'yetki yok'; end if;
    elsif not public.moderator_kanon_dogrula(p_token, coalesce(p_kanon, false)) then
      raise exception 'yetki yok';
    end if;
  end if;
  update public.yayindaki_evrenler set kanon = coalesce(p_kanon, false) where slug = p_slug;
  return found;
end;
$$;

notify pgrst, 'reload schema';
commit;
