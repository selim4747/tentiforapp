-- Anonim kullanıcı veri şifresi, korumalı para/ödül/madalya cüzdanı ve isteğe bağlı bulut izinleri
-- Telefonda kalıcı site verisinde (IndexedDB) veri şifresi varsa Supabase'e istek atılmaz;
-- cihazda yoksa veya şifre uyuşmazsa yalnızca bilet doğrulamasıyla buradan çekilir.

CREATE TABLE IF NOT EXISTS public.anonim_kullanici_veri_sifre (
  anon_id TEXT PRIMARY KEY,
  veri_sifresi TEXT NOT NULL,
  bilet_hash TEXT NOT NULL,
  cuzdan JSONB NOT NULL DEFAULT '{"ecka":0,"oduller":[],"madalyalar":[]}'::jsonb,
  bulut_izinleri JSONB NOT NULL DEFAULT '{"taslakBarindirma":false,"evrenler":false,"hikayeler":false,"tercihler":false}'::jsonb,
  olusturma_zamani TIMESTAMPTZ NOT NULL DEFAULT now(),
  guncelleme_zamani TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT anon_id_format_chk CHECK (anon_id ~ '^anon_[A-Za-z0-9_-]{8,80}$'),
  CONSTRAINT veri_sifresi_len_chk CHECK (char_length(veri_sifresi) BETWEEN 32 AND 256),
  CONSTRAINT bilet_hash_len_chk CHECK (char_length(bilet_hash) = 64)
);

ALTER TABLE public.anonim_kullanici_veri_sifre ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.anonim_kullanici_veri_sifre FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.anonim_veri_sifresi_kaydet(
  p_anon_id TEXT,
  p_bilet_hash TEXT,
  p_veri_sifresi TEXT,
  p_cuzdan JSONB DEFAULT NULL,
  p_bulut_izinleri JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mevcut public.anonim_kullanici_veri_sifre%ROWTYPE;
BEGIN
  IF p_anon_id IS NULL OR p_anon_id !~ '^anon_[A-Za-z0-9_-]{8,80}$' THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'gecersiz_anon_id');
  END IF;
  IF p_bilet_hash IS NULL OR char_length(p_bilet_hash) <> 64 THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'gecersiz_bilet');
  END IF;
  IF p_veri_sifresi IS NULL OR char_length(p_veri_sifresi) < 32 OR char_length(p_veri_sifresi) > 256 THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'gecersiz_veri_sifresi');
  END IF;

  SELECT * INTO v_mevcut FROM public.anonim_kullanici_veri_sifre WHERE anon_id = p_anon_id;
  IF FOUND AND v_mevcut.bilet_hash <> p_bilet_hash THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'yetkisiz');
  END IF;

  INSERT INTO public.anonim_kullanici_veri_sifre (
    anon_id, veri_sifresi, bilet_hash, cuzdan, bulut_izinleri, guncelleme_zamani
  )
  VALUES (
    p_anon_id,
    p_veri_sifresi,
    p_bilet_hash,
    COALESCE(p_cuzdan, '{"ecka":0,"oduller":[],"madalyalar":[]}'::jsonb),
    COALESCE(p_bulut_izinleri, '{"taslakBarindirma":false,"evrenler":false,"hikayeler":false,"tercihler":false}'::jsonb),
    now()
  )
  ON CONFLICT (anon_id) DO UPDATE SET
    veri_sifresi = EXCLUDED.veri_sifresi,
    bilet_hash = EXCLUDED.bilet_hash,
    cuzdan = COALESCE(p_cuzdan, public.anonim_kullanici_veri_sifre.cuzdan),
    bulut_izinleri = COALESCE(p_bulut_izinleri, public.anonim_kullanici_veri_sifre.bulut_izinleri),
    guncelleme_zamani = now();

  RETURN jsonb_build_object('ok', true, 'anon_id', p_anon_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.anonim_veri_sifresi_getir(
  p_anon_id TEXT,
  p_bilet_hash TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_kayit public.anonim_kullanici_veri_sifre%ROWTYPE;
BEGIN
  IF p_anon_id IS NULL OR p_bilet_hash IS NULL OR char_length(p_bilet_hash) <> 64 THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'gecersiz_parametre');
  END IF;

  SELECT * INTO v_kayit
  FROM public.anonim_kullanici_veri_sifre
  WHERE anon_id = p_anon_id AND bilet_hash = p_bilet_hash;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'bulunamadi_veya_yetkisiz');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'anon_id', v_kayit.anon_id,
    'veri_sifresi', v_kayit.veri_sifresi,
    'cuzdan', v_kayit.cuzdan,
    'bulut_izinleri', v_kayit.bulut_izinleri,
    'guncelleme_zamani', v_kayit.guncelleme_zamani
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.anonim_cuzdan_ve_izin_guncelle(
  p_anon_id TEXT,
  p_bilet_hash TEXT,
  p_cuzdan JSONB DEFAULT NULL,
  p_bulut_izinleri JSONB DEFAULT NULL,
  p_yeni_bilet_hash TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_guncel public.anonim_kullanici_veri_sifre%ROWTYPE;
BEGIN
  IF p_anon_id IS NULL OR p_bilet_hash IS NULL OR char_length(p_bilet_hash) <> 64 THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'gecersiz_parametre');
  END IF;

  UPDATE public.anonim_kullanici_veri_sifre
  SET
    cuzdan = COALESCE(p_cuzdan, cuzdan),
    bulut_izinleri = COALESCE(p_bulut_izinleri, bulut_izinleri),
    bilet_hash = CASE WHEN p_yeni_bilet_hash IS NOT NULL AND char_length(p_yeni_bilet_hash) = 64 THEN p_yeni_bilet_hash ELSE bilet_hash END,
    guncelleme_zamani = now()
  WHERE anon_id = p_anon_id AND bilet_hash = p_bilet_hash
  RETURNING * INTO v_guncel;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'bulunamadi_veya_yetkisiz');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'anon_id', v_guncel.anon_id,
    'cuzdan', v_guncel.cuzdan,
    'bulut_izinleri', v_guncel.bulut_izinleri
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.anonim_veri_sifresi_sil(
  p_anon_id TEXT,
  p_bilet_hash TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_silinen INTEGER;
BEGIN
  IF p_anon_id IS NULL OR p_bilet_hash IS NULL OR char_length(p_bilet_hash) <> 64 THEN
    RETURN jsonb_build_object('ok', false, 'hata', 'gecersiz_parametre');
  END IF;

  DELETE FROM public.anonim_kullanici_veri_sifre
  WHERE anon_id = p_anon_id AND bilet_hash = p_bilet_hash;

  GET DIAGNOSTICS v_silinen = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'silindi', v_silinen > 0);
END;
$$;

GRANT EXECUTE ON FUNCTION public.anonim_veri_sifresi_kaydet(TEXT, TEXT, TEXT, JSONB, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonim_veri_sifresi_getir(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonim_cuzdan_ve_izin_guncelle(TEXT, TEXT, JSONB, JSONB, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonim_veri_sifresi_sil(TEXT, TEXT) TO anon, authenticated;
