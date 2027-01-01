"""Makes the spoken names for the pujari in ONE male Bengali voice (Microsoft Bashkar, via the edge-tts package).
Only the fixed list of names below is sent to the speech service, never a visitor's name.
Add 'english spelling': 'বাংলা বানান' pairs to NAMES and run:  python tools/make-name-audio.py
Needs:  pip install edge-tts
"""
import asyncio, os, sys
import edge_tts

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'chants', 'names')
VOICE = 'bn-IN-BashkarNeural'

NAMES = """
siladitya শিলাদিত্য|rahul রাহুল|arjun অর্জুন|amit অমিত|ankit অঙ্কিত|anirban অনির্বাণ|abhishek অভিষেক|aditya আদিত্য|ajay অজয়|akash আকাশ|amar অমর|anand আনন্দ|anup অনুপ|arnab অর্ণব|arun অরুণ|ashok অশোক|ayan অয়ন|biswajit বিশ্বজিৎ|bikash বিকাশ|chandan চন্দন|debashish দেবাশিস|debabrata দেবব্রত|dipak দীপক|dipankar দীপঙ্কর|gautam গৌতম|gopal গোপাল|hari হরি|hiren হীরেন|indranil ইন্দ্রনীল|jayanta জয়ন্ত|joy জয়|kartik কার্তিক|kaushik কৌশিক|krishna কৃষ্ণ|kunal কুণাল|manoj মনোজ|mohan মোহন|mrinal মৃণাল|nikhil নিখিল|nilesh নীলেশ|parth পার্থ|partha পার্থ|pradip প্রদীপ|prasenjit প্রসেনজিৎ|prabir প্রবীর|pranab প্রণব|rajesh রাজেশ|rajib রাজীব|raju রাজু|ramesh রমেশ|rana রানা|ranjit রঞ্জিত|ratan রতন|ravi রবি|rohit রোহিত|ritwik ঋত্বিক|sagar সাগর|samir সমীর|sandip সন্দীপ|sanjay সঞ্জয়|santanu শান্তনু|saurav সৌরভ|sourav সৌরভ|shyam শ্যাম|shiv শিব|soumya সৌম্য|subhas সুভাষ|subrata সুব্রত|sudip সুদীপ|sumit সুমিত|sunil সুনীল|suman সুমন|suresh সুরেশ|sushanta সুশান্ত|swapan স্বপন|tapan তপন|tarun তরুণ|tanmoy তন্ময়|utpal উৎপল|vikram বিক্রম|vijay বিজয়|vivek বিবেক|yash যশ|biplab বিপ্লব|sayan সায়ন|ayush আয়ুষ|debjit দেবজিৎ|pritam প্রীতম|rohan রোহন|rishi ঋষি|shubham শুভম|sujit সুজিৎ|tushar তুষার|souvik সৌভিক|avik অভীক|anik অনীক|dhruba ধ্রুব|sudhir সুধীর|narayan নারায়ণ|mahesh মহেশ|ganesh গণেশ|ram রাম|lakshman লক্ষ্মণ|jagannath জগন্নাথ|balaram বলরাম
ananya অনন্যা|aditi অদিতি|anita অনিতা|anjali অঞ্জলি|antara অন্তরা|arpita অর্পিতা|aparna অপর্ণা|archana অর্চনা|debjani দেবজানী|dipika দীপিকা|durga দুর্গা|gayatri গায়ত্রী|gita গীতা|indrani ইন্দ্রাণী|jaya জয়া|joyita জয়িতা|kajal কাজল|kakoli কাকলি|kavita কবিতা|lakshmi লক্ষ্মী|madhumita মধুমিতা|mamata মমতা|mitali মিতালি|moumita মৌমিতা|namita নমিতা|nandini নন্দিনী|neha নেহা|nilanjana নীলাঞ্জনা|payel পায়েল|pooja পূজা|puja পূজা|priya প্রিয়া|priyanka প্রিয়াঙ্কা|radha রাধা|rekha রেখা|ritu ঋতু|riya রিয়া|rupa রূপা|sabitri সাবিত্রী|sampa সম্পা|sangita সঙ্গীতা|sarita সরিতা|shruti শ্রুতি|sneha স্নেহা|sohini সোহিনী|soma সোমা|sonali সোনালী|sudipta সুদীপ্তা|sumita সুমিতা|sunita সুনীতা|supriya সুপ্রিয়া|swati স্বাতী|tanushree তনুশ্রী|tanima তনিমা|tripti তৃপ্তি|uma উমা|usha ঊষা|mousumi মৌসুমী|sraboni শ্রাবণী|sharmistha শর্মিষ্ঠা|subhra শুভ্রা|kali কালী|sita সীতা|saraswati সরস্বতী|subhadra সুভদ্রা
sharma শর্মা|banerjee বন্দ্যোপাধ্যায়|bandyopadhyay বন্দ্যোপাধ্যায়|chatterjee চট্টোপাধ্যায়|chattopadhyay চট্টোপাধ্যায়|mukherjee মুখোপাধ্যায়|mukhopadhyay মুখোপাধ্যায়|ganguly গঙ্গোপাধ্যায়|gangopadhyay গঙ্গোপাধ্যায়|bhattacharya ভট্টাচার্য|bhattacharjee ভট্টাচার্য|dutta দত্ত|datta দত্ত|dey দে|de দে|ghosh ঘোষ|bose বসু|basu বসু|sen সেন|das দাস|dasgupta দাশগুপ্ত|guha গুহ|roy রায়|ray রায়|chowdhury চৌধুরী|choudhury চৌধুরী|chakraborty চক্রবর্তী|chakrabarti চক্রবর্তী|mondal মণ্ডল|mandal মণ্ডল|biswas বিশ্বাস|paul পাল|pal পাল|saha সাহা|sarkar সরকার|majumdar মজুমদার|mitra মিত্র|nandi নন্দী|pramanik প্রামাণিক|kundu কুণ্ডু|halder হালদার|haldar হালদার|sinha সিংহ|singh সিং|kar কর|laha লাহা|samanta সামন্ত|adhikari অধিকারী|acharya আচার্য|bhowmik ভৌমিক|bhaumik ভৌমিক|maity মাইতি|pandey পাণ্ডে|patra পাত্র|gupta গুপ্ত|kumar কুমার|mishra মিশ্র|misra মিশ্র|patel প্যাটেল|rao রাও|reddy রেড্ডি|nair নায়ার|iyer আইয়ার|verma বর্মা|jha ঝা|tiwari তিওয়ারি|joshi জোশী|mahapatra মহাপাত্র|dash দাশ|panda পণ্ডা|mohanty মহান্তি
"""
GOTRAS = {'kashyap': 'কাশ্যপ', 'bharadwaj': 'ভরদ্বাজ', 'shandilya': 'শাণ্ডিল্য', 'vatsa': 'বাৎস্য', 'gautam': 'গৌতম', 'kaushik': 'কৌশিক', 'vasishtha': 'বশিষ্ঠ', 'alamyan': 'আলম্যান', 'savarna': 'সাবর্ণ', 'maudgalya': 'মৌদ্গল্য', 'parashar': 'পরাশর', 'atreya': 'আত্রেয়', 'jamadagni': 'জমদগ্নি'}


async def make(sem, path, text, rate):
    if os.path.exists(path):
        return
    async with sem:
        for _ in range(3):
            try:
                await edge_tts.Communicate(text, VOICE, rate=rate, pitch='-22Hz').save(path)
                return
            except Exception as e:  # network hiccup: try again
                err = e
        print('failed', text, err, file=sys.stderr)


async def main():
    os.makedirs(os.path.join(OUT, 'gotra'), exist_ok=True)
    sem = asyncio.Semaphore(6)
    jobs = []
    for pair in NAMES.replace('\n', '|').split('|'):
        pair = pair.strip()
        if pair:
            en, bn = pair.split(' ', 1)
            jobs.append(make(sem, os.path.join(OUT, f'{en}.mp3'), bn, '-42%'))
    for en, bn in GOTRAS.items():
        jobs.append(make(sem, os.path.join(OUT, 'gotra', f'{en}.mp3'), bn, '-52%'))
    jobs.append(make(sem, os.path.join(OUT, 'gotra', '_word.mp3'), 'গোত্র', '-52%'))
    await asyncio.gather(*jobs)


asyncio.run(main())
