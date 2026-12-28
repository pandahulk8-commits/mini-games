'use strict';
// What passengers say. Everyone has a temper: it decides what they like, what they say, and how the ride changes their mood.
// Two languages everywhere: [Roman Urdu, English]. {a|b} in the Urdu lines: a is said by a man, b by a woman.
const TEMP={
khush:{ // cheerful
 hi:[['Assalam o alaikum! Shukriya rukne ka, chalo maza karte hain.','Hello! Thanks for stopping, let us have some fun.'],['Yay, aa gaye! Main kab se haath hila rah{a|i} th{a|i}.','You came! I have been waving for ages.']],
 fast:[['Wooo! Hawa dekho kaisi lag rahi hai!','Wooo! Feel that wind!'],['Haha, dil khush ho gaya!','Haha, this makes my day!']],slow:[['Chalo chalo, thora aage barho na!','Come on, a little faster please!']],
 turn:[['Oye, kya mor kaata hai!','Hey, what a corner!']],hit:[['Aray! Koi baat nahi, sab theek hai na?','Oops! Never mind, are we all right?'],['Bas karo yaar, ab dar lag raha hai.','Easy now, you are scaring me.']],
 bye:[['Bohat maza aaya! Phir milenge!','That was so much fun! See you again!']],bad:[['Hmm, agli dafa zara dhyan se, theek hai?','Hmm, a bit more care next time, okay?']]},
jaldi:{ // in a hurry
 hi:[['Jaldi chalein, meri meeting das minute mein hai!','Quick, my meeting starts in ten minutes!'],['Shukar hai aap aa gaye. Der ho rahi hai, chalein!','Thank goodness you are here. I am late, let us go!']],
 fast:[['Haan, bilkul aise hi! Time par pohanch jayenge.','Yes, just like that! We will make it in time.'],['Ab lagta hai kaam ban jayega.','Now I think I will make it.']],slow:[['Bhai, itna aahista? Der ho jayegi!','This slow? I am going to be late!'],['Main paidal chal{a jaun|i jaun} kya?','Should I just walk instead?']],
 turn:[['Yeh hui na baat, time bachao!','That is it, save me some time!']],hit:[['Uff, ab isme bhi time lagega!','Oh no, now we lose time as well!'],['Takkar se time nahi bachta!','Crashing does not save any time!']],
 bye:[['Waqt par pohancha diya! Yeh lo, tip bhi rakho.','Right on time! Here, keep the change.']],bad:[['Meeting to gayi haath se...','Well, there goes my meeting...']]},
dara:{ // nervous
 hi:[['Beta, aahista chalana. Mujhe raftaar se dar lagta hai.','Please drive gently. Speed scares me.'],['Seat pakar li hai. Ab aaram aaram se chalo.','I am holding on tight. Nice and easy, please.']],
 fast:[['Aahista! Aahista! Mera dil baith raha hai!','Slow down! Slow down! My heart is racing!'],['Itni kya jaldi hai? Manzil kahin nahi ja rahi.','What is the rush? The place is not going anywhere.']],slow:[['Bilkul theek raftaar hai. Shabash.','This is the perfect speed. Well done.']],
 turn:[['Haye! Itna mat jhukao!','Oh my! Do not lean so far!'],['Mor par zara dheere, please.','Slower in the corners, please.']],hit:[['Main ne kaha tha na aahista!','I told you to go slowly!'],['Bas, mujhe yahin utaar do!','That is enough, let me out here!']],
 bye:[['Kitne aaram se laaye ho. Khush raho!','You drove so gently. Bless you!']],bad:[['Taangein kaanp rahi hain meri...','My legs are still shaking...']]},
tez:{ // loves speed
 hi:[['Suna hai aap sab se tez chalate ho. Dikhao!','I heard you are the fastest around. Show me!'],['Chalo bhai, aaj record torte hain!','Come on, let us break a record today!']],
 fast:[['Haaan! Aur khencho!','Yesss! More, more!'],['Yeh hai asli raftaar!','Now this is real speed!'],['Meter dekho, uff!','Look at that meter, wow!']],slow:[['So gaye kya? Race do!','Did you fall asleep? Hit the gas!'],['Saamne wali cycle bhi aage nikal jayegi.','Even a bicycle could pass us now.']],
 turn:[['Kya jhukaya hai! Dobara karo!','What a lean! Do that again!']],hit:[['Haha, takkar! Chalo, uthao, chalo!','Haha, bang! Keep going, keep going!'],['Theek hai theek hai, ab bas jeetna hai.','All right, all right, enough bumps now.']],
 bye:[['Bhai, maza aa gaya! Full marks!','That was awesome! Full marks!']],bad:[['Thora aur tez hota to maza aata.','A bit faster would have been fun.']]},
sair:{ // tourist
 hi:[['Hi! Main ghoomne aay{a|i} hoon. Raste mein sab dikhana!','Hi! I am here to see the place. Show me everything!'],['Camera tayyar hai. Chalein?','My camera is ready. Shall we?']],
 fast:[['Ruko ruko, tasveer dhundli aa rahi hai!','Wait, my photos are coming out blurry!'],['Itna tez? Manzar to dekhne do!','So fast? Let me see the view!']],slow:[['Haan, aise hi. Kitna pyara manzar hai.','Yes, like this. What a lovely view.']],
 turn:[['Wah, mor ke baad naya manzar!','Oh nice, a new view after every bend!']],hit:[['Mera camera! Shukar hai bach gaya.','My camera! Phew, it is fine.'],['Yeh tour mein shamil tha kya?','Was that part of the tour?']],
 bye:[['Itni achhi tasveerein aayi hain! Shukriya!','I got such good photos! Thank you!']],bad:[['Sab tasveerein hil gayi hain...','All my photos are shaky...']]},
kahani:{ // storyteller
 hi:[['Aao beta, chalte hain. Raste mein ek baat sunata hoon.','Let us go, young one. I will tell you a thing or two on the way.'],['Meri jawani mein yeh sarak kachi hoti thi.','When I was young this was a dirt road.']],
 fast:[['Hamare zamane mein bhi aise hi chalate the, haha!','We used to ride just like this, haha!'],['Aaram se beta, meri topi urr jayegi.','Easy now, my hat will fly off.']],slow:[['Isi raftaar mein baat karne ka maza hai.','This is a good speed for a chat.']],
 turn:[['Haath saaf hai tumhara, maan gaye.','You have a steady hand, I will give you that.']],hit:[['Koi nahi, main ne bhi bohat takrein maari hain.','Never mind, I had plenty of bumps myself.'],['Ustad bhi kabhi seekhne wala tha. Dhyan rakho.','Every master was a learner once. Take care.']],
 bye:[['Jeete raho! Achha driver mushkil se milta hai.','Bless you! A good driver is hard to find.']],bad:[['Seekh jaoge, waqt lagta hai.','You will learn, it takes time.']]}};
// how each temper takes things: fast, slow, turn, hit
const TASTE={khush:[4,-3,3,-11],jaldi:[7,-8,3,-13],dara:[-9,5,-7,-20],tez:[8,-7,7,-7],sair:[-3,4,2,-12],kahani:[1,3,3,-10]};
const ANY={
 rain:[['Baarish! Zara dhyan se, sarak phisalti hai.','Rain! Careful, the road is slippery.'],['Is mausam mein to pakore banne chahiye.','This is weather for hot snacks.']],snow:[['Barf! Kitna khoobsurat lag raha hai.','Snow! It looks beautiful.'],['Haath jam gaye mere. Heater hai?','My hands are frozen. Is there a heater?']],
 rainB:[['Bike par baarish? Bheeg gaye hum to!','Rain on a bike? We are soaked!']],night:[['Raat ko yeh sarak aur bhi achhi lagti hai.','This road looks even better at night.'],['Roshniyan dekho, jaise taare zameen par hain.','Look at the lights, like stars on the ground.']],
 bike:[['Bike! Bachpan se shauq tha. Helmet theek hai na?','A bike! I always wanted this. Is my helmet on right?'],['Main pakar kar baith{a|i} hoon. Chalo!','I am holding on. Go!']],air:[['Agla pahiya hawa mein hai!','The front wheel is in the air!']],brake:[['Oye, itni zor se brake!','Whoa, that was hard on the brakes!']],
 radio:[['Yeh gaana mujhe pasand hai, awaaz barhao.','I like this song, turn it up.']],past:[['Ruko, jagah peeche reh gayi! Wapas mur jao.','Wait, we drove past it! Turn round.']],near:[['Bas yahin, saamne rok dena.','Just here, stop up ahead please.']],
 call:[['Yahan! Main yahan hoon!','Over here! I am here!']],shy:[['Achha, aap gaari par dhyan do.','Okay, you keep your eyes on the road.'],['Koi baat nahi, baad mein baat karte hain.','No problem, we can talk later.']],
 view:[['Yeh {p} hai na? Naam suna tha.','Is this {p}? I have heard of it.'],['{p}! Kabhi yahan rukna chahiye.','{p}! We should stop here some day.'],['Dekho, {p} aa gaya.','Look, here comes {p}.']]};
const FACT={pk:[['Attabad jheel 2010 mein pahaar girne se bani thi.','Attabad Lake was made by a landslide in 2010.'],['Rakaposhi 7,788 meter ooncha hai.','Rakaposhi is 7,788 metres high.'],['Karakoram Highway China tak jaati hai.','The Karakoram Highway goes all the way to China.']],
 jp:[['Mount Fuji 3,776 meter ooncha hai.','Mount Fuji is 3,776 metres high.'],['Bullet train 1964 mein shuru hui thi.','The bullet train started in 1964.']],us:[['Brooklyn Bridge 1883 mein khula tha.','The Brooklyn Bridge opened in 1883.'],['Statue of Liberty France ka tohfa tha.','The Statue of Liberty was a gift from France.']],
 fr:[['Eiffel Tower 1889 mein bana tha.','The Eiffel Tower was finished in 1889.'],['Eiffel Tower garmi mein thora lamba ho jata hai.','The Eiffel Tower grows a little in the summer heat.']],ae:[['Burj Khalifa 828 meter ooncha hai.','The Burj Khalifa is 828 metres tall.'],['Burj Khalifa 2010 mein khula tha.','The Burj Khalifa opened in 2010.']],
 tr:[['Istanbul do continents par hai: Europe aur Asia.','Istanbul stands on two continents, Europe and Asia.'],['Bosphorus ka pehla pul 1973 mein khula.','The first Bosphorus bridge opened in 1973.']],ch:[['Gotthard tunnel 57 kilometer lambi hai.','The Gotthard rail tunnel is 57 kilometres long.'],['Switzerland ki chaar qaumi zabanein hain.','Switzerland has four national languages.']],
 ju:[['Baans ek din mein ek meter tak barh sakta hai.','Some bamboo can grow almost a metre in a single day.'],['Haathi pairon se bhi awaaz mehsoos karte hain.','Elephants can feel sounds through their feet.'],['Totay apas mein ek dusre ko naam se bulate hain.','Some parrots call each other by name.']],
 az:[['Yeh bara cactus dedh sau saal se zyada jee sakta hai.','A saguaro cactus can live for more than 150 years.'],['Grand Canyon bhi Arizona mein hai.','The Grand Canyon is in Arizona too.'],['Yeh sarak kabhi mur-ti hi nahi!','This road never, ever turns!']]};
// questions with two answers: [what you say], change of mood, [what they say back], and sometimes something happens
const ASKS=[
 {k:'tez',w:t=>['jaldi','tez'].includes(t.pr),q:['Thora aur tez chalao ge?','Can you go a bit faster?'],a:[[['Haan, pakar lo!','Sure, hold on!'],3,['Yeh hui na baat!','That is the spirit!'],t=>t.wish={k:'fast',t:22,n:0}],[['Nahi, safety pehle','No, safety first'],-4,['Theek hai... jaise aap ki marzi.','Fine... as you like.']]]},
 {k:'dheere',w:t=>['dara','sair'].includes(t.pr),q:['Thora aahista ho sakta hai?','Could we slow down a little?'],a:[[['Bilkul, aaram se','Of course'],5,['Shukriya, ab saans aayi.','Thank you, now I can breathe.'],t=>t.wish={k:'slow',t:22,n:0}],[['Darne ki zaroorat nahi','Nothing to fear'],-7,['Mujhe to dar lag raha hai!','Well, I am afraid!']]]},
 {k:'radio',w:()=>RAD.i<0,q:['Radio laga dein? Khamoshi hai.','Shall we have some music? It is quiet.'],a:[[['Haan, lo','Sure, here'],7,['Wah, yeh achhi dhun hai!','Oh, nice tune!'],()=>{audioOn();radio(floor(Math.random()*TUNES.length))}],[['Engine ki awaaz suno','Listen to the engine'],1,['Haha, woh bhi gaana hi hai.','Haha, that is music too.']]]},
 {k:'fact',w:()=>1,q:['Ek baat bataun is jagah ki?','Shall I tell you something about this place?'],a:[[['Haan, batao','Yes, tell me'],6,null],[['Baad mein','Maybe later'],-2,['Achha, phir kabhi.','All right, another time.']]]},
 {k:'latifa',w:()=>1,q:['Ek latifa sunaun?','Want to hear a joke?'],a:[[['Sunao!','Go on!'],5,['Gaari ko thand kyun lagi? Kyunke sheeshe khule the!','What has four wheels and flies? A garbage truck!']],[['Rehne do','Please, no'],-3,['Aap to bohat serious ho.','You are a serious one.']]]},
 {k:'race',w:()=>1,q:['Aap race bhi karte ho?','Do you race as well?'],a:[[['Haan, aur jeetta hoon','Yes, and I win'],5,()=>opt.wins?[`Wah, ${opt.wins} races jeeti hain! Kamaal.`,`Wow, ${opt.wins} ${opt.wins>1?'wins':'win'} already! Amazing.`,`واہ، ${opt.wins} ریسیں جیتی ہیں! کمال۔`]:['Haha, abhi tak to ek bhi nahi jeeti!','Haha, but you have not won one yet!']],[['Bas shauq hai','Just for fun'],4,['Yeh jawab pasand aaya.','I like that answer.']]]},
 {k:'kaun',w:()=>1,q:['Aap ko kaunsa mulk sab se achha laga?','Which country do you like most?'],a:[[['Yahi wala','This one'],7,['Dil jeet liya aap ne!','You just won my heart!']],[['Abhi sab dekhne hain','Still exploring'],3,['Phir to bohat safar baqi hai.','Then there is a lot of road ahead.']]]},
 {k:'chai',w:()=>1,q:['Utar kar chai piyenge?','Tea, once we get there?'],a:[[['Zaroor!','Of course!'],6,['Meri taraf se, pakka.','My treat, promise.']],[['Agli sawari hai','I have another ride'],0,['Mehnati ho, achhi baat hai.','Hard worker, good for you.']]]},
 {k:'gaari',w:t=>!me.car.bike,q:['Yeh gaari aap ki apni hai?','Is this your own car?'],a:[[['Haan, meri jaan hai','Yes, I love it'],5,()=>[`${me.car.name}, naam bhi achha hai.`,`${me.car.name}, a good name too.`,`${me.car.name}، نام بھی اچھا ہے۔`]],[['Barri wali le raha hoon','Saving for a faster one'],4,['Phir tip achhi deni paregi.','Then I had better tip you well.']]]},
 {k:'bike',w:t=>me.car.bike,q:['Bike chalate dar nahi lagta?','Are you never scared on a bike?'],a:[[['Mazboot haath hain','I have steady hands'],4,['Phir main bhi nahi darta.|Phir main bhi nahi darti.','Then I am not scared either.']],[['Thora sa, isliye helmet','A little, hence the helmet'],6,['Samajhdar ho. Yeh pasand aaya.','Sensible. I like that.']]]},
 {k:'raat',w:()=>TM.lamp>0,q:['Itni raat ko bhi kaam?','Still working this late?'],a:[[['Raat ki sarak khaali hoti hai','The roads are empty'],4,['Baat to sahi hai.','That is true.']],[['Neend nahi aati','I cannot sleep'],2,['Mujhe bhi nahi. Achha hua mil gaye.','Me neither. Good that we met.']]]},
 {k:'mausam',w:()=>/barish|barf|toofan/.test(wxNow),q:['Is mausam mein chalana mushkil hai?','Is it hard to drive in this weather?'],a:[[['Aadat ho gayi hai','I am used to it'],4,['Maan gaye ustad.','Respect.']],[['Haan, isliye aahista','Yes, so I go slowly'],6,['Bilkul sahi kar rahe ho.','That is the right way.']]]},
 {k:'photo',w:t=>['sair','khush'].includes(t.pr),q:['Ek tasveer le lun safar ki?','May I take a photo of the ride?'],a:[[['Haan, muskurao!','Sure, smile!'],7,['Click! Bohat achhi aayi hai.','Click! That came out great.'],()=>{snap()}],[['Abhi nahi','Not now'],-2,['Achha, theek hai.','Okay then.']]]}
];
const tk=(c,s)=>{if(c?.f&&s.includes('|')&&!s.includes('{'))return s.split('|')[1];return s.split(s.includes('{')?'\u0000':'|')[0].replace(/\{([^|}]*)\|([^}]*)\}/g,(_,a,b)=>c?.f?b:a)};
const who_=t=>folk()[max(0,who(t.name))],any=a=>a[floor(Math.random()*a.length)];
let bubT=0,bubQ=null;
// the bubble: a face, a name, what they say, and two answers when it is a question
function bubble(n,t,q){const c=folk()[max(0,who(n))],m=trip?.mood??60;$('bubn').textContent=c.n;$('bubx').textContent=en(tk(c,t[0]),t[1]);portrait($('bubf'),c,m>70?1:m<38?-1:0);$('bubm').style.width=clamp(m,4,100)+'%';$('bubm').style.background=m>70?'#3da65a':m<38?'#d8323a':'#e0a020';bubQ=q||null;$('buba').hidden=!q;if(q)q.a.forEach((a,i)=>$('bub'+i).textContent=en(a[0][0],a[0][1]));$('bub').hidden=false;bubT=q?10:3.2+t[LANG==='en'?1:0].length*.045;if(!speak(n,t[0],en(tk(c,t[0]),t[1]),t[1],t[2]))for(let i=0;i<3+(t[1].length>40);i++)beep((c.f?430:c.old?210:265)*(1+.16*sin(i*2.3+c.n.length)),.05,'triangle',.055,i*.085)}
function moodBy(d){if(trip)trip.mood=clamp((trip.mood??60)+d,0,100)}
function answer(i){const q=bubQ,t=trip;if(!q||!t)return;bubQ=null;const a=q.a[i];moodBy(a[1]);beep(720,.05,'square',.05);a[3]?.(t);let r=typeof a[2]==='function'?a[2]():a[2];if(!r)r=any(FACT[MAP.id]);t.gap=7+Math.random()*3;bubble(t.name,r)}
const talkNew=o=>{const c=folk()[max(0,who(o.name))];return{mood:62,pr:c.pr||'khush',gap:1.2,ask:9,used:[],seen:[],fast:0,slow:0,at:whereAt(me.s||0)}};
function talkStep(dt){const t=trip;if(!t)return;if(t.mood===undefined)Object.assign(t,talkNew(t));const L=TEMP[t.pr],say_=(k,l)=>{t.seen.push(k);t.gap=6.5+Math.random()*2.5;bubble(t.name,l||any(ANY[k]||L[k]))},once=k=>!t.seen.includes(k),sp=me.v,B=me.car.bike,ts=TASTE[t.pr];t.gap-=dt;if(t.state==='ride')t.ask-=dt;
  if(t.state==='go'){if(once('call')&&abs(gapTo(t.from,me.s))<70&&sp<26)say_('call');return}
  if(t.state!=='ride')return;
  // a bump comes before everything else
  if(t.hits!==t.was){t.was=t.hits;if(t.hits){moodBy(ts[3]);bubQ=null;t.gap=5;bubble(t.name,t.hits>2?any(L.hit):L.hit[min(L.hit.length-1,t.hits-1)]);return}}
  if(once('hi')&&t.gap<0){say_('hi',B&&Math.random()<.4?any(ANY.bike):undefined);return}if(bubQ)return;
  t.fast=sp>36?t.fast+dt:max(0,t.fast-dt*2);t.slow=sp<9&&t.t>9?t.slow+dt:0;const left=signed(t.to);
  // something was promised
  if(t.wish){const w=t.wish;w.t-=dt;if(w.k==='fast'?sp>38:sp>4&&sp<24)w.n+=dt;if(w.n>5){t.wish=null;moodBy(14);say_('ok',w.k==='fast'?['Wada poora kiya! Zabardast!','You kept your word! Brilliant!']:['Ab aaya na sukoon. Shukriya.','Now that is peaceful. Thank you.']);chime(false);return}if(w.t<0){t.wish=null;moodBy(-9);say_('ok',['Aap ne to haan kaha tha...','But you said yes...']);return}}
  if(t.gap>0)return;
  if(left<-30&&once('past')){say_('past');return}if(left>0&&left<170&&once('near')&&me.v>3){say_('near');return}
  if(t.ask<0&&sp>3){const c=ASKS.filter(q=>!t.used.includes(q.k)&&q.w(t));if(c.length){const q=any(c);t.used.push(q.k);t.ask=17+Math.random()*7;t.gap=12;bubble(t.name,q.q,q);return}t.ask=99}
  const lean=B?abs(me.ln||0)>.60:abs((me.w||0)*sp)>9.5;
  if(B&&(me.wh||0)>.07&&sp>5){moodBy(ts[2]);say_('air');return}
  if((me.a||0)<-8.5&&sp>14&&Math.random()<dt*3){moodBy(-2);say_('brake');return}
  if(lean&&Math.random()<dt*1.6){moodBy(ts[2]);say_('turn');return}
  if(t.fast>2.4){t.fast=0;moodBy(ts[0]);say_('fast');return}if(t.slow>6){t.slow=0;moodBy(ts[1]);say_('slow');return}
  if(once('rain')&&/barish|toofan/.test(wxNow)&&!inTunnel()){say_('rain',any(B?ANY.rainB:ANY.rain));return}if(once('snow')&&/barf/.test(wxNow)){say_('snow');return}if(once('night')&&TM.lamp>0&&t.t>20){say_('night');return}if(once('radio')&&RAD.i>=0&&t.used.indexOf('radio')<0&&t.t>14){say_('radio');return}
  const w=whereAt(me.s);if(w!==t.at){t.at=w;const v=any(ANY.view),n=nice(PLACES[w][1]);say_('view',[...v.map(s=>s.replace('{p}',n)),VMAP.get(v[0])?.u.replace('{p}',n)]);return}
}
const inTunnel=()=>tunF(me.s)>.4;
function bubStep(dt){if(bubT>0&&(bubT-=dt)<=0){if(bubQ&&trip?.state==='ride'){bubQ=null;moodBy(-1);bubble(trip.name,any(ANY.shy));trip.gap=6}else{$('bub').hidden=true;bubQ=null}}}
const rateOf=t=>clamp(1.6+(t.mood??60)/100*3.7-(t.hits||0)*.35,1,5);
addEventListener('keydown',e=>{if(bubQ&&(e.key==='1'||e.key==='2'))answer(+e.key-1)});
