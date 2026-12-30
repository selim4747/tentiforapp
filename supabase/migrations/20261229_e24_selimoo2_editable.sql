-- E24 (Tömye gezegeninin bulunduğu evren) için Selimoo2 düzenleme yetkisi
-- ve görsel harita/zaman çizelgesi editöründe kanon_evren_yetkili desteği.

insert into public.kanon_evren_yetkileri (kullanici, evren, yetkiler)
select p.id, 'e24', array['duzenle','yayinla','harita','okuma']::text[]
from public.profiller p
where lower(p.kullanici_adi) = 'selimoo2'
on conflict (kullanici, evren) do update
set yetkiler = excluded.yetkiler;

create or replace function public.evren_gorsel_yetki_kontrol(p_evren_id text)
 returns uuid
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  uid uuid := auth.uid();
  evren text := btrim(coalesce(p_evren_id, ''));
  asil uuid;
  kayit_sahibi uuid;
begin
  if uid is null then raise exception 'giriş gerekli'; end if;
  if char_length(evren) not between 1 and 80 then raise exception 'geçersiz evren'; end if;

  if public.kanon_evren_yetkili(evren, 'duzenle') then
    insert into public.evren_gorsel_alanlari(evren_id,sahibi) values(evren,uid) on conflict(evren_id) do nothing;
    select sahibi into kayit_sahibi from public.evren_gorsel_alanlari where evren_id = evren for update;
    return coalesce(kayit_sahibi, uid);
  end if;

  select kullanici into asil from public.evren_sahipleri where slug = evren;
  if found then
    if asil <> uid and not (exists (select 1 from public.ortak_evrenler o where o.id = evren and o.sahip = asil) and public.ortak_uye_mi(evren)) then raise exception 'evren için yetki yok'; end if;
  else
    select sahip into asil from public.ortak_evrenler where id = evren;
    if found then
      if uid <> asil and not public.ortak_uye_mi(evren) then raise exception 'evren için yetki yok'; end if;
    else
      select b.gonderen into asil
      from public.yayindaki_evrenler y left join public.basvurular b on b.id = y.basvuru
      where y.slug = evren;
      if found then
        if asil is null or asil <> uid then raise exception 'evren için yetki yok'; end if;
      elsif exists (select 1 from public.evren_taslaklari d where d.evren_id = evren and d.sahibi <> uid)
            and not exists (select 1 from public.evren_taslaklari d where d.evren_id = evren and d.sahibi = uid) then
        raise exception 'evren için yetki yok';
      elsif exists (select 1 from public.evren_taslaklari d where d.evren_id = evren and d.sahibi = uid) then
        asil := uid;
      else
        asil := null;
      end if;
    end if;
  end if;

  insert into public.evren_gorsel_alanlari(evren_id,sahibi) values(evren,coalesce(asil,uid)) on conflict(evren_id) do nothing;
  select sahibi into kayit_sahibi from public.evren_gorsel_alanlari where evren_id = evren for update;
  if found then
    if asil is not null and asil <> kayit_sahibi then raise exception 'evren için yetki yok'; end if;
    if kayit_sahibi = uid then return kayit_sahibi; end if;
    if exists (select 1 from public.ortak_evrenler o where o.id = evren and o.sahip = kayit_sahibi)
       and public.ortak_uye_mi(evren) then return kayit_sahibi; end if;
    raise exception 'evren için yetki yok';
  end if;
  return coalesce(asil, uid);
end;
$function$;
