'use strict';
// The passengers' voices. The phone's own reading voice says the line: English in English, Urdu in Urdu, higher or lower for
// each person. Browsers inside other apps often have none; there a short recording of the line is played, and as the last
// way out a made-up murmur with the same rhythm.
const VLINE=[
['Assalam o alaikum! Shukriya rukne ka, chalo maza karte hain.','السلام علیکم! شکریہ رکنے کا، چلو مزہ کرتے ہیں۔'],
['Yay, aa gaye! Main kab se haath hila rah{a|i} th{a|i}.','یے، آ گئے! میں کب سے ہاتھ ہلا رہ{ا|ی} تھ{ا|ی}۔'],
['Wooo! Hawa dekho kaisi lag rahi hai!','واہ! ہوا دیکھو کیسی لگ رہی ہے!'],
['Haha, dil khush ho gaya!','ہاہا، دل خوش ہو گیا!'],
['Chalo chalo, thora aage barho na!','چلو چلو، تھوڑا آگے بڑھو نا!'],
['Oye, kya mor kaata hai!','اوئے، کیا موڑ کاٹا ہے!'],
['Aray! Koi baat nahi, sab theek hai na?','ارے! کوئی بات نہیں، سب ٹھیک ہے نا؟'],
['Bas karo yaar, ab dar lag raha hai.','بس کرو یار، اب ڈر لگ رہا ہے۔'],
['Bohat maza aaya! Phir milenge!','بہت مزہ آیا! پھر ملیں گے!'],
['Hmm, agli dafa zara dhyan se, theek hai?','ہمم، اگلی دفعہ ذرا دھیان سے، ٹھیک ہے؟'],
['Jaldi chalein, meri meeting das minute mein hai!','جلدی چلیں، میری میٹنگ دس منٹ میں ہے!'],
['Shukar hai aap aa gaye. Der ho rahi hai, chalein!','شکر ہے آپ آ گئے۔ دیر ہو رہی ہے، چلیں!'],
['Haan, bilkul aise hi! Time par pohanch jayenge.','ہاں، بالکل ایسے ہی! ٹائم پر پہنچ جائیں گے۔'],
['Ab lagta hai kaam ban jayega.','اب لگتا ہے کام بن جائے گا۔'],
['Bhai, itna aahista? Der ho jayegi!','بھائی، اتنا آہستہ؟ دیر ہو جائے گی!'],
['Main paidal chal{a jaun|i jaun} kya?','میں پیدل چل{ا جاؤں|ی جاؤں} کیا؟'],
['Yeh hui na baat, time bachao!','یہ ہوئی نا بات، ٹائم بچاؤ!'],
['Uff, ab isme bhi time lagega!','اف، اب اس میں بھی ٹائم لگے گا!'],
['Takkar se time nahi bachta!','ٹکر سے ٹائم نہیں بچتا!'],
['Waqt par pohancha diya! Yeh lo, tip bhi rakho.','وقت پر پہنچا دیا! یہ لو، ٹپ بھی رکھو۔'],
['Meeting to gayi haath se...','میٹنگ تو گئی ہاتھ سے۔'],
['Beta, aahista chalana. Mujhe raftaar se dar lagta hai.','بیٹا، آہستہ چلانا۔ مجھے رفتار سے ڈر لگتا ہے۔'],
['Seat pakar li hai. Ab aaram aaram se chalo.','سیٹ پکڑ لی ہے۔ اب آرام آرام سے چلو۔'],
['Aahista! Aahista! Mera dil baith raha hai!','آہستہ! آہستہ! میرا دل بیٹھ رہا ہے!'],
['Itni kya jaldi hai? Manzil kahin nahi ja rahi.','اتنی کیا جلدی ہے؟ منزل کہیں نہیں جا رہی۔'],
['Bilkul theek raftaar hai. Shabash.','بالکل ٹھیک رفتار ہے۔ شاباش۔'],
['Haye! Itna mat jhukao!','ہائے! اتنا مت جھکاؤ!'],
['Mor par zara dheere, please.','موڑ پر ذرا دھیرے، پلیز۔'],
['Main ne kaha tha na aahista!','میں نے کہا تھا نا آہستہ!'],
['Bas, mujhe yahin utaar do!','بس، مجھے یہیں اتار دو!'],
['Kitne aaram se laaye ho. Khush raho!','کتنے آرام سے لائے ہو۔ خوش رہو!'],
['Taangein kaanp rahi hain meri...','ٹانگیں کانپ رہی ہیں میری۔'],
['Suna hai aap sab se tez chalate ho. Dikhao!','سنا ہے آپ سب سے تیز چلاتے ہو۔ دکھاؤ!'],
['Chalo bhai, aaj record torte hain!','چلو بھائی، آج ریکارڈ توڑتے ہیں!'],
['Haaan! Aur khencho!','ہاں! اور کھینچو!'],
['Yeh hai asli raftaar!','یہ ہے اصلی رفتار!'],
['Meter dekho, uff!','میٹر دیکھو، اف!'],
['So gaye kya? Race do!','سو گئے کیا؟ ریس دو!'],
['Saamne wali cycle bhi aage nikal jayegi.','سامنے والی سائیکل بھی آگے نکل جائے گی۔'],
['Kya jhukaya hai! Dobara karo!','کیا جھکایا ہے! دوبارہ کرو!'],
['Haha, takkar! Chalo, uthao, chalo!','ہاہا، ٹکر! چلو، اٹھاؤ، چلو!'],
['Theek hai theek hai, ab bas jeetna hai.','ٹھیک ہے ٹھیک ہے، اب بس جیتنا ہے۔'],
['Bhai, maza aa gaya! Full marks!','بھائی، مزہ آ گیا! فل مارکس!'],
['Thora aur tez hota to maza aata.','تھوڑا اور تیز ہوتا تو مزہ آتا۔'],
['Hi! Main ghoomne aay{a|i} hoon. Raste mein sab dikhana!','ہیلو! میں گھومنے {آیا|آئی} ہوں۔ راستے میں سب دکھانا!'],
['Camera tayyar hai. Chalein?','کیمرہ تیار ہے۔ چلیں؟'],
['Ruko ruko, tasveer dhundli aa rahi hai!','رکو رکو، تصویر دھندلی آ رہی ہے!'],
['Itna tez? Manzar to dekhne do!','اتنا تیز؟ منظر تو دیکھنے دو!'],
['Haan, aise hi. Kitna pyara manzar hai.','ہاں، ایسے ہی۔ کتنا پیارا منظر ہے۔'],
['Wah, mor ke baad naya manzar!','واہ، موڑ کے بعد نیا منظر!'],
['Mera camera! Shukar hai bach gaya.','میرا کیمرہ! شکر ہے بچ گیا۔'],
['Yeh tour mein shamil tha kya?','یہ ٹور میں شامل تھا کیا؟'],
['Itni achhi tasveerein aayi hain! Shukriya!','اتنی اچھی تصویریں آئی ہیں! شکریہ!'],
['Sab tasveerein hil gayi hain...','سب تصویریں ہل گئی ہیں۔'],
['Aao beta, chalte hain. Raste mein ek baat sunata hoon.','آؤ بیٹا، چلتے ہیں۔ راستے میں ایک بات سناتا ہوں۔'],
['Meri jawani mein yeh sarak kachi hoti thi.','میری جوانی میں یہ سڑک کچی ہوتی تھی۔'],
['Hamare zamane mein bhi aise hi chalate the, haha!','ہمارے زمانے میں بھی ایسے ہی چلاتے تھے، ہاہا!'],
['Aaram se beta, meri topi urr jayegi.','آرام سے بیٹا، میری ٹوپی اڑ جائے گی۔'],
['Isi raftaar mein baat karne ka maza hai.','اسی رفتار میں بات کرنے کا مزہ ہے۔'],
['Haath saaf hai tumhara, maan gaye.','ہاتھ صاف ہے تمہارا، مان گئے۔'],
['Koi nahi, main ne bhi bohat takrein maari hain.','کوئی نہیں، میں نے بھی بہت ٹکریں ماری ہیں۔'],
['Ustad bhi kabhi seekhne wala tha. Dhyan rakho.','استاد بھی کبھی سیکھنے والا تھا۔ دھیان رکھو۔'],
['Jeete raho! Achha driver mushkil se milta hai.','جیتے رہو! اچھا ڈرائیور مشکل سے ملتا ہے۔'],
['Seekh jaoge, waqt lagta hai.','سیکھ جاؤ گے، وقت لگتا ہے۔'],
['Baarish! Zara dhyan se, sarak phisalti hai.','بارش! ذرا دھیان سے، سڑک پھسلتی ہے۔'],
['Is mausam mein to pakore banne chahiye.','اس موسم میں تو پکوڑے بننے چاہئیں۔'],
['Barf! Kitna khoobsurat lag raha hai.','برف! کتنا خوبصورت لگ رہا ہے۔'],
['Haath jam gaye mere. Heater hai?','ہاتھ جم گئے میرے۔ ہیٹر ہے؟'],
['Bike par baarish? Bheeg gaye hum to!','بائیک پر بارش؟ بھیگ گئے ہم تو!'],
['Raat ko yeh sarak aur bhi achhi lagti hai.','رات کو یہ سڑک اور بھی اچھی لگتی ہے۔'],
['Roshniyan dekho, jaise taare zameen par hain.','روشنیاں دیکھو، جیسے تارے زمین پر ہیں۔'],
['Bike! Bachpan se shauq tha. Helmet theek hai na?','بائیک! بچپن سے شوق تھا۔ ہیلمٹ ٹھیک ہے نا؟'],
['Main pakar kar baith{a|i} hoon. Chalo!','میں پکڑ کر بیٹھ{ا|ی} ہوں۔ چلو!'],
['Agla pahiya hawa mein hai!','اگلا پہیہ ہوا میں ہے!'],
['Oye, itni zor se brake!','اوئے، اتنی زور سے بریک!'],
['Yeh gaana mujhe pasand hai, awaaz barhao.','یہ گانا مجھے پسند ہے، آواز بڑھاؤ۔'],
['Ruko, jagah peeche reh gayi! Wapas mur jao.','رکو، جگہ پیچھے رہ گئی! واپس مڑ جاؤ۔'],
['Bas yahin, saamne rok dena.','بس یہیں، سامنے روک دینا۔'],
['Yahan! Main yahan hoon!','یہاں! میں یہاں ہوں!'],
['Achha, aap gaari par dhyan do.','اچھا، آپ گاڑی پر دھیان دو۔'],
['Koi baat nahi, baad mein baat karte hain.','کوئی بات نہیں، بعد میں بات کرتے ہیں۔'],
['Yeh {p} hai na? Naam suna tha.','یہ {p} ہے نا؟ نام سنا تھا۔'],
['{p}! Kabhi yahan rukna chahiye.','{p}! کبھی یہاں رکنا چاہیے۔'],
['Dekho, {p} aa gaya.','دیکھو، {p} آ گیا۔'],
['Aray! Laal batti thi!','ارے! لال بتی تھی!'],
['Signal tod diya aap ne! Challan ho jayega.','سگنل توڑ دیا آپ نے! چالان ہو جائے گا۔'],
['Batti hari ho gayi, chalo!','بتی ہری ہو گئی، چلو!'],
['Laal batti par ruke. Achhi baat hai.','لال بتی پر رکے۔ اچھی بات ہے۔'],
['Signal lamba hai yeh.','سگنل لمبا ہے یہ۔'],
['Attabad jheel 2010 mein pahaar girne se bani thi.','عطا آباد جھیل دو ہزار دس میں پہاڑ گرنے سے بنی تھی۔'],
['Rakaposhi 7,788 meter ooncha hai.','راکاپوشی سات ہزار سات سو اٹھاسی میٹر اونچا ہے۔'],
['Karakoram Highway China tak jaati hai.','قراقرم ہائی وے چائنا تک جاتی ہے۔'],
['Mount Fuji 3,776 meter ooncha hai.','ماؤنٹ فوجی تین ہزار سات سو چھہتر میٹر اونچا ہے۔'],
['Bullet train 1964 mein shuru hui thi.','بلٹ ٹرین انیس سو چونسٹھ میں شروع ہوئی تھی۔'],
['Brooklyn Bridge 1883 mein khula tha.','بروکلن برج اٹھارہ سو تراسی میں کھلا تھا۔'],
['Statue of Liberty France ka tohfa tha.','سٹیچو آف لبرٹی فرانس کا تحفہ تھا۔'],
['Eiffel Tower 1889 mein bana tha.','ایفل ٹاور اٹھارہ سو نواسی میں بنا تھا۔'],
['Eiffel Tower garmi mein thora lamba ho jata hai.','ایفل ٹاور گرمی میں تھوڑا لمبا ہو جاتا ہے۔'],
['Burj Khalifa 828 meter ooncha hai.','برج خلیفہ آٹھ سو اٹھائیس میٹر اونچا ہے۔'],
['Burj Khalifa 2010 mein khula tha.','برج خلیفہ دو ہزار دس میں کھلا تھا۔'],
['Istanbul do continents par hai: Europe aur Asia.','استنبول دو براعظموں پر ہے: یورپ اور ایشیا۔'],
['Bosphorus ka pehla pul 1973 mein khula.','باسفورس کا پہلا پل انیس سو تہتر میں کھلا۔'],
['Gotthard tunnel 57 kilometer lambi hai.','گوٹہارڈ ٹنل ستاون کلومیٹر لمبی ہے۔'],
['Switzerland ki chaar qaumi zabanein hain.','سوئٹزرلینڈ کی چار قومی زبانیں ہیں۔'],
['Yeh bara cactus dedh sau saal se zyada jee sakta hai.','یہ بڑا کیکٹس ڈیڑھ سو سال سے زیادہ جی سکتا ہے۔'],
['Grand Canyon bhi Arizona mein hai.','گرینڈ کینین بھی ایریزونا میں ہے۔'],
['Yeh sarak kabhi mur-ti hi nahi!','یہ سڑک کبھی مڑتی ہی نہیں!'],
['Thora aur tez chalao ge?','تھوڑا اور تیز چلاؤ گے؟'],
['Yeh hui na baat!','یہ ہوئی نا بات!'],
['Theek hai... jaise aap ki marzi.','ٹھیک ہے، جیسے آپ کی مرضی۔'],
['Thora aahista ho sakta hai?','تھوڑا آہستہ ہو سکتا ہے؟'],
['Shukriya, ab saans aayi.','شکریہ، اب سانس آئی۔'],
['Mujhe to dar lag raha hai!','مجھے تو ڈر لگ رہا ہے!'],
['Radio laga dein? Khamoshi hai.','ریڈیو لگا دیں؟ خاموشی ہے۔'],
['Wah, yeh achhi dhun hai!','واہ، یہ اچھی دھن ہے!'],
['Haha, woh bhi gaana hi hai.','ہاہا، وہ بھی گانا ہی ہے۔'],
['Ek baat bataun is jagah ki?','ایک بات بتاؤں اس جگہ کی؟'],
['Achha, phir kabhi.','اچھا، پھر کبھی۔'],
['Ek latifa sunaun?','ایک لطیفہ سناؤں؟'],
['Gaari ko thand kyun lagi? Kyunke sheeshe khule the!','گاڑی کو ٹھنڈ کیوں لگی؟ کیونکہ شیشے کھلے تھے!'],
['Aap to bohat serious ho.','آپ تو بہت سیریس ہو۔'],
['Aap race bhi karte ho?','آپ ریس بھی کرتے ہو؟'],
['Yeh jawab pasand aaya.','یہ جواب پسند آیا۔'],
['Aap ko kaunsa mulk sab se achha laga?','آپ کو کون سا ملک سب سے اچھا لگا؟'],
['Dil jeet liya aap ne!','دل جیت لیا آپ نے!'],
['Phir to bohat safar baqi hai.','پھر تو بہت سفر باقی ہے۔'],
['Utar kar chai piyenge?','اتر کر چائے پئیں گے؟'],
['Meri taraf se, pakka.','میری طرف سے، پکا۔'],
['Mehnati ho, achhi baat hai.','محنتی ہو، اچھی بات ہے۔'],
['Yeh gaari aap ki apni hai?','یہ گاڑی آپ کی اپنی ہے؟'],
['Phir tip achhi deni paregi.','پھر ٹپ اچھی دینی پڑے گی۔'],
['Bike chalate dar nahi lagta?','بائیک چلاتے ڈر نہیں لگتا؟'],
['Phir main bhi nahi darta.|Phir main bhi nahi darti.','پھر میں بھی نہیں ڈرت{ا|ی}۔'],
['Samajhdar ho. Yeh pasand aaya.','سمجھدار ہو۔ یہ پسند آیا۔'],
['Itni raat ko bhi kaam?','اتنی رات کو بھی کام؟'],
['Baat to sahi hai.','بات تو صحیح ہے۔'],
['Mujhe bhi nahi. Achha hua mil gaye.','مجھے بھی نہیں۔ اچھا ہوا مل گئے۔'],
['Is mausam mein chalana mushkil hai?','اس موسم میں چلانا مشکل ہے؟'],
['Maan gaye ustad.','مان گئے استاد۔'],
['Bilkul sahi kar rahe ho.','بالکل صحیح کر رہے ہو۔'],
['Ek tasveer le lun safar ki?','ایک تصویر لے لوں سفر کی؟'],
['Click! Bohat achhi aayi hai.','کلک! بہت اچھی آئی ہے۔'],
['Achha, theek hai.','اچھا، ٹھیک ہے۔'],
['Wada poora kiya! Zabardast!','وعدہ پورا کیا! زبردست!'],
['Ab aaya na sukoon. Shukriya.','اب آیا نا سکون۔ شکریہ۔'],
['Aap ne to haan kaha tha...','آپ نے تو ہاں کہا تھا۔'],
['Haha, abhi tak to ek bhi nahi jeeti!','ہاہا، ابھی تک تو ایک بھی نہیں جیتی!'],
['Baans ek din mein ek meter tak barh sakta hai.','بانس ایک دن میں ایک میٹر تک بڑھ سکتا ہے۔'],
['Haathi pairon se bhi awaaz mehsoos karte hain.','ہاتھی پیروں سے بھی آواز محسوس کرتے ہیں۔'],
['Totay apas mein ek dusre ko naam se bulate hain.','طوطے آپس میں ایک دوسرے کو نام سے بلاتے ہیں۔']];
const VMAP=new Map(VLINE.map(([k,u],i)=>[k,{i,u}])),VOXS={on:{name:'On'},band:{name:'Band'}};
const VOX={list:[],bad:0,cur:0,busy:false,clips:new Map(),noClip:0,src:null,seen:0};
const tts=window.speechSynthesis||null;
function voxList(){try{VOX.list=tts?.getVoices()||[]}catch{VOX.list=[]}}
if(tts){voxList();try{tts.addEventListener('voiceschanged',voxList)}catch{}}
// English is spoken a little differently from country to country
const ACCENT={pk:['en-IN','en-GB'],ae:['en-IN','en-GB'],us:['en-US'],az:['en-US'],jp:['en-AU','en-GB'],ju:['en-IN','en-GB']};
const SHE=/female|woman|samantha|karen|moira|tessa|fiona|veena|heera|zira|susan|hazel|catherine|aria|jenny|neerja|uzma|swara|lekha|google us english|kate|serena/i,HE=/(^|[^e])male|\bman\b|daniel|rishi|david|mark|george|ravi|alex|fred|aaron|arthur|gordon|guy|ryan|prabhat|asad|james|thomas|oliver/i;
const voxCode=v=>String(v.lang||'').replace('_','-');
function voxPick(c){const ur=LANG!=='en',want=ur?['ur-PK','ur-IN','ur']:[...(ACCENT[MAP.id]||['en-GB']),'en-US','en'];let best=null,bs=-1;
  for(const v of VOX.list){const l=voxCode(v),i=want.findIndex(w=>l.toLowerCase().startsWith(w.toLowerCase()));if(i<0)continue;const f=SHE.test(v.name),m=!f&&HE.test(v.name),s=20-i*3+(c.f?f:m?1:0)*8-(c.f?m:f?1:0)*3+(/enhanced|premium|natural|neural/i.test(v.name)?4:0)+(v.localService?1:0);if(s>bs){bs=s;best=v}}
  if(!best)return null;return{v:best,sex:SHE.test(best.name)?1:HE.test(best.name)?-1:0}}
const voxSeed=n=>{let h=7;for(const ch of n)h=(h*31+ch.charCodeAt(0))%997;return h/997};
// engine, wind and radio step back while somebody talks
function voxDuck(on){VOX.busy=on;try{if(ac&&snd)snd.master.gain.setTargetAtTime(on?.34:.8,ac.currentTime,on?.06:.25);if(typeof SONG!=='undefined'&&SONG.el)SONG.el.volume=on?.30:.85}catch{}}
function hush(){VOX.cur++;clearTimeout(VOX.tm);clearTimeout(VOX.t2);try{if(tts&&(tts.speaking||tts.pending))tts.cancel()}catch{}try{VOX.src?.stop()}catch{}VOX.src=null;if(VOX.busy)voxDuck(false)}
// n = who, raw = the line as it stands in the script, own = Urdu for lines that are put together on the spot
function speak(n,raw,shown,en_,own){if(!opt.sound||opt.vox==='band')return false;const c=folk()[max(0,who(n))]||{},ur=LANG!=='en',L=VMAP.get(raw),text=ur?own||(L?tk(c,L.u):''):en_;hush();const id=VOX.cur,done=()=>{if(VOX.cur===id&&VOX.busy)voxDuck(false)},plan=()=>{if(VOX.cur===id)voxClip(c,n,L,shown,ur,id)};
  const p=tts&&VOX.bad<2&&text?voxPick(c):null;if(!p){plan();return true}
  const u=new SpeechSynthesisUtterance(text.replace(/\.{2,}/g,'.').replace(/\bHaaan!|Yesss!/i,'Yes!')),h=voxSeed(n);u.voice=p.v;u.lang=voxCode(p.v);u.volume=1;
  // a voice of the other kind is moved up or down until it fits the person
  u.pitch=clamp((c.f?(p.sex<0?1.5:1.08):(p.sex<0?.95:.80))+(h-.5)*.18-(c.old?.08:0),.6,1.8);u.rate=clamp(({jaldi:1.12,tez:1.10,khush:1.04,dara:1.0,sair:.99,kahani:.92}[c.pr]||1)*(c.old?.93:1),.8,1.25);
  let on=false;u.onstart=()=>{on=true;VOX.bad=0;if(VOX.cur===id)voxDuck(true)};u.onend=done;u.onerror=e=>{if(VOX.cur!==id||e.error==='interrupted'||e.error==='canceled')return;if(!on){VOX.bad=e.error==='not-allowed'?VOX.bad:VOX.bad+1;plan()}else done()};VOX.u=u;
  VOX.tm=setTimeout(()=>{if(VOX.cur!==id)return;try{tts.resume();tts.speak(u)}catch{VOX.bad=2;plan();return}VOX.t2=setTimeout(()=>{if(VOX.cur!==id)return;if(!on){VOX.bad++;try{tts.cancel()}catch{}plan()}else VOX.t2=setTimeout(done,text.length*110+4000)},2600)},50);return true}
// the recording of a line, fetched the first time it is needed
async function voxClip(c,n,L,shown,ur,id){if(!ac)return;const live=()=>VOX.cur===id;if(!ur&&L&&!VOX.noClip){const k='voice/'+L.i+(c.f?'f':'m')+'.mp3';let b=VOX.clips.get(k);if(!b)try{const r=await fetch(k);if(!r.ok)throw 0;b=await ac.decodeAudioData(await r.arrayBuffer());VOX.clips.set(k,b)}catch{VOX.noClip=1}
    if(b&&live()){const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=b;s.playbackRate.value=clamp((c.old?.93:1)+(voxSeed(n)-.5)*.16,.84,1.12);f.type='highshelf';f.frequency.value=3200;f.gain.value=3;g.gain.value=1;s.connect(f).connect(g).connect(ac.destination);VOX.src=s;s.onended=()=>{if(live())voxDuck(false)};voxDuck(true);s.start();return}if(!live())return}
  murmur(c,n,shown)}
// speech without words: a buzz shaped like the vowels of the line, a hiss for the sharp sounds, up at the end of a question
const VOWEL={a:[730,1150],e:[500,1850],i:[290,2300],o:[540,880],u:[320,900]};
function murmur(c,n,text){const id=VOX.cur,h=voxSeed(n),f0=(c.f?212:c.old?104:122)*(1+(h-.5)*.16),k=c.f?1.15:1,out=ac.createGain();out.gain.value=.55;out.connect(ac.destination);VOX.src={stop(){out.gain.setTargetAtTime(0,ac.currentTime,.02);setTimeout(()=>out.disconnect(),200)}};let t=ac.currentTime+.03;const t0=t,s=text.toLowerCase().replace(/[^a-z.,!?' ]/g,''),ask=/\?/.test(text),N=max(1,(s.match(/[aeiou]+/g)||[]).length);let q=0;
  const o=ac.createOscillator();o.type='sawtooth';const F=[0,1].map(i=>{const b=ac.createBiquadFilter(),g=ac.createGain();b.type='bandpass';b.Q.value=i?9:6;g.gain.value=i?.7:1.3;o.connect(b).connect(g);return{b,g}}),e=ac.createGain();e.gain.setValueAtTime(0,t);for(const x of F)x.g.connect(e);e.connect(out);o.start(t);
  for(const m of s.matchAll(/[aeiou]+|[^aeiou .,!?]+|[.,!?]+| /g)){if(t-t0>5)break;const w=m[0];if(/[aeiou]/.test(w)){const d=min(.21,.085+.035*w.length)*(c.old?1.12:1),v=VOWEL[w.at(-1)]||VOWEL.a,p=q++/N,f=f0*(1.08-.16*p+(ask&&p>.72?.42*(p-.72)/.28:0)+.05*sin(q*2.4));o.frequency.setTargetAtTime(f,t,.03);F.forEach((x,i)=>x.b.frequency.setTargetAtTime(v[i]*k,t,.018));e.gain.setTargetAtTime(.5,t,.014);e.gain.setTargetAtTime(.16,t+d*.7,.02);t+=d}
    else if(w===' ')t+=.018;else if(/[.,!?]/.test(w)){e.gain.setTargetAtTime(0,t,.02);t+=.17}else if(/[sfhkctxzp]/.test(w)){e.gain.setTargetAtTime(.02,t,.008);const b=ac.createBufferSource(),z=ac.createBiquadFilter(),g=ac.createGain();b.buffer=snd.nb;z.type='highpass';z.frequency.value=/[sxz]/.test(w)?4200:2200;g.gain.setValueAtTime(.10,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);b.connect(z).connect(g).connect(out);b.start(t,rnd());b.stop(t+.07);t+=.045}else t+=.022}
  e.gain.setTargetAtTime(0,t,.03);o.stop(t+.2);voxDuck(true);setTimeout(()=>{if(VOX.cur===id)voxDuck(false)},(t-ac.currentTime)*1000+120)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});addEventListener('pagehide',()=>{try{tts?.cancel()}catch{}});
