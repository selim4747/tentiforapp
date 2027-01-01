// js/macera/macera-senaryolar.js
// Tentiforverse kanonuna uyumlu hazır EvrenYazar senaryo şablonları.
// Harici bağımlılık yok; saf ES6 veri ve yardımcı fonksiyonlar.

export const HAZIR_SENARYOLAR = [
  {
    id: "tomye-kutuphane-baskini",
    ad: "Büyük Tömye Kütüphanesi Arşiv Baskını",
    aciklama: "Bilgi ve Odak odaklı, fısıltı ve mühür bulmacalı gizli oda keşfi. Kurucu Feil'in ardında bıraktığı kilitli kayıtlar tehlike altında.",
    etiket: "Bilgi · Odak · Mühür Bulmacası",
    baslangicDugumuId: "kapi",
    oyuncular: ["Necale", "Külaf", "Zarın"],
    maksimumCan: 10,
    baslangicStatlari: {
      can: 8,
      guc: 1,
      bilgi: 3,
      beyazTasEnerjisi: 2,
      odak: 2,
      yanki: 0
    },
    acikOpsiyonelStatlar: ["odak", "yanki"],
    dugumler: [
      {
        id: "kapi",
        ad: "Büyük Tömye Kapısı",
        aciklama: "Buz üstü rüzgârların sustuğu taş giriş ve görevli kayıt masası.",
        baslangicDurumu: "sakin",
        baglantilar: ["koridor", "fisilti_kubbe"]
      },
      {
        id: "koridor",
        ad: "Mühürlü Arşiv Koridoru",
        aciklama: "Gırı isyanından kurtarılan nadir katalogların saklandığı dar geçit.",
        baslangicDurumu: "kaos",
        baglantilar: ["kapi", "harita_salonu", "gizli_oda"]
      },
      {
        id: "fisilti_kubbe",
        ad: "Fısıltı Kubbesi",
        aciklama: "Akustiği yalnızca aynı düğümdeki gezginlerin sesini taşıyan okuma kubbesi.",
        baslangicDurumu: "sakin",
        baglantilar: ["kapi", "harita_salonu"]
      },
      {
        id: "harita_salonu",
        ad: "Buz Altı Harita Salonu",
        aciklama: "T59 kaptanının bıraktığı derin deniz haritaları ve şifreli indeks.",
        baslangicDurumu: "sakin",
        baglantilar: ["koridor", "fisilti_kubbe", "gizli_oda"]
      },
      {
        id: "gizli_oda",
        ad: "Kurucunun Gizli Odası",
        aciklama: "Feil'in 624 yıllık görevinden kalma mühürlü arşiv kasası.",
        baslangicDurumu: "dusman",
        baglantilar: ["koridor", "harita_salonu"]
      }
    ],
    olaylar: [
      {
        id: "indeks_coz",
        ad: "Kayıp Katalog İndeksini Çöz",
        dugumId: "kapi",
        statEsik: { bilgi: 2 },
        statDegisim: { bilgi: 1, odak: 1 },
        esyaEkle: {
          id: "arsiv_muhur_anahtari",
          ad: "Arşiv Mühür Anahtarı",
          rezonans: 2,
          aciklama: "Kütüphane görevlilerinin fısıltıyla devrettiği beyaz taş kakmalı mühür."
        },
        etiketEkle: ["katalog_cozuldu"],
        mesaj: "Katalog şifresi çözüldü! Arşiv Mühür Anahtarı envanterine eklendi ve Odağın güçlendi."
      },
      {
        id: "fisilti_yankisi",
        ad: "Kubbedeki Fısıltı İzini Dinle",
        dugumId: "fisilti_kubbe",
        statEsik: { odak: 2 },
        statDegisim: { bilgi: 2, beyazTasEnerjisi: 1 },
        dugumMutasyon: {
          dugumId: "koridor",
          durum: "sakin",
          iz: "Fısıltı Kubbesinden gelen uyumlu tını koridordaki kaosu yatıştırdı."
        },
        mesaj: "Kubbedeki fısıltılar koridorun mührünü sakinleştirdi (+2 Bilgi, +1 Beyaz Taş Enerjisi)."
      },
      {
        id: "harita_sifre",
        ad: "Buz Altı Haritasını Okuma",
        dugumId: "harita_salonu",
        statEsik: { bilgi: 4, odak: 3 },
        statDegisim: { odak: 2, beyazTasEnerjisi: 1 },
        etiketEkle: ["gizli_rota"],
        mesaj: "Derin deniz haritasının arkasına kazınmış gizli geçit ortaya çıktı (+2 Odak)."
      },
      {
        id: "gizli_kasa_muhru",
        ad: "Gizli Oda Mührünü Kır ve Arşivi Koru",
        dugumId: "gizli_oda",
        statEsik: { bilgi: 5, odak: 4 },
        rezonansMin: 2,
        statDegisim: { odak: 3, yanki: -1 },
        dugumMutasyon: {
          dugumId: "gizli_oda",
          durum: "sakin",
          iz: "Kurucunun Gizli Odası baskından kurtarıldı ve yeniden mühürlendi."
        },
        mesaj: "Gizli Oda mührü kusursuz biçimde açılıp yeniden güvenceye alındı! Arşiv kurtarıldı."
      }
    ]
  },
  {
    id: "sabika-sinir-kacisi",
    ad: "Sabıka Üçlüsü: Sınır Kaçışı",
    aciklama: "Tutsaklık mekaniği, Güç ve Çeviklik odaklı kaçış senaryosu. Feil, Saek ve Kaelan E24 sınır karargâhından sıyrılmaya çalışıyor.",
    etiket: "Tutsaklık · Güç · Çeviklik",
    baslangicDugumuId: "hucre",
    oyuncular: ["Feil", "Saek", "Kaelan"],
    maksimumCan: 12,
    baslangicStatlari: {
      can: 9,
      guc: 2,
      bilgi: 2,
      beyazTasEnerjisi: 2,
      ceviklik: 3,
      odak: 1,
      yanki: 1
    },
    acikOpsiyonelStatlar: ["ceviklik", "odak", "yanki"],
    dugumler: [
      {
        id: "hucre",
        ad: "Gözaltı Hücresi",
        aciklama: "Sınır devriyelerinin melez şüphelileri kilitlediği soğuk bölme.",
        baslangicDurumu: "dusman",
        baglantilar: ["avlu", "tunel"]
      },
      {
        id: "avlu",
        ad: "Karargâh Avlusu",
        aciklama: "Projektörlerin taradığı geniş buz kaplı nöbet alanı.",
        baslangicDurumu: "kaos",
        baglantilar: ["hucre", "kule", "iskele"]
      },
      {
        id: "tunel",
        ad: "Buz Altı Kaçak Tüneli",
        aciklama: "Eski dalgıçların kullandığı dar ve kaygan kaçış geçidi.",
        baslangicDurumu: "sakin",
        baglantilar: ["hucre", "iskele"]
      },
      {
        id: "kule",
        ad: "Kırık Sınır Kulesi",
        aciklama: "Devriye alarm sisteminin yönetildiği yüksek gözetleme noktası.",
        baslangicDurumu: "dusman",
        baglantilar: ["avlu", "ax24_hatti"]
      },
      {
        id: "iskele",
        ad: "Buz Gemisi İskelesi",
        aciklama: "Hızlı buz üstü gemilerinin demirlediği rüzgârlı sınır rıhtımı.",
        baslangicDurumu: "kaos",
        baglantilar: ["avlu", "tunel", "ax24_hatti"]
      },
      {
        id: "ax24_hatti",
        ad: "Ax-24 Kaçış Hattı",
        aciklama: "Sınırın ötesine açılan sessiz tahliye noktası.",
        baslangicDurumu: "sakin",
        baglantilar: ["kule", "iskele"]
      }
    ],
    olaylar: [
      {
        id: "devriye_pususu",
        ad: "Sınır Devriyesi Pususu (Tutsaklık Riski)",
        dugumId: "hucre",
        statEsik: { guc: 1 },
        tutsakEt: true,
        statDegisim: { can: -1, yanki: 1 },
        mesaj: "Devriyeler seni kıstırdı ve tutsak etti! Harita kilidini kırmak için Güçlenerek Kaç hamlesini kullan."
      },
      {
        id: "tunel_sizmasi",
        ad: "Tünelden Sessizce Sız",
        dugumId: "tunel",
        statEsik: { ceviklik: 3 },
        statDegisim: { ceviklik: 1, beyazTasEnerjisi: 1 },
        esyaEkle: {
          id: "melez_tas_kirigi",
          ad: "Melez Taş Kırığı",
          rezonans: 2,
          aciklama: "Sabıka soyunun melez rezonansını taşıyan ılık taş parçası."
        },
        mesaj: "Tünelden iz bırakmadan geçtin ve bir Melez Taş Kırığı buldun!"
      },
      {
        id: "alarm_sustur",
        ad: "Kule Alarmını Parçala",
        dugumId: "kule",
        statEsik: { guc: 4, ceviklik: 3 },
        statDegisim: { guc: 1, odak: 2 },
        dugumMutasyon: {
          dugumId: "avlu",
          durum: "sakin",
          iz: "Kule alarmı susturuldu; avludaki devriye düzeni dağıldı."
        },
        mesaj: "Sınır kulesinin alarm düzeneği devrildi! Avlu sakinleşti (+1 Güç, +2 Odak)."
      },
      {
        id: "buz_gemisi_kacis",
        ad: "Buz Gemisini Halatlardan Kurtar",
        dugumId: "iskele",
        statEsik: { guc: 3, ceviklik: 4 },
        statDegisim: { odak: 2, can: 1 },
        dugumMutasyon: {
          dugumId: "iskele",
          durum: "sakin",
          iz: "Sabıka Üçlüsü buz gemisiyle iskeleden ayrıldı."
        },
        mesaj: "Buz gemisi rüzgârı yakaladı! Ax-24 Kaçış Hattına giden yol açıldı."
      }
    ]
  },
  {
    id: "evrengezer-boyut-catlagi",
    ad: "EvrenGezer Boyut Çatlağı",
    aciklama: "Beyaz Taş Enerjisi ve Taş Rezonansı odaklı yüksek kaos senaryosu. Nıraz, Tusard Ma ve Yaşam bozulan zaman çizgisini onarmak zorunda.",
    etiket: "Beyaz Taş · Rezonans · Yüksek Kaos",
    baslangicDugumuId: "votu_krater",
    oyuncular: ["Nıraz", "Tusard Ma", "Yaşam"],
    maksimumCan: 12,
    baslangicStatlari: {
      can: 10,
      guc: 2,
      bilgi: 3,
      beyazTasEnerjisi: 4,
      odak: 2,
      yanki: 2
    },
    acikOpsiyonelStatlar: ["odak", "yanki"],
    dugumler: [
      {
        id: "votu_krater",
        ad: "Votu Meteor Çukuru",
        aciklama: "Rıpep'ın 24 parçasından birinin düştüğü donmuş krater.",
        baslangicDurumu: "kaos",
        baglantilar: ["e25_pazar", "dahriga_kusak"]
      },
      {
        id: "e25_pazar",
        ad: "E25 Yasaklı Taş Pazarı",
        aciklama: "Beyaz Taş yasağından bir gün önceki gizli takas durağı.",
        baslangicDurumu: "sakin",
        baglantilar: ["votu_krater", "zaman_kavsak"]
      },
      {
        id: "dahriga_kusak",
        ad: "Dahrıga Radyasyon Kuşağı",
        aciklama: "6000 yıl ömürlü ışımanın gerçekliği büktüğü tehlikeli sınır.",
        baslangicDurumu: "dusman",
        baglantilar: ["votu_krater", "zaman_kavsak", "catlak_merkez"]
      },
      {
        id: "zaman_kavsak",
        ad: "Zaman Çizgisi Kavşağı",
        aciklama: "Tanrılar Savaşı'ndan sonra çatallanan kırılgan geçit.",
        baslangicDurumu: "kaos",
        baglantilar: ["e25_pazar", "dahriga_kusak", "catlak_merkez"]
      },
      {
        id: "catlak_merkez",
        ad: "Yansıma Çatlağı Merkezi",
        aciklama: "Yalnızca yüksek Taş Rezonansıyla kapatılabilecek boyut yarığı.",
        baslangicDurumu: "dusman",
        baglantilar: ["dahriga_kusak", "zaman_kavsak"]
      }
    ],
    olaylar: [
      {
        id: "meteor_parca_al",
        ad: "Votu Meteorundan Taş Parçası Çıkar",
        dugumId: "votu_krater",
        statEsik: { bilgi: 2 },
        statDegisim: { beyazTasEnerjisi: 2, yanki: 1 },
        esyaEkle: {
          id: "ripep_parcasi_24",
          ad: "Rıpep'ın 24. Taş Parçası",
          rezonans: 3,
          aciklama: "Gebog kabuğu içinden çıkarılmış yüksek rezonanslı Beyaz Taş parçası."
        },
        mesaj: "Rıpep'ın 24. Taş Parçası envanterine eklendi (+3 Rezonans, +2 Beyaz Taş Enerjisi)!"
      },
      {
        id: "bos_tas_edin",
        ad: "Yasaktan Önce Boş Beyaz Taş Edin",
        dugumId: "e25_pazar",
        statEsik: { bilgi: 3 },
        statDegisim: { beyazTasEnerjisi: 2, odak: 1 },
        esyaEkle: {
          id: "bos_beyaz_tas",
          ad: "Güçlü Boş Beyaz Taş",
          rezonans: 2,
          aciklama: "E25 yasağından bir gün önce alınan berrak enerji deposu."
        },
        mesaj: "Güçlü Boş Beyaz Taş elde edildi (+2 Rezonans, +2 Beyaz Taş Enerjisi)."
      },
      {
        id: "radyasyon_kalkani",
        ad: "Dahrıga Işımasını Taşla Dengele",
        dugumId: "dahriga_kusak",
        statEsik: { beyazTasEnerjisi: 5, odak: 3 },
        rezonansMin: 5,
        statDegisim: { odak: 2, yanki: -1 },
        dugumMutasyon: {
          dugumId: "dahriga_kusak",
          durum: "sakin",
          iz: "Dahrıga radyasyonu Beyaz Taş rezonansıyla soğuruldu."
        },
        mesaj: "Yüksek rezonansla Dahrıga kuşağı dengelendi (+2 Odak, -1 Yankı)."
      },
      {
        id: "boyut_catlagi_kapat",
        ad: "Yansıma Çatlağını Mühürle",
        dugumId: "catlak_merkez",
        statEsik: { bilgi: 5, odak: 4, beyazTasEnerjisi: 6 },
        rezonansMin: 7,
        statDegisim: { odak: 4, yanki: -2 },
        dugumMutasyon: {
          dugumId: "catlak_merkez",
          durum: "sakin",
          iz: "Zaman çizgisi onarıldı; Yansıma Çatlağı kalıcı olarak kapatıldı."
        },
        mesaj: "Taş Rezonansı doruğa ulaştı! Boyut çatlağı kapandı ve zaman çizgisi kurtarıldı."
      }
    ]
  },
  {
    id: "golge-kutuphanesi-yankilarin-sirri",
    ad: "Gölge Kütüphanesi: Yankıların Sırrı",
    aciklama: "Rüya ve yankı temalı gelişmiş macera. Gezginler Gölge Kütüphanesi'nin katmanlarında kayıp sayfaları, mühürlü kasaları ve yankıları çözerek zamanın altındaki gerçeği ortaya çıkarır.",
    etiket: "Yankı · Odak · Rüya Katmanları · Mühür",
    baslangicDugumuId: "giris_kubbesi",
    oyuncular: ["Lirael", "Korum", "Sess"],
    maksimumCan: 11,
    baslangicStatlari: {
      can: 9,
      guc: 2,
      bilgi: 3,
      beyazTasEnerjisi: 3,
      odak: 2,
      yanki: 1,
      ceviklik: 3
    },
    acikOpsiyonelStatlar: ["odak", "yanki", "ceviklik"],
    dugumler: [
      {
        id: "giris_kubbesi",
        ad: "Giriş Kubbesi",
        aciklama: "Rüya sisinin ilk karşıladığı, yankıların duvarlarda yürüdüğü cam kubbe.",
        baslangicDurumu: "sakin",
        baglantilar: ["yanki_koridor", "hayalet_okuma_odasi"]
      },
      {
        id: "yanki_koridor",
        ad: "Yankı Koridoru",
        aciklama: "Her adımda sesin kendine döndüğü, kaosla kaplı dar geçit.",
        baslangicDurumu: "kaos",
        baglantilar: ["giris_kubbesi", "muhur_kapisi", "rizgar_alti"]
      },
      {
        id: "hayalet_okuma_odasi",
        ad: "Hayalet Okuma Odası",
        aciklama: "Görünmez sayfaların havada asılı durduğu sessiz okuma salonu.",
        baslangicDurumu: "sakin",
        baglantilar: ["giris_kubbesi", "muhur_kapisi"]
      },
      {
        id: "muhur_kapisi",
        ad: "Yankı Mührü Kapısı",
        aciklama: "Yalnızca yüksek Odak ve Bilgi ile açılan, düşmanca korunan geçit.",
        baslangicDurumu: "dusman",
        baglantilar: ["yanki_koridor", "hayalet_okuma_odasi", "gizli_kasa"]
      },
      {
        id: "rizgar_alti",
        ad: "Rızgar Altı Geçidi",
        aciklama: "Tozlu raf aralarından gizli kasaya uzanan dar yol.",
        baslangicDurumu: "sakin",
        baglantilar: ["yanki_koridor", "gizli_kasa"]
      },
      {
        id: "gizli_kasa",
        ad: "Gölge Kütüphanesi'nin Gizli Kasası",
        aciklama: "Yankıların kökenini ve kayıp sayfaları saklayan son oda.",
        baslangicDurumu: "dusman",
        baglantilar: ["muhur_kapisi", "rizgar_alti"]
      }
    ],
    olaylar: [
      {
        id: "yanki_dinle",
        ad: "Kubbedeki Yankıyı Dinle",
        dugumId: "giris_kubbesi",
        statEsik: { odak: 1 },
        statDegisim: { bilgi: 1, yanki: 1, odak: 1 },
        esyaEkle: {
          id: "yanki_aynasi",
          ad: "Yankı Aynası",
          rezonans: 2,
          aciklama: "Yankıların kaynağını yansıtan, sesi maddeye çeviren cam ayna."
        },
        etiketEkle: ["yanki_duyuldu"],
        mesaj: "Kubbedeki yankılar çözüldü! Yankı Aynası envanterine eklendi (+1 Bilgi, +1 Yankı, +1 Odak)."
      },
      {
        id: "hayalet_sayfa_topla",
        ad: "Hayalet Sayfayı Yakala",
        dugumId: "hayalet_okuma_odasi",
        statEsik: { bilgi: 2 },
        statDegisim: { bilgi: 2, odak: 1 },
        esyaEkle: {
          id: "kayip_sayfa",
          ad: "Kayıp Sayfa",
          rezonans: 2,
          aciklama: "Gölge Kütüphanesi'nden kopmuş, yankılarla yazılı sayfa."
        },
        etiketEkle: ["sayfa_toplandi"],
        mesaj: "Hayalet sayfa yakalandı! Kayıp Sayfa envanterine eklendi (+2 Bilgi, +1 Odak)."
      },
      {
        id: "koridor_sakinlestir",
        ad: "Yankı Koridorunu Sakinleştir",
        dugumId: "yanki_koridor",
        statEsik: { odak: 2 },
        statDegisim: { odak: 1, yanki: -1 },
        dugumMutasyon: {
          dugumId: "yanki_koridor",
          durum: "sakin",
          iz: "Yankılar dengelendi; koridor sakinleşti."
        },
        mesaj: "Yankı koridoru sakinleşti! Yankı dengelendi (+1 Odak)."
      },
      {
        id: "muhur_kir",
        ad: "Yankı Mührünü Kır",
        dugumId: "muhur_kapisi",
        statEsik: { bilgi: 4, odak: 3 },
        rezonansMin: 2,
        statDegisim: { odak: 2, yanki: -1 },
        dugumMutasyon: {
          dugumId: "muhur_kapisi",
          durum: "sakin",
          iz: "Mühür kırıldı; geçit açıldı."
        },
        mesaj: "Yankı Mührü kırıldı! Geçit açıldı (+2 Odak)."
      },
      {
        id: "gizli_kasa_ac",
        ad: "Gizli Kasayı Aç ve Yankıyı Mühürle",
        dugumId: "gizli_kasa",
        statEsik: { bilgi: 5, odak: 4 },
        rezonansMin: 3,
        statDegisim: { odak: 3, yanki: -2 },
        dugumMutasyon: {
          dugumId: "gizli_kasa",
          durum: "sakin",
          iz: "Gizli kasa açıldı; yankılar mühürlendi."
        },
        mesaj: "Gizli kasa açıldı! Yankılar mühürlendi ve zaman çizgisi onarıldı."
      }
    ]
  }
];

export function senaryoBul(id) {
  return HAZIR_SENARYOLAR.find((s) => s.id === id) || null;
}

export function dugumMetniUret(dugumler = []) {
  return dugumler.map((d) => `${d.id}:${d.ad}`).join(", ");
}

export default HAZIR_SENARYOLAR;
