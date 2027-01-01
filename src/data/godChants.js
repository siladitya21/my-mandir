// What each god's pujari recites. Every verse has an id: its recording is src/assets/chants/<id>.mp3, in the one male Bengali voice.
// (Jagannath's chants, which also cover Balabhadra and Subhadra, are in RoomInside.jsx.)
// To make or change recordings, edit the texts in tools/make-god-chants.py and run it.
import { toDevanagari } from '../engine/translit'

const whoOf = (vow) => `${vow.nameBn || vow.name}${vow.gotraBn || vow.gotra ? `, ${vow.gotraBn || vow.gotra} গোত্র` : ''}`
const dev = (v) => ({ ...v, sa: toDevanagari(v.bn) })
const sankalpa = (vow, bnGod, enGod) =>
  dev({
    id: `sankalpa-${enGod.id}`,
    title: 'সংকল্প · Sankalpa',
    bn: `${whoOf(vow)} — ${bnGod} নমঃ, ইদং নৈবেদ্যং পুষ্পং সমর্পয়ামি।`,
    en: `I offer this food and these flowers to ${enGod.name}, in the name of ${vow.name}.`,
  })

const blessing = (id, bn, en) => ({ id, title: 'আশীর্বাদ · Blessing', bn, en })

export const GOD_CHANTS = {
  ganesha: {
    verses: (vow) => [
      dev({ id: 'dhyana-ganesha', title: 'গণেশ ধ্যান · Ganesha Dhyana', bn: 'শুক্লাম্বরধরং বিষ্ণুং শশিবর্ণং চতুর্ভুজম্।\nপ্রসন্নবদনং ধ্যায়েৎ সর্ববিঘ্নোপশান্তয়ে॥', en: 'I meditate upon the Lord in white garments, moon-bright and four-armed, with a gracious face, for the removal of all obstacles.' }),
      sankalpa(vow, 'শ্রী গণেশায়', { id: 'ganesha', name: 'Lord Ganesha' }),
      dev({ id: 'vakratunda', title: 'বক্রতুণ্ড · Vakratunda', bn: 'বক্রতুণ্ড মহাকায় সূর্যকোটিসমপ্রভ।\nনির্বিঘ্নং কুরু মে দেব সর্বকার্যেষু সর্বদা॥', en: 'O Lord of the curved trunk and mighty body, bright as a million suns: make all my undertakings free of obstacles, always.' }),
      dev({ id: 'mantra-ganesha', title: 'গণেশ মন্ত্র · Ganesha Mantra', bn: 'ওঁ গং গণপতয়ে নমঃ।\nওঁ গং গণপতয়ে নমঃ।\nওঁ গং গণপতয়ে নমঃ॥', en: 'Om Gam Ganapataye Namah: salutations to Ganapati, lord of the hosts.' }),
    ],
    blessing: blessing('blessing-ganesha', 'জয় গণেশ! কল্যাণমস্তু।', 'Jai Ganesha! May you be blessed with well-being.'),
  },
  radhakrishna: {
    verses: (vow) => [
      dev({ id: 'dhyana-krishna', title: 'কৃষ্ণ ধ্যান · Krishna Dhyana', bn: 'বংশীবিভূষিতকরান্নবনীরদাভাৎ\nপীতাম্বরাদরুণবিম্বফলাধরোষ্ঠাৎ।\nপূর্ণেন্দুসুন্দরমুখাদরবিন্দনেত্রাৎ\nকৃষ্ণাৎ পরং কিমপি তত্ত্বমহং ন জানে॥', en: 'I know no truth higher than Krishna: flute in hand, dark as a fresh rain-cloud, clad in yellow silk, with lips red as bimba fruit, a face like the full moon and eyes like lotuses.' }),
      sankalpa(vow, 'শ্রী রাধাকৃষ্ণাভ্যাং', { id: 'radhakrishna', name: 'Sri Radha and Sri Krishna' }),
      dev({ id: 'pranam-radha', title: 'রাধা প্রণাম · Radha Pranam', bn: 'তপ্তকাঞ্চনগৌরাঙ্গি রাধে বৃন্দাবনেশ্বরি।\nবৃষভানুসুতে দেবি প্রণমামি হরিপ্রিয়ে॥', en: 'Salutations to Radha, golden like molten gold, queen of Vrindavan, daughter of Vrishabhanu, beloved of Hari.' }),
      dev({ id: 'mahamantra', title: 'মহামন্ত্র · Maha-mantra', bn: 'হরে কৃষ্ণ হরে কৃষ্ণ কৃষ্ণ কৃষ্ণ হরে হরে।\nহরে রাম হরে রাম রাম রাম হরে হরে॥', en: 'The Hare Krishna maha-mantra, the names of Hari, Krishna and Rama.' }),
    ],
    blessing: blessing('blessing-radhakrishna', 'জয় রাধে কৃষ্ণ! কল্যাণমস্তু।', 'Jai Radhe Krishna! May you be blessed with well-being.'),
  },
  ramthakur: {
    verses: (vow) => [
      sankalpa(vow, 'শ্রী শ্রী রামঠাকুরায়', { id: 'ramthakur', name: 'Sri Sri Ram Thakur' }),
      dev({ id: 'naam-ramthakur', title: 'নাম · The Holy Name', bn: 'জয় রাম, জয় রাম, জয় রাম।\nজয় রাম, জয় রাম, জয় রাম॥', en: 'Joy Ram: the holy name sung in Ram Thakur\'s tradition.' }),
    ],
    blessing: blessing('blessing-ramthakur', 'জয় গুরু! জয় রাম! কল্যাণমস্তু।', 'Joy Guru! Joy Ram! May you be blessed with well-being.'),
  },
  shiva: {
    verses: (vow) => [
      dev({ id: 'dhyana-shiva', title: 'শিব ধ্যান · Shiva Dhyana', bn: 'ধ্যায়েন্নিত্যং মহেশং রজতগিরিনিভং চারুচন্দ্রাবতংসং\nরত্নাকল্পোজ্জ্বলাঙ্গং পরশুমৃগবরাভীতিহস্তং প্রসন্নম্।\nপদ্মাসীনং সমন্তাৎ স্তুতমমরগণৈর্ব্যাঘ্রকৃত্তিং বসানং\nবিশ্বাদ্যং বিশ্ববীজং নিখিলভয়হরং পঞ্চবক্ত্রং ত্রিনেত্রম্॥', en: 'I meditate always on Mahesha: white as a silver mountain, crowned with the moon, bright with jewels, holding the axe and the deer and granting fearlessness, serene, seated on a lotus, praised by the gods, clad in a tiger skin, the source of the world, five-faced and three-eyed.' }),
      sankalpa(vow, 'শ্রী শিবায়', { id: 'shiva', name: 'Lord Shiva' }),
      dev({ id: 'mahamrityunjaya', title: 'মহামৃত্যুঞ্জয় · Mahamrityunjaya', bn: 'ওঁ ত্র্যম্বকং যজামহে সুগন্ধিং পুষ্টিবর্ধনম্।\nউর্বারুকমিব বন্ধনান্ মৃত্যোর্মুক্ষীয় মামৃতাৎ॥', en: 'We worship the three-eyed Lord, fragrant and the nourisher of all: may He free me from death like a ripe cucumber from its stem, and not from immortality.' }),
      dev({ id: 'panchakshari', title: 'পঞ্চাক্ষরী · Panchakshari', bn: 'ওঁ নমঃ শিবায়।\nওঁ নমঃ শিবায়।\nওঁ নমঃ শিবায়॥', en: 'Om Namah Shivaya: salutations to Shiva.' }),
    ],
    blessing: blessing('blessing-shiva', 'হর হর মহাদেব! কল্যাণমস্তু।', 'Har Har Mahadev! May you be blessed with well-being.'),
  },
  kali: {
    verses: (vow) => [
      dev({ id: 'dhyana-kali', title: 'কালী ধ্যান · Kali Dhyana', bn: 'করালবদনাং ঘোরাং মুক্তকেশীং চতুর্ভুজাম্।\nকালিকাং দক্ষিণাং দিব্যাং মুণ্ডমালাবিভূষিতাম্॥', en: 'I meditate on Kalika: fierce of face, terrible, with loosened hair and four arms, divine, adorned with a garland of skulls.' }),
      sankalpa(vow, 'শ্রী কালিকায়ৈ', { id: 'kali', name: 'Ma Kali' }),
      dev({ id: 'stuti-kali', title: 'কালী স্তুতি · Kali Stuti', bn: 'জয়ন্তী মঙ্গলা কালী ভদ্রকালী কপালিনী।\nদুর্গা ক্ষমা শিবা ধাত্রী স্বাহা স্বধা নমোহস্তু তে॥', en: 'Salutations to You, who are Jayanti, Mangala, Kali, Bhadrakali, Kapalini, Durga, Kshama, Shiva, Dhatri, Svaha and Svadha.' }),
      dev({ id: 'mantra-kali', title: 'কালী মন্ত্র · Kali Mantra', bn: 'ওঁ ক্রীং কালিকায়ৈ নমঃ।\nওঁ ক্রীং কালিকায়ৈ নমঃ।\nওঁ ক্রীং কালিকায়ৈ নমঃ॥', en: 'Om Kreem Kalikayai Namah: salutations to Kali.' }),
    ],
    blessing: blessing('blessing-kali', 'জয় মা কালী! কল্যাণমস্তু।', 'Jai Ma Kali! May you be blessed with well-being.'),
  },
  durga: {
    verses: (vow) => [
      dev({ id: 'dhyana-durga', title: 'দুর্গা ধ্যান · Durga Dhyana', bn: 'জটাজূটসমাযুক্তামর্ধেন্দুকৃতলক্ষণাম্।\nলোচনত্রয়সংযুক্তাং পদ্মেন্দুসদৃশাননাম্॥', en: 'I meditate on the Goddess with matted locks, marked with a crescent moon, three-eyed, her face like the lotus and the moon.' }),
      sankalpa(vow, 'শ্রী দুর্গায়ৈ', { id: 'durga', name: 'Ma Durga' }),
      dev({ id: 'stuti-durga', title: 'দেবী স্তুতি · Devi Stuti', bn: 'যা দেবী সর্বভূতেষু শক্তিরূপেণ সংস্থিতা।\nনমস্তস্যৈ নমস্তস্যৈ নমস্তস্যৈ নমো নমঃ॥', en: 'To the Goddess who dwells in all beings in the form of power: salutations to Her, salutations to Her, salutations again and again.' }),
      dev({ id: 'mantra-durga', title: 'দুর্গা মন্ত্র · Durga Mantra', bn: 'ওঁ দুং দুর্গায়ৈ নমঃ।\nওঁ দুং দুর্গায়ৈ নমঃ।\nওঁ দুং দুর্গায়ৈ নমঃ॥', en: 'Om Dum Durgayai Namah: salutations to Durga.' }),
    ],
    blessing: blessing('blessing-durga', 'জয় মা দুর্গা! কল্যাণমস্তু।', 'Jai Ma Durga! May you be blessed with well-being.'),
  },
}
GOD_CHANTS.digitalkali = GOD_CHANTS.kali
GOD_CHANTS.shivalinga = GOD_CHANTS.shiva

// Recordings of these are made by tools/make-god-chants.py (src/assets/chants/<id>.mp3).
// The closing blessings are devotional wording written for this site, not scriptural quotations (have a priest confirm them).
const made = (key, bnGod, enGod, dhyana, mantra, bless) => ({
  verses: (vow) => [
    ...[].concat(dhyana).map((d, i) => dev({ id: `dhyana-${key}${i ? `-${i + 1}` : ''}`, ...d })),
    sankalpa(vow, bnGod, { id: key, name: enGod }),
    dev({ id: `mantra-${key}`, ...mantra }),
  ],
  blessing: blessing(`blessing-${key}`, bless[0], bless[1]),
})
GOD_CHANTS.hanuman = made('hanuman', 'শ্রী হনুমতে', 'Lord Hanuman',
  { title: 'হনুমান ধ্যান · Hanuman Dhyana', bn: 'অতুলিতবলধামং হেমশৈলাভদেহং\nদনুজবনকৃশানুং জ্ঞানিনামগ্রগণ্যম্।\nসকলগুণনিধানং বানরাণামধীশং\nরঘুপতিপ্রিয়ভক্তং বাতজাতং নমামি॥', en: 'I bow to Hanuman, the abode of incomparable strength, radiant like a golden mountain, the destroyer of evil, foremost among the wise and beloved devotee of Lord Rama. (Ramcharitmanas, Sundarkand)' },
  { title: 'হনুমান মন্ত্র · Hanuman Mantra', bn: 'ওঁ শ্রী হনুমতে নমঃ।\nওঁ শ্রী হনুমতে নমঃ।\nওঁ শ্রী হনুমতে নমঃ॥', en: 'Salutations to Lord Hanuman.' },
  ['শ্রী হনুমানের কৃপায় সর্ববিঘ্ন নাশ হোক, শক্তি, সাহস, বুদ্ধি ও ভক্তি বৃদ্ধি হোক।', 'May Hanuman remove obstacles and bless everyone with strength, courage, wisdom and devotion.'])
GOD_CHANTS.narasimha = made('narasimha', 'শ্রী নৃসিংহায়', 'Lord Narasimha',
  [{ title: 'নৃসিংহ প্রণাম · Narasimha Pranam', bn: 'নমস্তে নৃসিংহায় প্রহ্লাদাহ্লাদদায়িনে।\nহিরণ্যকশিপোর্বক্ষঃশিলাটঙ্কনখালয়ে॥', en: 'Salutations to Lord Narasimha, who gives joy to Prahlada and whose claws tore through the stone-like chest of Hiranyakashipu.' },
  { title: 'উগ্রং বীরং · Ugram Viram', bn: 'উগ্রং বীরং মহাবিষ্ণুং জ্বলন্তং সর্বতোমুখম্।\nনৃসিংহং ভীষণং ভদ্রং মৃত্যুমৃত্যুং নমাম্যহম্॥', en: 'I bow to Narasimha: fierce, heroic, the great Vishnu, blazing, facing every way, terrible and yet auspicious, the death of death.' }],
  { title: 'নৃসিংহ মন্ত্র · Narasimha Mantra', bn: 'ওঁ নমো ভগবতে নরসিংহায়।\nওঁ নমো ভগবতে নরসিংহায়॥', en: 'Salutations to the blessed Lord Narasimha.' },
  ['শ্রীলক্ষ্মী নৃসিংহদেবের কৃপায় সর্বভয়, সর্ববিপদ ও অমঙ্গল দূর হোক। সকলের জীবনে শান্তি ও মঙ্গল প্রতিষ্ঠিত হোক।', 'May Lord Lakshmi Narasimha remove fear and danger and establish peace and auspiciousness.'])
GOD_CHANTS.venkateswara = made('venkateswara', 'শ্রী বেঙ্কটেশ্বরায়', 'Lord Venkateswara',
  [{ title: 'বেঙ্কটেশ ধ্যান · Venkatesa Dhyana', bn: 'নমঃ শ্রীভেঙ্কটেশায়\nশুদ্ধজ্ঞানস্বরূপিণে।\nবাসুদেবায় শান্তায়\nশ্রীনিবাসায় মঙ্গলম্॥', en: 'Salutations to Lord Venkateswara, whose nature is pure knowledge, the peaceful Vasudeva and the divine abode of Lakshmi.' },
  { title: 'বেঙ্কটেশ মঙ্গলম্ · Venkatesa Mangalam', bn: 'শ্রিয়ঃকান্তায় কল্যাণনিধয়ে নিধয়েঽর্থিনাম্।\nশ্রীবেঙ্কটনিবাসায় শ্রীনিবাসায় মঙ্গলম্॥', en: 'Blessings upon the beloved of Sri (Lakshmi), the treasure of all that is good and the wealth of those who seek, who dwells on Venkata hill: Srinivasa.' }],
  { title: 'বেঙ্কটেশ মন্ত্র · Venkatesa Mantra', bn: 'ওঁ নমো ভেঙ্কটেশায়।\nওঁ নমো ভেঙ্কটেশায়।\nওঁ নমো ভেঙ্কটেশায়॥', en: 'Salutations to Lord Venkateswara.' },
  ['শ্রীনিবাস ভগবানের কৃপায় সকলের জীবনে শান্তি, সমৃদ্ধি, সুস্বাস্থ্য ও মঙ্গল প্রতিষ্ঠিত হোক।', 'May Lord Srinivasa bless everyone with peace, prosperity, good health and well-being.'])
GOD_CHANTS.chaitanya = made('chaitanya', 'শ্রী চৈতন্যমহাপ্রভবে', 'Sri Chaitanya Mahaprabhu',
  { title: 'গৌর বন্দনা · Gaura Vandana', bn: 'অজানুলম্বিতভুজৌ কনকাবদাতৌ\nসঙ্কীর্তনৈকপিতরৌ কমলায়তাক্ষৌ।\nবিশ্বম্ভরৌ দ্বিজবরৌ যুগধর্মপালৌ\nবন্দে জগৎপ্রিয়করৌ করুণাবতারৌ॥', en: 'I bow to the golden-complexioned divine personalities whose arms extend to their knees, whose eyes resemble lotus petals and who spread congregational chanting and compassion throughout the world.' },
  { title: 'চৈতন্য প্রণাম · Chaitanya Pranam', bn: 'নমো মহাবদান্যায়\nকৃষ্ণপ্রেমপ্রদায় তে।\nকৃষ্ণায় কৃষ্ণচৈতন্য\nনাম্নে গৌরত্বিষে নমঃ॥', en: 'Salutations to the most munificent Lord Krishna Chaitanya, who gives divine love of Krishna and appears with a golden complexion. (Chaitanya Charitamrita, Madhya 19.53)' },
  ['শ্রীগৌরাঙ্গ মহাপ্রভুর কৃপায় সকলের হৃদয়ে কৃষ্ণপ্রেম, ভক্তি ও নামসংকীর্তনের আনন্দ জাগ্রত হোক।', "May Mahaprabhu awaken divine love, devotion and the joy of chanting Krishna's holy names in everyone's heart."])
GOD_CHANTS.manasa = made('manasa', 'শ্রী মনসাদেব্যৈ', 'Ma Manasa Devi',
  { title: 'মনসা ধ্যান · Manasa Dhyana', bn: 'শ্বেতচম্পকবর্ণাভাং রত্নভূষণভূষিতাম্।\nবহ্নিশুদ্ধাংশুকাধানাং নাগযজ্ঞোপবীতিনীম্॥\nমহাজ্ঞানযুতাং চৈব প্রবরাং জ্ঞানিনাং সতাম্।\nসিদ্ধাধিষ্ঠাত্রীদেবীং চ সিদ্ধিং সিদ্ধিপ্রদাং ভজে॥', en: 'I worship Goddess Manasa, radiant like the white champaka flower, adorned with jewels, wearing pure garments and the sacred serpent-thread, the goddess of spiritual accomplishment who grants success. (Brahma Vaivarta Purana, Prakriti Khanda 46)' },
  { title: 'মনসা মন্ত্র · Manasa Mantra', bn: 'ওঁ হ্রীং শ্রীং ক্লীং ঐং মনসাদেব্যৈ স্বাহা।\nওঁ হ্রীং শ্রীং ক্লীং ঐং মনসাদেব্যৈ স্বাহা॥', en: 'Salutations and offerings to Goddess Manasa, the divine protector.' },
  ['মা মনসার কৃপায় সর্পভয়, রোগ, বিপদ ও অমঙ্গল দূর হোক। সকলের পরিবারে সুস্বাস্থ্য, শান্তি ও সমৃদ্ধি প্রতিষ্ঠিত হোক।', 'May Goddess Manasa protect everyone from snakes, illness, danger and misfortune, and bless every family with health, peace and prosperity.'])
