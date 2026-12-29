// js/macera/macera-depo.js
// Macera oyunu için adaptör mimarisine uygun veri katmanı.
// Bugünkü uygulama: YerelDepo (localStorage).
// İleride TursoDepo aynı sözleşmeyi uygulayarak tek satır kural değişikliği ile devreye girer.

const ODA_KOD_ALFABESI = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const VARSAYILAN_ON_EK = "tentifor.macera";
const KULLANILMIS_KOD_SON_EK = "kullanilmisOdaKodlari";
const GECERLI_DUGUM_DURUMLARI = ["sakin", "kaos", "dusman"];
const CEKIRDEK_STATLAR = ["can", "guc", "bilgi", "beyazTasEnerjisi"];

function simdi() {
  return new Date().toISOString();
}

function jsonKopyala(deger) {
  if (deger === undefined) return null;
  return JSON.parse(JSON.stringify(deger));
}

function rastgeleId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `macera-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export class MaceraHata extends Error {
  constructor(mesaj) {
    super(mesaj);
    this.name = "MaceraHata";
  }
}

// Veri sözleşmesi (adaptör arayüzü).
// YerelDepo ve ilerideki TursoDepo bu sınıfı genişletir.
export class MaceraDeposu {
  async odaKoduUret() { throw new MaceraHata("Uygulanmadı: odaKoduUret"); }
  async kodKullanildiMi(_kod) { throw new MaceraHata("Uygulanmadı: kodKullanildiMi"); }
  async kullanilmisKodlar() { throw new MaceraHata("Uygulanmadı: kullanilmisKodlar"); }

  async sablonOlustur(_sablon) { throw new MaceraHata("Uygulanmadı: sablonOlustur"); }
  async sablonGetir(_id) { throw new MaceraHata("Uygulanmadı: sablonGetir"); }
  async sablonKaydet(_id, _sablon) { throw new MaceraHata("Uygulanmadı: sablonKaydet"); }
  async sablonListesi() { throw new MaceraHata("Uygulanmadı: sablonListesi"); }
  async sablonSil(_id) { throw new MaceraHata("Uygulanmadı: sablonSil"); }

  async odaOlustur(_sablon, _secenekler) { throw new MaceraHata("Uygulanmadı: odaOlustur"); }
  async odaGetir(_kod) { throw new MaceraHata("Uygulanmadı: odaGetir"); }
  async odaKaydet(_kod, _oda) { throw new MaceraHata("Uygulanmadı: odaKaydet"); }
  async odaListesi(_modFiltre) { throw new MaceraHata("Uygulanmadı: odaListesi"); }
  async odaMuhurle(_kod, _uyumPuanlari) { throw new MaceraHata("Uygulanmadı: odaMuhurle"); }

  async oyuncuEkle(_odaKod, _oyuncu) { throw new MaceraHata("Uygulanmadı: oyuncuEkle"); }
  async oyuncuGetir(_odaKod, _oyuncuId) { throw new MaceraHata("Uygulanmadı: oyuncuGetir"); }
  async oyuncuGuncelle(_odaKod, _oyuncuId, _degisiklikler) { throw new MaceraHata("Uygulanmadı: oyuncuGuncelle"); }
  async oyuncuKonumGuncelle(_odaKod, _oyuncuId, _dugumId) { throw new MaceraHata("Uygulanmadı: oyuncuKonumGuncelle"); }
  async oyuncuStatAyarla(_odaKod, _oyuncuId, _statAdi, _deger) { throw new MaceraHata("Uygulanmadı: oyuncuStatAyarla"); }
  async oyuncuStatArttir(_odaKod, _oyuncuId, _statAdi, _miktar) { throw new MaceraHata("Uygulanmadı: oyuncuStatArttir"); }
  async oyuncuEtiketEkle(_odaKod, _oyuncuId, _etiket) { throw new MaceraHata("Uygulanmadı: oyuncuEtiketEkle"); }
  async oyuncuEtiketKaldir(_odaKod, _oyuncuId, _etiket) { throw new MaceraHata("Uygulanmadı: oyuncuEtiketKaldir"); }
  async oyuncuKilitAyarla(_odaKod, _oyuncuId, _kilitli) { throw new MaceraHata("Uygulanmadı: oyuncuKilitAyarla"); }

  async dugumDurumuGetir(_odaKod, _dugumId) { throw new MaceraHata("Uygulanmadı: dugumDurumuGetir"); }
  async dugumDurumuAyarla(_odaKod, _dugumId, _durum, _iz) { throw new MaceraHata("Uygulanmadı: dugumDurumuAyarla"); }
  async dugumIziEkle(_odaKod, _dugumId, _iz) { throw new MaceraHata("Uygulanmadı: dugumIziEkle"); }

  async esyaEkle(_odaKod, _oyuncuId, _esya) { throw new MaceraHata("Uygulanmadı: esyaEkle"); }
  async esyaCikar(_odaKod, _oyuncuId, _esyaKimligi) { throw new MaceraHata("Uygulanmadı: esyaCikar"); }
  async esyaTransfer(_odaKod, _kaynakOyuncuId, _hedefOyuncuId, _esyaKimligi) { throw new MaceraHata("Uygulanmadı: esyaTransfer"); }
  async esyaListesi(_odaKod, _oyuncuId) { throw new MaceraHata("Uygulanmadı: esyaListesi"); }

  async fisiltiKanaliAc(_odaKod, _oyuncuAId, _oyuncuBId) { throw new MaceraHata("Uygulanmadı: fisiltiKanaliAc"); }
  async fisiltiKanaliGetir(_odaKod, _kanalId) { throw new MaceraHata("Uygulanmadı: fisiltiKanaliGetir"); }
  async fisiltiMesajiEkle(_odaKod, _kanalId, _gonderenId, _metin) { throw new MaceraHata("Uygulanmadı: fisiltiMesajiEkle"); }
  async fisiltiKanaliKapat(_odaKod, _kanalId) { throw new MaceraHata("Uygulanmadı: fisiltiKanaliKapat"); }
  async ayniDugumdekiOyuncular(_odaKod, _dugumId, _haricOyuncuId) { throw new MaceraHata("Uygulanmadı: ayniDugumdekiOyuncular"); }

  async uyumPuaniHesapla(_oda, _oyuncu) { throw new MaceraHata("Uygulanmadı: uyumPuaniHesapla"); }
}

// Bugün kullanılan uygulama: tarayıcı localStorage.
export class YerelDepo extends MaceraDeposu {
  constructor(secenekler = {}) {
    super();
    this.onEk = secenekler.onEk || VARSAYILAN_ON_EK;
    this.depolama = secenekler.depolama || globalThis.localStorage;
    if (!this.depolama) {
      throw new MaceraHata("localStorage bulunamadı; YerelDepo tarayıcı ortamında çalışır.");
    }
  }

  anahtar(...parcalar) {
    return [this.onEk, ...parcalar].filter(Boolean).join(".");
  }

  oku(anahtar) {
    const ham = this.depolama.getItem(anahtar);
    if (ham === null || ham === undefined) return null;
    try {
      return JSON.parse(ham);
    } catch (hata) {
      throw new MaceraHata(`Depo okuma hatası (${anahtar}): ${hata.message}`);
    }
  }

  yaz(anahtar, deger) {
    try {
      this.depolama.setItem(anahtar, JSON.stringify(deger));
    } catch (hata) {
      throw new MaceraHata(`Depo yazma hatası (${anahtar}): ${hata.message}`);
    }
  }

  sil(anahtar) {
    this.depolama.removeItem(anahtar);
  }

  kullanilmisKodlar() {
    const liste = this.oku(this.anahtar(KULLANILMIS_KOD_SON_EK));
    return new Set(Array.isArray(liste) ? liste : []);
  }

  kodKullanildiMi(kod) {
    return this.kullanilmisKodlar().has(kod);
  }

  koduKullanildiIsaretle(kod) {
    const kodlar = this.kullanilmisKodlar();
    kodlar.add(kod);
    this.yaz(this.anahtar(KULLANILMIS_KOD_SON_EK), [...kodlar]);
  }

  async odaKoduUret() {
    let deneme = 0;
    while (deneme < 10000) {
      let kod = "";
      for (let i = 0; i < 6; i += 1) {
        kod += ODA_KOD_ALFABESI[Math.floor(Math.random() * ODA_KOD_ALFABESI.length)];
      }
      if (!this.kodKullanildiMi(kod)) return kod;
      deneme += 1;
    }
    throw new MaceraHata("Benzersiz oda kodu üretilemedi.");
  }

  odaAnahtari(kod) {
    return this.anahtar("oda", kod);
  }

  sablonAnahtari(id) {
    return this.anahtar("sablon", id);
  }

  sablonIndexAnahtari() {
    return this.anahtar("sablonIndex");
  }

  async sablonOlustur(sablon) {
    if (!sablon || typeof sablon !== "object") {
      throw new MaceraHata("Şablon nesnesi gerekli.");
    }
    const id = sablon.id || rastgeleId();
    const kayit = jsonKopyala(sablon);
    kayit.id = id;
    kayit.olusturmaZamani = kayit.olusturmaZamani || simdi();
    kayit.guncellemeZamani = simdi();

    this.yaz(this.sablonAnahtari(id), kayit);

    const index = this.oku(this.sablonIndexAnahtari()) || [];
    if (!index.includes(id)) {
      index.push(id);
      this.yaz(this.sablonIndexAnahtari(), index);
    }

    return id;
  }

  async sablonGetir(id) {
    if (!id) return null;
    return jsonKopyala(this.oku(this.sablonAnahtari(id)));
  }

  async sablonKaydet(id, sablon) {
    if (!id) throw new MaceraHata("Şablon kimliği gerekli.");
    const mevcut = this.oku(this.sablonAnahtari(id));
    if (!mevcut) throw new MaceraHata(`Şablon bulunamadı: ${id}`);
    const kayit = jsonKopyala(sablon);
    kayit.id = id;
    kayit.olusturmaZamani = mevcut.olusturmaZamani;
    kayit.guncellemeZamani = simdi();
    this.yaz(this.sablonAnahtari(id), kayit);
    return jsonKopyala(kayit);
  }

  async sablonListesi() {
    const index = this.oku(this.sablonIndexAnahtari()) || [];
    const liste = [];
    for (const id of index) {
      const sablon = this.oku(this.sablonAnahtari(id));
      if (!sablon) continue;
      liste.push({
        id: sablon.id,
        ad: sablon.ad || null,
        aciklama: sablon.aciklama || null,
        olusturmaZamani: sablon.olusturmaZamani || null,
        guncellemeZamani: sablon.guncellemeZamani || null
      });
    }
    return liste;
  }

  async sablonSil(id) {
    if (!id) throw new MaceraHata("Şablon kimliği gerekli.");
    this.sil(this.sablonAnahtari(id));
    const index = (this.oku(this.sablonIndexAnahtari()) || []).filter((x) => x !== id);
    this.yaz(this.sablonIndexAnahtari(), index);
    return true;
  }

  oyuncuNormalizeEt(oyuncu = {}, sablon = {}) {
    const baslangicStatlar = (sablon && sablon.baslangicStatlari) || {};
    const statlar = { ...baslangicStatlar, ...(oyuncu.statlar || {}) };
    for (const stat of CEKIRDEK_STATLAR) {
      if (typeof statlar[stat] !== "number") statlar[stat] = 0;
    }

    const acikOpsiyonel = Array.isArray(sablon.acikOpsiyonelStatlar) ? sablon.acikOpsiyonelStatlar : [];
    for (const stat of acikOpsiyonel) {
      if (typeof statlar[stat] !== "number") statlar[stat] = 0;
    }

    const id = oyuncu.id || rastgeleId();
    return {
      id,
      ad: oyuncu.ad || "Oyuncu",
      dugumId: oyuncu.dugumId || (sablon ? sablon.baslangicDugumuId : null) || null,
      statlar,
      maxCan: (typeof oyuncu.maxCan === "number")
        ? oyuncu.maxCan
        : (typeof sablon.maksimumCan === "number" ? sablon.maksimumCan : (statlar.can || 0)),
      etiketler: Array.isArray(oyuncu.etiketler) ? [...oyuncu.etiketler] : [],
      haritaKilidi: !!oyuncu.haritaKilidi,
      beyazTasEsyalari: Array.isArray(oyuncu.beyazTasEsyalari) ? jsonKopyala(oyuncu.beyazTasEsyalari) : [],
      fisiltiKanaliId: oyuncu.fisiltiKanaliId || null
    };
  }

  evrenKopyasiOlustur(sablon) {
    const kopya = jsonKopyala(sablon);
    if (!kopya.dugumDurumlari || typeof kopya.dugumDurumlari !== "object") {
      kopya.dugumDurumlari = {};
    }
    return kopya;
  }

  async odaOlustur(sablon, secenekler = {}) {
    if (!sablon || typeof sablon !== "object" || !sablon.id) {
      throw new MaceraHata("Geçerli bir şablon gerekli.");
    }

    const kod = secenekler.kod || (await this.odaKoduUret());
    if (this.kodKullanildiMi(kod)) {
      throw new MaceraHata(`Oda kodu zaten kullanılmış: ${kod}`);
    }

    const oda = {
      kod,
      mod: "aktif",
      sablonId: sablon.id,
      sablonAdi: sablon.ad || null,
      olusturmaZamani: simdi(),
      muhurlemeZamani: null,
      evren: this.evrenKopyasiOlustur(sablon),
      oyuncular: {},
      fisiltiKanallari: {},
      uyumPuanlari: {}
    };

    const baslangicOyunculari = Array.isArray(secenekler.oyuncular)
      ? secenekler.oyuncular
      : (Array.isArray(secenekler.baslangicOyunculari) ? secenekler.baslangicOyunculari : []);

    for (const oyuncu of baslangicOyunculari) {
      const hazir = this.oyuncuNormalizeEt(oyuncu, sablon);
      oda.oyuncular[hazir.id] = hazir;
    }

    await this._odaYaz(kod, oda);
    this.koduKullanildiIsaretle(kod);
    return jsonKopyala(oda);
  }

  async _odaYaz(kod, oda) {
    this.yaz(this.odaAnahtari(kod), oda);
  }

  async odaGetir(kod) {
    if (!kod) return null;
    return jsonKopyala(this.oku(this.odaAnahtari(kod)));
  }

  async odaKaydet(kod, oda) {
    const mevcut = this.oku(this.odaAnahtari(kod));
    if (mevcut && mevcut.mod === "ani") {
      throw new MaceraHata("Mühürlenmiş anı odasına yazma reddedildi.");
    }
    if (oda && oda.mod === "ani" && mevcut && mevcut.mod !== "ani") {
      // Anı mührü yalnızca odaMuhurle ile atılır.
    }
    await this._odaYaz(kod, oda);
    return jsonKopyala(oda);
  }

  async odaListesi(modFiltre = null) {
    const liste = [];
    for (const kod of this.kullanilmisKodlar()) {
      const oda = this.oku(this.odaAnahtari(kod));
      if (!oda) continue;
      if (modFiltre && oda.mod !== modFiltre) continue;
      liste.push({
        kod: oda.kod,
        mod: oda.mod,
        sablonId: oda.sablonId,
        sablonAdi: oda.sablonAdi,
        olusturmaZamani: oda.olusturmaZamani,
        muhurlemeZamani: oda.muhurlemeZamani,
        oyuncuSayisi: Object.keys(oda.oyuncular || {}).length
      });
    }
    return liste;
  }

  async aktifOdaGetir(kod) {
    const oda = await this.odaGetir(kod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${kod}`);
    if (oda.mod !== "aktif") throw new MaceraHata("Oda anı modunda; yazma/hareket reddedildi.");
    return oda;
  }

  async odaMuhurle(kod, uyumPuanlari = null) {
    const oda = await this.odaGetir(kod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${kod}`);
    if (oda.mod === "ani") return jsonKopyala(oda);

    oda.mod = "ani";
    oda.muhurlemeZamani = simdi();
    oda.uyumPuanlari = oda.uyumPuanlari || {};

    if (uyumPuanlari && typeof uyumPuanlari === "object") {
      oda.uyumPuanlari = { ...oda.uyumPuanlari, ...uyumPuanlari };
    } else {
      for (const oyuncu of Object.values(oda.oyuncular || {})) {
        oda.uyumPuanlari[oyuncu.id] = await this.uyumPuaniHesapla(oda, oyuncu);
      }
    }

    await this._odaYaz(kod, oda);
    return jsonKopyala(oda);
  }

  async uyumPuaniHesapla(_oda, oyuncu) {
    const statlar = (oyuncu && oyuncu.statlar) || {};
    const yanki = typeof statlar.yanki === "number" ? statlar.yanki : 0;
    const can = typeof statlar.can === "number" ? statlar.can : 0;
    const odak = typeof statlar.odak === "number" ? statlar.odak : 0;
    return can + (odak * 5) - (yanki * 5);
  }

  async oyuncuEkle(odaKod, oyuncu = {}) {
    const oda = await this.aktifOdaGetir(odaKod);
    const hazir = this.oyuncuNormalizeEt(oyuncu, oda.evren || {});
    oda.oyuncular[hazir.id] = hazir;
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(hazir);
  }

  async oyuncuGetir(odaKod, oyuncuId) {
    const oda = await this.odaGetir(odaKod);
    if (!oda || !oda.oyuncular || !oda.oyuncular[oyuncuId]) return null;
    return jsonKopyala(oda.oyuncular[oyuncuId]);
  }

  async oyuncuGuncelle(odaKod, oyuncuId, degisiklikler = {}) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);

    const temiz = jsonKopyala(degisiklikler) || {};
    if (temiz.statlar && typeof temiz.statlar === "object") {
      oyuncu.statlar = { ...oyuncu.statlar, ...temiz.statlar };
      delete temiz.statlar;
    }
    Object.assign(oyuncu, temiz);

    await this._odaYaz(odaKod, oda);
    return jsonKopyala(oyuncu);
  }

  async oyuncuKonumGuncelle(odaKod, oyuncuId, dugumId) {
    return this.oyuncuGuncelle(odaKod, oyuncuId, { dugumId });
  }

  async oyuncuStatAyarla(odaKod, oyuncuId, statAdi, deger) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    oyuncu.statlar = oyuncu.statlar || {};
    oyuncu.statlar[statAdi] = deger;
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(oyuncu);
  }

  async oyuncuStatArttir(odaKod, oyuncuId, statAdi, miktar = 1) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    oyuncu.statlar = oyuncu.statlar || {};
    const mevcut = typeof oyuncu.statlar[statAdi] === "number" ? oyuncu.statlar[statAdi] : 0;
    oyuncu.statlar[statAdi] = mevcut + miktar;
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(oyuncu);
  }

  async oyuncuEtiketEkle(odaKod, oyuncuId, etiket) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    oyuncu.etiketler = Array.isArray(oyuncu.etiketler) ? oyuncu.etiketler : [];
    if (!oyuncu.etiketler.includes(etiket)) oyuncu.etiketler.push(etiket);
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(oyuncu);
  }

  async oyuncuEtiketKaldir(odaKod, oyuncuId, etiket) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    oyuncu.etiketler = Array.isArray(oyuncu.etiketler) ? oyuncu.etiketler.filter((x) => x !== etiket) : [];
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(oyuncu);
  }

  async oyuncuKilitAyarla(odaKod, oyuncuId, kilitli) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    oyuncu.haritaKilidi = !!kilitli;
    if (kilitli && !oyuncu.etiketler.includes("esir_kole")) {
      oyuncu.etiketler.push("esir_kole");
    }
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(oyuncu);
  }

  dugumDurumuAnahtari(oda, dugumId) {
    if (!oda.evren.dugumDurumlari || typeof oda.evren.dugumDurumlari !== "object") {
      oda.evren.dugumDurumlari = {};
    }
    if (!oda.evren.dugumDurumlari[dugumId]) {
      oda.evren.dugumDurumlari[dugumId] = { durum: "sakin", izler: [] };
    }
    return oda.evren.dugumDurumlari[dugumId];
  }

  async dugumDurumuGetir(odaKod, dugumId) {
    const oda = await this.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const durum = (oda.evren && oda.evren.dugumDurumlari && oda.evren.dugumDurumlari[dugumId]) || null;
    return jsonKopyala(durum || { durum: "sakin", izler: [] });
  }

  async dugumDurumuAyarla(odaKod, dugumId, durum, iz = null) {
    if (!GECERLI_DUGUM_DURUMLARI.includes(durum)) {
      throw new MaceraHata(`Geçersiz düğüm durumu: ${durum}`);
    }
    const oda = await this.aktifOdaGetir(odaKod);
    const kayit = this.dugumDurumuAnahtari(oda, dugumId);
    kayit.durum = durum;
    if (iz) {
      kayit.izler = Array.isArray(kayit.izler) ? kayit.izler : [];
      kayit.izler.push(jsonKopyala(iz));
    }
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(kayit);
  }

  async dugumIziEkle(odaKod, dugumId, iz) {
    const oda = await this.aktifOdaGetir(odaKod);
    const kayit = this.dugumDurumuAnahtari(oda, dugumId);
    kayit.izler = Array.isArray(kayit.izler) ? kayit.izler : [];
    kayit.izler.push(jsonKopyala(iz));
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(kayit);
  }

  oyuncuBul(oda, oyuncuId) {
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    return oyuncu;
  }

  esyaBulIndex(oyuncu, esyaKimligi) {
    const liste = Array.isArray(oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
    const index = liste.findIndex((esya) => {
      if (esya && typeof esya === "object" && esya.id) return esya.id === esyaKimligi;
      return esya === esyaKimligi;
    });
    if (index < 0) throw new MaceraHata(`Eşya bulunamadı: ${esyaKimligi}`);
    return index;
  }

  async esyaEkle(odaKod, oyuncuId, esya) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = this.oyuncuBul(oda, oyuncuId);
    oyuncu.beyazTasEsyalari = Array.isArray(oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
    oyuncu.beyazTasEsyalari.push(jsonKopyala(esya));
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(esya);
  }

  async esyaCikar(odaKod, oyuncuId, esyaKimligi) {
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncu = this.oyuncuBul(oda, oyuncuId);
    const index = this.esyaBulIndex(oyuncu, esyaKimligi);
    const cikarilan = oyuncu.beyazTasEsyalari.splice(index, 1)[0];
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(cikarilan);
  }

  async esyaTransfer(odaKod, kaynakOyuncuId, hedefOyuncuId, esyaKimligi) {
    if (kaynakOyuncuId === hedefOyuncuId) {
      throw new MaceraHata("Aynı oyuncuya eşya transfer edilemez.");
    }
    const oda = await this.aktifOdaGetir(odaKod);
    const kaynak = this.oyuncuBul(oda, kaynakOyuncuId);
    const hedef = this.oyuncuBul(oda, hedefOyuncuId);
    const index = this.esyaBulIndex(kaynak, esyaKimligi);
    const esya = kaynak.beyazTasEsyalari.splice(index, 1)[0];
    hedef.beyazTasEsyalari = Array.isArray(hedef.beyazTasEsyalari) ? hedef.beyazTasEsyalari : [];
    hedef.beyazTasEsyalari.push(jsonKopyala(esya));
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(esya);
  }

  async esyaListesi(odaKod, oyuncuId) {
    const oyuncu = await this.oyuncuGetir(odaKod, oyuncuId);
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    return jsonKopyala(oyuncu.beyazTasEsyalari || []);
  }

  kanalBul(oda, kanalId) {
    const kanal = oda.fisiltiKanallari && oda.fisiltiKanallari[kanalId];
    if (!kanal) throw new MaceraHata(`Fısıltı kanalı bulunamadı: ${kanalId}`);
    return kanal;
  }

  async fisiltiKanaliAc(odaKod, oyuncuAId, oyuncuBId) {
    if (oyuncuAId === oyuncuBId) {
      throw new MaceraHata("Bir oyuncu kendisiyle fısıltı kanalı açamaz.");
    }
    const oda = await this.aktifOdaGetir(odaKod);
    const oyuncuA = this.oyuncuBul(oda, oyuncuAId);
    const oyuncuB = this.oyuncuBul(oda, oyuncuBId);
    if (oyuncuA.dugumId !== oyuncuB.dugumId) {
      throw new MaceraHata("Fısıltı kanalı yalnızca aynı düğümdeki oyuncular arasında açılabilir.");
    }

    const mevcut = Object.values(oda.fisiltiKanallari || {}).find((kanal) => {
      return kanal.acik !== false
        && Array.isArray(kanal.oyuncular)
        && kanal.oyuncular.includes(oyuncuAId)
        && kanal.oyuncular.includes(oyuncuBId);
    });
    if (mevcut) return mevcut.id;

    const id = rastgeleId();
    oda.fisiltiKanallari = oda.fisiltiKanallari || {};
    oda.fisiltiKanallari[id] = {
      id,
      oyuncular: [oyuncuAId, oyuncuBId],
      acik: true,
      olusturmaZamani: simdi(),
      mesajlar: []
    };
    await this._odaYaz(odaKod, oda);
    return id;
  }

  async fisiltiKanaliGetir(odaKod, kanalId) {
    const oda = await this.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    return jsonKopyala(this.kanalBul(oda, kanalId));
  }

  async fisiltiMesajiEkle(odaKod, kanalId, gonderenId, metin) {
    const oda = await this.aktifOdaGetir(odaKod);
    const kanal = this.kanalBul(oda, kanalId);
    if (kanal.acik === false) throw new MaceraHata("Fısıltı kanalı kapalı.");
    if (!Array.isArray(kanal.oyuncular) || !kanal.oyuncular.includes(gonderenId)) {
      throw new MaceraHata("Gönderen bu fısıltı kanalında değil.");
    }
    kanal.mesajlar = Array.isArray(kanal.mesajlar) ? kanal.mesajlar : [];
    const mesaj = {
      gonderenId,
      metin: String(metin || ""),
      zaman: simdi()
    };
    kanal.mesajlar.push(mesaj);
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(mesaj);
  }

  async fisiltiKanaliKapat(odaKod, kanalId) {
    const oda = await this.aktifOdaGetir(odaKod);
    const kanal = this.kanalBul(oda, kanalId);
    kanal.acik = false;
    kanal.kapanmaZamani = simdi();
    await this._odaYaz(odaKod, oda);
    return jsonKopyala(kanal);
  }

  async ayniDugumdekiOyuncular(odaKod, dugumId, haricOyuncuId = null) {
    const oda = await this.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const sonuc = [];
    for (const oyuncu of Object.values(oda.oyuncular || {})) {
      if (oyuncu.dugumId === dugumId && oyuncu.id !== haricOyuncuId) {
        sonuc.push(jsonKopyala(oyuncu));
      }
    }
    return sonuc;
  }

}

// Turso (uzak) adaptörü: MaceraDeposu sözleşmesinin tamamını uygular.
export class TursoDepo extends MaceraDeposu {
  constructor(secenekler = {}) {
    super();
    this.onEk = secenekler.onEk || VARSAYILAN_ON_EK;
    this.tursoUrl = String(secenekler.tursoUrl || "").replace(/\/+$/, "");
    this.readToken = secenekler.readToken || "";
    this.workerWriteUrl = secenekler.workerWriteUrl || "";
    this.biletGetir = typeof secenekler.biletGetir === "function" ? secenekler.biletGetir : async () => null;
    if (!this.tursoUrl) throw new MaceraHata("tursoUrl gerekli.");
  }
  anahtar(...parcalar) { return [this.onEk, ...parcalar].filter(Boolean).join("."); }
  _pipelineUrl() { return `${this.tursoUrl}/v2/pipeline`; }
  async _readSql(sql, args = []) {
    const govde = { requests: [{ type: "execute", stmt: { sql, args: (args || []).map((d) => ({ type: "text", value: String(d) })) } }, { type: "close" }] };
    const yanit = await fetch(this._pipelineUrl(), { method: "POST", headers: { Authorization: `Bearer ${this.readToken}`, "Content-Type": "application/json" }, body: JSON.stringify(govde) });
    if (!yanit.ok) throw new MaceraHata(`Turso okuma hatası: ${yanit.status}`);
    return yanit.json();
  }
  _satirDegeri(satir) {
    if (Array.isArray(satir)) {
      const ilk = satir[0];
      if (ilk && typeof ilk === "object" && Object.prototype.hasOwnProperty.call(ilk, "value")) return ilk.value;
      return ilk;
    }
    if (satir && typeof satir === "object") {
      if (Object.prototype.hasOwnProperty.call(satir, "value")) return satir.value;
      const anahtarlar = Object.keys(satir);
      if (anahtarlar.length) return satir[anahtarlar[0]];
    }
    return satir;
  }
  async _oku(anahtar) {
    const veri = await this._readSql("SELECT deger FROM macera_depo WHERE anahtar = ?", [anahtar]);
    const satirlar = veri?.results?.[0]?.response?.result?.rows;
    if (!Array.isArray(satirlar) || satirlar.length === 0) return null;
    const ham = this._satirDegeri(satirlar[0]);
    if (ham === null || ham === undefined) return null;
    try { return JSON.parse(ham); } catch { return ham; }
  }
  async _yaz(islem, payload = {}) {
    if (!this.workerWriteUrl) throw new MaceraHata("workerWriteUrl gerekli.");
    const bilet = await this.biletGetir();
    const yanit = await fetch(this.workerWriteUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bilet, islem, payload }) });
    const sonuc = await yanit.json().catch(() => ({}));
    if (!yanit.ok) throw new MaceraHata(sonuc.hata || `Worker yazma hatası: ${yanit.status}`);
    if (sonuc && Object.prototype.hasOwnProperty.call(sonuc, "veri")) return sonuc.veri;
    return sonuc;
  }

  async kullanilmisKodlar() { const liste = await this._oku(this.anahtar(KULLANILMIS_KOD_SON_EK)); return new Set(Array.isArray(liste) ? liste : []); }
  async kodKullanildiMi(kod) { return (await this.kullanilmisKodlar()).has(kod); }
  async odaKoduUret() {
    let deneme = 0;
    while (deneme < 10000) {
      let kod = "";
      for (let i = 0; i < 6; i += 1) kod += ODA_KOD_ALFABESI[Math.floor(Math.random() * ODA_KOD_ALFABESI.length)];
      if (!(await this.kodKullanildiMi(kod))) return kod;
      deneme += 1;
    }
    throw new MaceraHata("Benzersiz oda kodu üretilemedi.");
  }

  async sablonOlustur(sablon) { return this._yaz("sablonOlustur", { sablon }); }
  async sablonGetir(id) { if (!id) return null; return jsonKopyala(await this._oku(this.anahtar("sablon", id))); }
  async sablonKaydet(id, sablon) { return this._yaz("sablonKaydet", { id, sablon }); }
  async sablonListesi() {
    const index = (await this._oku(this.anahtar("sablonIndex"))) || [];
    const liste = [];
    for (const id of index) {
      const s = await this._oku(this.anahtar("sablon", id));
      if (s) liste.push({ id: s.id, ad: s.ad || null, aciklama: s.aciklama || null, olusturmaZamani: s.olusturmaZamani || null, guncellemeZamani: s.guncellemeZamani || null });
    }
    return liste;
  }
  async sablonSil(id) { return this._yaz("sablonSil", { id }); }

  async odaOlustur(sablon, secenekler = {}) { return this._yaz("odaOlustur", { sablon, secenekler }); }
  async odaGetir(kod) { if (!kod) return null; const oda = await this._oku(this.anahtar("oda", kod)); return oda ? jsonKopyala(oda) : null; }
  async odaKaydet(kod, oda) { return this._yaz("odaKaydet", { kod, oda }); }
  async odaListesi(modFiltre = null) {
    const liste = [];
    for (const kod of await this.kullanilmisKodlar()) {
      const oda = await this._oku(this.anahtar("oda", kod));
      if (!oda) continue;
      if (modFiltre && oda.mod !== modFiltre) continue;
      liste.push({ kod: oda.kod, mod: oda.mod, sablonId: oda.sablonId, sablonAdi: oda.sablonAdi, olusturmaZamani: oda.olusturmaZamani, muhurlemeZamani: oda.muhurlemeZamani, oyuncuSayisi: Object.keys(oda.oyuncular || {}).length });
    }
    return liste;
  }
  async odaMuhurle(kod, uyumPuanlari = null) { return this._yaz("odaMuhurle", { kod, uyumPuanlari }); }

  async oyuncuEkle(odaKod, oyuncu = {}) { return this._yaz("oyuncuEkle", { odaKod, oyuncu }); }
  async oyuncuGetir(odaKod, oyuncuId) { const oda = await this.odaGetir(odaKod); return (oda && oda.oyuncular && oda.oyuncular[oyuncuId]) ? jsonKopyala(oda.oyuncular[oyuncuId]) : null; }
  async oyuncuGuncelle(odaKod, oyuncuId, degisiklikler = {}) { return this._yaz("oyuncuGuncelle", { odaKod, oyuncuId, degisiklikler }); }
  async oyuncuKonumGuncelle(odaKod, oyuncuId, dugumId) { return this._yaz("oyuncuKonumGuncelle", { odaKod, oyuncuId, dugumId }); }
  async oyuncuStatAyarla(odaKod, oyuncuId, statAdi, deger) { return this._yaz("oyuncuStatAyarla", { odaKod, oyuncuId, statAdi, deger }); }
  async oyuncuStatArttir(odaKod, oyuncuId, statAdi, miktar = 1) { return this._yaz("oyuncuStatArttir", { odaKod, oyuncuId, statAdi, miktar }); }
  async oyuncuEtiketEkle(odaKod, oyuncuId, etiket) { return this._yaz("oyuncuEtiketEkle", { odaKod, oyuncuId, etiket }); }
  async oyuncuEtiketKaldir(odaKod, oyuncuId, etiket) { return this._yaz("oyuncuEtiketKaldir", { odaKod, oyuncuId, etiket }); }
  async oyuncuKilitAyarla(odaKod, oyuncuId, kilitli) { return this._yaz("oyuncuKilitAyarla", { odaKod, oyuncuId, kilitli }); }

  async dugumDurumuGetir(odaKod, dugumId) {
    const oda = await this.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const durum = (oda.evren && oda.evren.dugumDurumlari && oda.evren.dugumDurumlari[dugumId]) || null;
    return jsonKopyala(durum || { durum: "sakin", izler: [] });
  }
  async dugumDurumuAyarla(odaKod, dugumId, durum, iz = null) { return this._yaz("dugumDurumuAyarla", { odaKod, dugumId, durum, iz }); }
  async dugumIziEkle(odaKod, dugumId, iz) { return this._yaz("dugumIziEkle", { odaKod, dugumId, iz }); }

  async esyaEkle(odaKod, oyuncuId, esya) { return this._yaz("esyaEkle", { odaKod, oyuncuId, esya }); }
  async esyaCikar(odaKod, oyuncuId, esyaKimligi) { return this._yaz("esyaCikar", { odaKod, oyuncuId, esyaKimligi }); }
  async esyaTransfer(odaKod, kaynakOyuncuId, hedefOyuncuId, esyaKimligi) { return this._yaz("esyaTransfer", { odaKod, kaynakOyuncuId, hedefOyuncuId, esyaKimligi }); }
  async esyaListesi(odaKod, oyuncuId) { const o = await this.oyuncuGetir(odaKod, oyuncuId); if (!o) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`); return jsonKopyala(o.beyazTasEsyalari || []); }

  async fisiltiKanaliAc(odaKod, oyuncuAId, oyuncuBId) { return this._yaz("fisiltiKanaliAc", { odaKod, oyuncuAId, oyuncuBId }); }
  async fisiltiKanaliGetir(odaKod, kanalId) {
    const oda = await this.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const kanal = oda.fisiltiKanallari && oda.fisiltiKanallari[kanalId];
    if (!kanal) throw new MaceraHata(`Fısıltı kanalı bulunamadı: ${kanalId}`);
    return jsonKopyala(kanal);
  }
  async fisiltiMesajiEkle(odaKod, kanalId, gonderenId, metin) { return this._yaz("fisiltiMesajiEkle", { odaKod, kanalId, gonderenId, metin }); }
  async fisiltiKanaliKapat(odaKod, kanalId) { return this._yaz("fisiltiKanaliKapat", { odaKod, kanalId }); }
  async ayniDugumdekiOyuncular(odaKod, dugumId, haricOyuncuId = null) {
    const oda = await this.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const sonuc = [];
    for (const oyuncu of Object.values(oda.oyuncular || {})) {
      if (oyuncu.dugumId === dugumId && oyuncu.id !== haricOyuncuId) sonuc.push(jsonKopyala(oyuncu));
    }
    return sonuc;
  }
  async uyumPuaniHesapla(_oda, oyuncu) {
    const statlar = (oyuncu && oyuncu.statlar) || {};
    return (statlar.can || 0) + ((statlar.odak || 0) * 5) - ((statlar.yanki || 0) * 5);
  }
}

export default YerelDepo;
