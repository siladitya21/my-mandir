import { getGod } from '../engine/adminConfig'
// The sweets (naivedya) a devotee can have the pujari offer.
export const SWEETS = [
  { id: 'modak', bn: 'মোদক', en: 'Modak' },
  { id: 'rasgulla', bn: 'রসগোল্লা', en: 'Rasgulla' },
  { id: 'rasagola', bn: 'রসগোলা', en: 'Rasagola' },
  { id: 'sandesh', bn: 'সন্দেশ', en: 'Sandesh' },
  { id: 'mishtidoi', bn: 'মিষ্টি দই', en: 'Mishti doi' },
  { id: 'payesh', bn: 'পায়েস', en: 'Payesh' },
  { id: 'kheer', bn: 'ক্ষীর', en: 'Kheer' },
  { id: 'laddu', bn: 'নাড়ু', en: 'Laddu' },
  { id: 'malpua', bn: 'মালপোয়া', en: 'Malpua' },
  { id: 'rasabali', bn: 'রসাবলি', en: 'Rasabali' },
  { id: 'khaja', bn: 'খাজা', en: 'Khaja' },
  { id: 'peda', bn: 'পেঁড়া', en: 'Peda' },
  { id: 'podapitha', bn: 'পোড়া পিঠা', en: 'Poda Pitha' },
  { id: 'chappanbhog', bn: 'ছাপ্পান্ন ভোগ', en: 'Chhappan Bhog' },
  { id: 'kanika', bn: 'কণিকা', en: 'Kanika (sweet rice)' },
  { id: 'dalma', bn: 'ডালমা', en: 'Dalma' },
  { id: 'khichdi', bn: 'খিচুড়ি', en: 'Khichdi' },
  { id: 'motichoor', bn: 'মতিচুর লাড্ডু', en: 'Motichoor Ladoo' },
  { id: 'boondi', bn: 'বুঁদিয়া লাড্ডু', en: 'Boondi Ladoo' },
  { id: 'muri', bn: 'মুড়ি-গুড়', en: 'Muri with jaggery' },
  { id: 'banana', bn: 'কলা', en: 'Banana' },
  { id: 'rabri', bn: 'রাবড়ি', en: 'Rabri' },
  { id: 'makhanmishri', bn: 'মাখন মিশ্রী', en: 'Makhan Mishri' },
  { id: 'poha', bn: 'পোহা', en: 'Poha' },
  { id: 'chhena', bn: 'ছানা', en: 'Chhena' },
  { id: 'panchamrit', bn: 'পঞ্চামৃত', en: 'Panchamrit' },
  { id: 'thandai', bn: 'ঠান্ডাই', en: 'Thandai' },
  { id: 'belfruit', bn: 'বেল', en: 'Bel fruit' },
  { id: 'coconut', bn: 'নারকেল', en: 'Coconut' },
  { id: 'naru', bn: 'নারকেল নাড়ু', en: 'Naru' },
  { id: 'khichuri', bn: 'খিচুড়ি', en: 'Khichuri' },
  { id: 'labra', bn: 'লাবড়া', en: 'Labra' },
  { id: 'jabasharbat', bn: 'জবার শরবত', en: 'Hibiscus sharbat' },
  { id: 'pantua', bn: 'পান্তুয়া', en: 'Pantua' },
  { id: 'luchi', bn: 'লুচি', en: 'Luchi' },
  { id: 'fruits', bn: 'মৌসুমি ফল', en: 'Seasonal fruits' },
  { id: 'panakam', bn: 'পানকম', en: 'Panakam (jaggery drink)' },
  { id: 'pongal', bn: 'পোঙ্গল', en: 'Pongal' },
  { id: 'curdrice', bn: 'দধ্যোদনম', en: 'Dadhyodanam (curd rice)' },
  { id: 'pulihora', bn: 'পুলিহোরা', en: 'Pulihora (tamarind rice)' },
  { id: 'vadapappu', bn: 'বডাপাপ্পু', en: 'Vadapappu' },
  { id: 'batasha', bn: 'বাতাসা', en: 'Batasha' },
  { id: 'milk', bn: 'দুধ', en: 'Milk' },
  { id: 'chana', bn: 'ভাজা ছোলা', en: 'Roasted gram' },
]

// What each god is offered: sweets, and his traditional bhog and staples. The first sweet is chosen to begin with.
// (Kali Ma and Digital Kali are the same.)
export const GOD_SWEETS = {
  jagannath: { sweets: ['khaja', 'podapitha', 'malpua', 'rasagola', 'kheer'], bhog: ['chappanbhog', 'kanika', 'dalma', 'khichdi'] },
  ganesha: { sweets: ['modak', 'motichoor', 'boondi'], bhog: ['kheer', 'muri', 'banana'] },
  radhakrishna: { sweets: ['malpua', 'rabri', 'kheer', 'peda', 'sandesh'], bhog: ['makhanmishri', 'poha'] },
  shiva: { sweets: ['kheer', 'chhena', 'peda', 'malpua'], bhog: ['panchamrit', 'thandai', 'belfruit', 'coconut'] },
  kali: { sweets: ['naru', 'sandesh', 'rasgulla'], bhog: ['khichuri', 'labra', 'payesh', 'jabasharbat'] },
  durga: { sweets: ['naru', 'sandesh', 'rasgulla', 'pantua', 'laddu'], bhog: ['khichuri', 'payesh', 'luchi', 'fruits'] },
}
GOD_SWEETS.digitalkali = GOD_SWEETS.kali
GOD_SWEETS.shivalinga = GOD_SWEETS.shiva
GOD_SWEETS.hanuman = { sweets: ['boondi', 'motichoor', 'laddu', 'peda', 'kheer'], bhog: ['banana', 'coconut', 'fruits', 'muri', 'panchamrit', 'khichdi', 'chana'] }
GOD_SWEETS.narasimha = { sweets: ['kheer', 'laddu', 'peda'], bhog: ['panakam', 'vadapappu', 'pulihora', 'pongal', 'banana', 'coconut', 'fruits', 'panchamrit', 'khichdi'] }
GOD_SWEETS.venkateswara = { sweets: ['laddu', 'kheer', 'peda'], bhog: ['pongal', 'curdrice', 'pulihora', 'banana', 'coconut', 'panchamrit', 'fruits'] }
GOD_SWEETS.chaitanya = { sweets: ['sandesh', 'rasgulla', 'payesh', 'kheer', 'naru', 'mishtidoi', 'peda', 'laddu'], bhog: ['khichuri', 'banana', 'coconut', 'fruits', 'panchamrit', 'khichdi', 'makhanmishri', 'luchi', 'poha'] }
GOD_SWEETS.manasa = { sweets: ['payesh', 'naru', 'sandesh', 'peda', 'rasgulla', 'mishtidoi', 'kheer', 'batasha'], bhog: ['banana', 'coconut', 'fruits', 'muri', 'khichuri', 'panchamrit', 'milk'] }
/** The sweets and bhog offered in a god's room; any other room offers the usual sweets. */
/** The built-in sweets and bhog of a god. */
export const defaultSweetsFor = (godId) => GOD_SWEETS[godId] || { sweets: SWEETS.filter((x) => !['modak'].includes(x.id)).slice(0, 10).map((x) => x.id), bhog: [] }
/** What is offered in a god's room: the admin's lists from Settings where he has changed them, else the built-in ones. */
export const sweetsFor = (godId) => {
  const base = defaultSweetsFor(godId)
  const o = getGod(godId)
  return { sweets: o.sweets?.length ? o.sweets : base.sweets, bhog: o.bhog ? o.bhog : base.bhog }
}

// gotras people commonly name; anyone can type their own. Unknown gotra: Kashyap (Achyuta).
export const GOTRAS = [
  ['কাশ্যপ', 'Kashyap'],
  ['ভরদ্বাজ', 'Bharadwaj'],
  ['শাণ্ডিল্য', 'Shandilya'],
  ['বাৎস্য', 'Vatsa'],
  ['গৌতম', 'Gautam'],
  ['কৌশিক', 'Kaushik'],
  ['বশিষ্ঠ', 'Vasishtha'],
  ['আলম্যান', 'Alamyan'],
  ['সাবর্ণ', 'Savarna'],
  ['মৌদ্গল্য', 'Maudgalya'],
  ['পরাশর', 'Parashar'],
  ['আত্রেয়', 'Atreya'],
  ['জমদগ্নি', 'Jamadagni'],
]
export const UNKNOWN_GOTRA = 'কাশ্যপ (Kashyap)'
