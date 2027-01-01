// The ten pujaris of the palace; between them they serve all the sanctums. Every record has the same shape:
//   pujariId, godIds (the sanctums he serves), face (his picture, 1-10), name, age, gotra, experience (years), location { city, district, state }, languages,
//   pujasPerformed [{ deity, pujas[] }], otherRituals[], isActive
// There are ten pujaris; one may serve two sanctums of the same tradition (`godId` is the first). `title` is how he is addressed; `nameBn` is his name in Bengali.
// PUJ001 is the record supplied by the temple; the others are imagined, in the same form.
// Every pujari is a Bengali Brahmin of West Bengal: Rarhi or Varendra families (Bandyopadhyay, Chattopadhyay, Mukhopadhyay,
// Gangopadhyay, Bhattacharya, Chakraborty, Bagchi, Lahiri, Sanyal ...), or Goswami and Adhikari Vaishnava Brahmin houses.
import { toBengali } from '../engine/translit'

const LANG_BN = { Bengali: 'বাংলা', Sanskrit: 'সংস্কৃত', Hindi: 'হিন্দি', Odia: 'ওড়িয়া', Tamil: 'তামিল', Telugu: 'তেলুগু' }
const DEITY_BN = {
  'Ma Kali': 'মা কালী', 'Lord Shiva': 'ভগবান শিব', 'Lord Ganesha': 'ভগবান গণেশ', 'Ma Durga': 'মা দুর্গা', 'Lord Vishnu': 'ভগবান বিষ্ণু',
  'Ma Lakshmi': 'মা লক্ষ্মী', 'Ma Saraswati': 'মা সরস্বতী', 'Lord Hanuman': 'ভগবান হনুমান', 'Lord Jagannath': 'প্রভু জগন্নাথ',
  'Radha Krishna': 'রাধাকৃষ্ণ', 'Lord Narasimha': 'ভগবান নৃসিংহ', 'Lord Venkateswara': 'ভগবান বেঙ্কটেশ্বর', 'Sri Chaitanya Mahaprabhu': 'শ্রী চৈতন্য মহাপ্রভু',
  'Ma Manasa': 'মা মনসা', 'Sri Sri Ram Thakur': 'শ্রী শ্রী রামঠাকুর',
}
const PUJA_BN = {
  'Kali Puja': 'কালীপূজা', 'Phalaharini Kali Puja': 'ফলহারিণী কালীপূজা', 'Ratanti Kali Puja': 'রটন্তী কালীপূজা',
  'Shivratri Puja': 'শিবরাত্রি পূজা', Rudrabhishek: 'রুদ্রাভিষেক', 'Shiva Abhishek': 'শিব অভিষেক', 'Shravan Somvar Puja': 'শ্রাবণ সোমবারের পূজা',
  'Ganesh Chaturthi': 'গণেশ চতুর্থী', 'Ganesh Puja': 'গণেশ পূজা', 'Sankashti Chaturthi': 'সংকষ্টী চতুর্থী',
  'Durga Puja': 'দুর্গাপূজা', 'Sandhi Puja': 'সন্ধিপূজা', 'Kumari Puja': 'কুমারী পূজা', Bodhan: 'বোধন',
  'Satyanarayan Puja': 'সত্যনারায়ণ পূজা', 'Ekadashi Puja': 'একাদশীর পূজা',
  'Kojagari Lakshmi Puja': 'কোজাগরী লক্ষ্মীপূজা', 'Diwali Lakshmi Puja': 'দীপাবলির লক্ষ্মীপূজা',
  'Saraswati Puja': 'সরস্বতী পূজা', 'Basanti Panchami Puja': 'বসন্ত পঞ্চমীর পূজা',
  'Hanuman Puja': 'হনুমান পূজা', 'Hanuman Jayanti': 'হনুমান জয়ন্তী', 'Sankat Mochan Puja': 'সংকটমোচন পূজা',
  'Snana Yatra': 'স্নানযাত্রা', 'Ratha Yatra': 'রথযাত্রা', 'Chappan Bhog': 'ছাপ্পান্ন ভোগ',
  Janmashtami: 'জন্মাষ্টমী', 'Jhulan Yatra': 'ঝুলন যাত্রা', 'Dol Yatra': 'দোলযাত্রা',
  'Mahamrityunjaya Japa': 'মহামৃত্যুঞ্জয় জপ', 'Jal Abhisheka': 'জলাভিষেক', 'Dugdha Abhisheka': 'দুগ্ধাভিষেক', Gajan: 'গাজন',
  'Chandi Path': 'চণ্ডীপাঠ', 'Naam Sankirtan': 'নামসংকীর্তন', 'Guru Purnima': 'গুরুপূর্ণিমা',
  'Narasimha Jayanti': 'নৃসিংহ জয়ন্তী', 'Sudarshana Homa': 'সুদর্শন হোম', Brahmotsavam: 'ব্রহ্মোৎসবম্', 'Suprabhatam Seva': 'সুপ্রভাতম সেবা',
  'Gaura Purnima': 'গৌর পূর্ণিমা', 'Nagar Sankirtan': 'নগর সংকীর্তন', 'Hari-naam Sankirtan': 'হরিনাম সংকীর্তন',
  'Manasa Puja': 'মনসা পূজা', 'Nag Panchami': 'নাগপঞ্চমী', Jhapan: 'ঝাঁপান',
  'Griha Pravesh': 'গৃহপ্রবেশ', Annaprashan: 'অন্নপ্রাশন', Upanayan: 'উপনয়ন', 'Marriage Ceremony': 'বিবাহ অনুষ্ঠান', Shraddha: 'শ্রাদ্ধ', Namkaran: 'নামকরণ',
}
const STANDARD_RITUALS = ['Griha Pravesh', 'Annaprashan', 'Upanayan', 'Marriage Ceremony', 'Shraddha', 'Namkaran']

/** A bilingual label: Bengali first (if known), then English. */
export const bn = (en) => PUJA_BN[en] || DEITY_BN[en] || en
export const langBn = (l) => LANG_BN[l] || l
export const gotraBn = (g) => toBengali(g)

const rec = (pujariId, godIds, face, title, nameBn, name, age, gotra, experience, city, languages, pujasPerformed, otherRituals = STANDARD_RITUALS) => ({
  pujariId, godId: godIds[0], godIds, face, title, nameBn, name, age, gotra, experience,
  location: { city, district: city, state: 'West Bengal' },
  languages, pujasPerformed, otherRituals, isActive: true,
})

export const PUJARIS = [
  // supplied by the temple: the Shakta priest of both goddesses, Ma Kali and Ma Durga
  {
    pujariId: 'PUJ001', godId: 'kali', godIds: ['kali', 'durga'], face: 7, title: ['পণ্ডিত', 'Pandit'], nameBn: 'শুভজিৎ ভট্টাচার্য', name: 'Subhajit Bhattacharya', age: 52, gotra: 'Kashyap', experience: 28,
    location: { city: 'Kolkata', district: 'Kolkata', state: 'West Bengal' },
    languages: ['Bengali', 'Sanskrit', 'Hindi'],
    pujasPerformed: [
      { deity: 'Ma Kali', pujas: ['Kali Puja', 'Phalaharini Kali Puja', 'Ratanti Kali Puja'] },
      { deity: 'Ma Durga', pujas: ['Durga Puja', 'Sandhi Puja', 'Kumari Puja', 'Bodhan'] },
      { deity: 'Lord Shiva', pujas: ['Shivratri Puja', 'Rudrabhishek', 'Shiva Abhishek', 'Shravan Somvar Puja'] },
      { deity: 'Lord Ganesha', pujas: ['Ganesh Chaturthi', 'Ganesh Puja', 'Sankashti Chaturthi'] },
      { deity: 'Lord Vishnu', pujas: ['Satyanarayan Puja', 'Ekadashi Puja'] },
      { deity: 'Ma Lakshmi', pujas: ['Kojagari Lakshmi Puja', 'Diwali Lakshmi Puja'] },
      { deity: 'Ma Saraswati', pujas: ['Saraswati Puja', 'Basanti Panchami Puja'] },
      { deity: 'Lord Hanuman', pujas: ['Hanuman Puja', 'Hanuman Jayanti'] },
    ],
    otherRituals: STANDARD_RITUALS,
    isActive: true,
  },
  rec('PUJ002', ['jagannath'], 4, ['পণ্ডিত', 'Pandit'], 'নীলমাধব বাগচী', 'Nilamadhab Bagchi', 59, 'Shandilya', 32, 'Mahesh, Serampore', ['Bengali', 'Sanskrit'],
    [{ deity: 'Lord Jagannath', pujas: ['Snana Yatra', 'Ratha Yatra', 'Chappan Bhog'] }]),
  rec('PUJ003', ['ganesha'], 3, ['পণ্ডিত', 'Pandit'], 'বিনায়ক ভট্টাচার্য', 'Binayak Bhattacharya', 29, 'Shandilya', 9, 'Bhatpara', ['Bengali', 'Sanskrit'],
    [{ deity: 'Lord Ganesha', pujas: ['Ganesh Chaturthi', 'Ganesh Puja', 'Sankashti Chaturthi'] }]),
  // the Vaishnava Goswami of Nabadwip: Radha Krishna and Sri Chaitanya Mahaprabhu
  rec('PUJ004', ['radhakrishna', 'chaitanya'], 1, ['গোস্বামী', 'Goswami'], 'গোপালকৃষ্ণ অধিকারী', 'Gopalkrishna Adhikari', 66, 'Gautam', 40, 'Nabadwip', ['Bengali', 'Sanskrit'],
    [
      { deity: 'Radha Krishna', pujas: ['Janmashtami', 'Jhulan Yatra', 'Dol Yatra'] },
      { deity: 'Sri Chaitanya Mahaprabhu', pujas: ['Gaura Purnima', 'Nagar Sankirtan', 'Hari-naam Sankirtan'] },
    ]),
  // Lord Shiva in the temple and Shiva as the Linga that is bathed
  rec('PUJ005', ['shiva', 'shivalinga'], 6, ['আচার্য', 'Acharya'], 'মহেশ্বর চক্রবর্তী', 'Maheshwar Chakraborty', 68, 'Kashyap', 42, 'Tarakeswar', ['Bengali', 'Sanskrit', 'Hindi'],
    [{ deity: 'Lord Shiva', pujas: ['Shivratri Puja', 'Rudrabhishek', 'Shravan Somvar Puja', 'Mahamrityunjaya Japa', 'Jal Abhisheka', 'Dugdha Abhisheka', 'Gajan'] }]),
  rec('PUJ006', ['digitalkali'], 5, ['আচার্য', 'Acharya'], 'অর্ক গঙ্গোপাধ্যায়', 'Arka Gangopadhyay', 36, 'Kashyap', 12, 'Kolkata', ['Bengali', 'Sanskrit'],
    [{ deity: 'Ma Kali', pujas: ['Kali Puja', 'Phalaharini Kali Puja'] }]),
  rec('PUJ007', ['hanuman'], 2, ['পণ্ডিত', 'Pandit'], 'বাসুদেব সান্যাল', 'Basudeb Sanyal', 46, 'Shandilya', 24, 'Howrah', ['Bengali', 'Sanskrit', 'Hindi'],
    [{ deity: 'Lord Hanuman', pujas: ['Hanuman Puja', 'Hanuman Jayanti', 'Sankat Mochan Puja'] }]),
  // the Vaishnava acharya of Bishnupur: Lord Narasimha and Lord Venkateswara
  rec('PUJ008', ['narasimha', 'venkateswara'], 8, ['আচার্য', 'Acharya'], 'শ্রীনিবাস ভট্টাচার্জী', 'Srinivas Bhattacharjee', 57, 'Kaushik', 31, 'Bishnupur, Bankura', ['Bengali', 'Sanskrit'],
    [
      { deity: 'Lord Narasimha', pujas: ['Narasimha Jayanti', 'Sudarshana Homa'] },
      { deity: 'Lord Venkateswara', pujas: ['Brahmotsavam', 'Suprabhatam Seva'] },
    ]),
  rec('PUJ009', ['manasa'], 9, ['পণ্ডিত', 'Pandit'], 'কার্তিক আচার্য', 'Kartik Acharya', 45, 'Kashyap', 20, 'Basirhat', ['Bengali', 'Sanskrit'],
    [{ deity: 'Ma Manasa', pujas: ['Manasa Puja', 'Nag Panchami', 'Jhapan'] }]),
  rec('PUJ010', ['ramthakur'], 10, ['সেবক', 'Sevak'], 'নিরঞ্জন লাহিড়ী', 'Niranjan Lahiri', 72, 'Shandilya', 45, 'Jadavpur, Kolkata', ['Bengali', 'Sanskrit'],
    [{ deity: 'Sri Sri Ram Thakur', pujas: ['Naam Sankirtan', 'Guru Purnima', 'Satyanarayan Puja'] }], ['Griha Pravesh', 'Annaprashan', 'Namkaran']),
]

/** The pujari who serves a god's sanctum. */
export const pujariOf = (godId) => PUJARIS.find((p) => p.godIds.includes(godId))

// which deity's pujas a pujari performs in each sanctum's hall (the others: his first)
const HALL_DEITY = {
  kali: 'Ma Kali', digitalkali: 'Ma Kali', durga: 'Ma Durga', shiva: 'Lord Shiva', shivalinga: 'Lord Shiva', ganesha: 'Lord Ganesha', hanuman: 'Lord Hanuman',
  radhakrishna: 'Radha Krishna', chaitanya: 'Sri Chaitanya Mahaprabhu', narasimha: 'Lord Narasimha', venkateswara: 'Lord Venkateswara',
}
export const hereOf = (p, godId) => p.pujasPerformed.find((d) => d.deity === HALL_DEITY[godId]) || p.pujasPerformed[0]
