import { LANGUAGES, deviceLanguage } from './languages.js';
import { read, save } from './save.js';
const rows = {
  en: 'Play|Best|Score|Stage|Fuel|Fire|Settings|Drag|Buttons|Resume|Menu|Game over|Retry|+1 Life|Full tank|Next|Paused|Language|Watch ad|Ready|Unavailable|Shoot the bridge',
  tr: 'Oyna|Rekor|Skor|Bölüm|Yakıt|Ateş|Ayarlar|Sürükle|Düğmeler|Devam|Menü|Oyun bitti|Yeniden|+1 Can|Dolu depo|İleri|Duraklatıldı|Dil|Reklam izle|Hazır|Kullanılamıyor|Köprüyü vur',
  es: 'Jugar|Récord|Puntos|Nivel|Combustible|Fuego|Ajustes|Arrastrar|Botones|Continuar|Menú|Fin del juego|Reintentar|+1 Vida|Tanque lleno|Siguiente|Pausa|Idioma|Ver anuncio|Listo|No disponible|Dispara al puente',
  hi: 'खेलें|सर्वश्रेष्ठ|अंक|स्तर|ईंधन|गोली|सेटिंग्स|खींचें|बटन|जारी रखें|मेनू|खेल खत्म|फिर खेलें|+1 जीवन|पूरा टैंक|आगे|विराम|भाषा|विज्ञापन देखें|तैयार|उपलब्ध नहीं|पुल पर गोली चलाएँ',
  pt: 'Jogar|Recorde|Pontos|Fase|Combustível|Fogo|Ajustes|Arrastar|Botões|Continuar|Menu|Fim de jogo|Repetir|+1 Vida|Tanque cheio|Avançar|Pausa|Idioma|Ver anúncio|Pronto|Indisponível|Atire na ponte',
  fil: 'Maglaro|Pinakamataas|Puntos|Yugto|Gasolina|Putok|Mga setting|I-drag|Pindutan|Ituloy|Menu|Tapos na|Ulitin|+1 Buhay|Punong tangke|Susunod|Nakahinto|Wika|Manood ng ad|Handa|Hindi magagamit|Barilin ang tulay',
  id: 'Main|Rekor|Skor|Tahap|Bahan bakar|Tembak|Setelan|Geser|Tombol|Lanjut|Menu|Permainan usai|Ulangi|+1 Nyawa|Tangki penuh|Berikut|Jeda|Bahasa|Tonton iklan|Siap|Tidak tersedia|Tembak jembatan',
  ru: 'Играть|Рекорд|Счёт|Этап|Топливо|Огонь|Настройки|Жесты|Кнопки|Продолжить|Меню|Конец игры|Повторить|+1 Жизнь|Полный бак|Далее|Пауза|Язык|Смотреть рекламу|Готово|Недоступно|Стреляй в мост',
  ko: '시작|최고|점수|단계|연료|발사|설정|드래그|버튼|계속|메뉴|게임 종료|다시 시도|목숨 +1|연료 가득|다음|일시 정지|언어|광고 보기|준비|사용 불가|다리를 쏘세요',
  ms: 'Main|Terbaik|Skor|Tahap|Minyak|Tembak|Tetapan|Seret|Butang|Sambung|Menu|Tamat|Cuba lagi|+1 Nyawa|Tangki penuh|Seterusnya|Jeda|Bahasa|Tonton iklan|Sedia|Tidak tersedia|Tembak jambatan',
  it: 'Gioca|Record|Punti|Livello|Carburante|Fuoco|Opzioni|Trascina|Pulsanti|Riprendi|Menu|Fine gioco|Riprova|+1 Vita|Serbatoio pieno|Avanti|Pausa|Lingua|Guarda annuncio|Pronto|Non disponibile|Spara al ponte',
  de: 'Spielen|Rekord|Punkte|Level|Treibstoff|Feuer|Optionen|Ziehen|Tasten|Weiter|Menü|Spiel vorbei|Nochmal|+1 Leben|Voller Tank|Weiter|Pause|Sprache|Werbung ansehen|Bereit|Nicht verfügbar|Schieß auf die Brücke',
  fr: 'Jouer|Record|Score|Niveau|Essence|Tir|Réglages|Glisser|Boutons|Reprendre|Menu|Partie finie|Réessayer|+1 Vie|Plein fait|Suite|Pause|Langue|Voir une pub|Prêt|Indisponible|Tire sur le pont',
  ar: 'العب|الأفضل|النقاط|المرحلة|الوقود|إطلاق|الإعدادات|سحب|أزرار|متابعة|القائمة|انتهت اللعبة|إعادة|حياة إضافية|خزان ممتلئ|التالي|توقف مؤقت|اللغة|شاهد إعلانًا|جاهز|غير متاح|أطلق النار على الجسر',
  ur: 'کھیلیں|بہترین|اسکور|مرحلہ|ایندھن|فائر|ترتیبات|کھینچیں|بٹن|جاری رکھیں|مینو|کھیل ختم|دوبارہ|ایک اضافی جان|بھرا ٹینک|اگلا|وقفہ|زبان|اشتہار دیکھیں|تیار|دستیاب نہیں|پل پر گولی چلائیں',
  ja: 'プレイ|最高|スコア|ステージ|燃料|発射|設定|ドラッグ|ボタン|再開|メニュー|ゲーム終了|再挑戦|残機＋1|満タン|次へ|一時停止|言語|広告を見る|準備完了|利用不可|橋を撃とう',
};
const keys =
  'play best score stage fuel fire settings drag buttons resume menu over retry life tank next pause language ad ready error bridge'.split(
    ' ',
  );
export let lang, rtl;
export const t = {};
export function select(code) {
  lang = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
  rtl = !!lang.rtl;
  const words = rows[lang.code].split('|');
  keys.forEach((k, i) => (t[k] = words[i]));
  save('language', lang.code);
}
select(read('language', deviceLanguage()));
