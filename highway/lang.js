'use strict';
// Every word on screen is written in Roman Urdu; this is the English for each one.
const EN={
  'Asaan':'Easy','Normal':'Normal','Mushkil':'Hard','Band':'Off','Halka':'Light','Poora':'Full','Kam':'Light','Zyada':'Heavy','Auto':'Auto','Tez':'Fast','Aala':'Best',
  'Subah':'Morning','Dopahar':'Noon','Shaam':'Evening','Raat':'Night','Saaf':'Clear','Badal':'Cloudy','Barish':'Rain','Dhund':'Fog','Barf':'Snow','Khud badle':'Changing',
  'Kaali':'Black','Laal':'Red','Neeli':'Blue','Safaid':'White','Sabz':'Green','Sunehri':'Gold','Narangi':'Orange','Jamni':'Purple','Chandi':'Silver','Firozi':'Turquoise',
  'Mobile kholo':'Open the phone','Mobile':'Phone','Nahi':'No','Chalo':'Go','Restart':'Restart','On':'On','Takkar se nuqsan':'Crash damage','Sawari ki awaaz':'Passenger voices','Inaam':'Prize','Gaari phat gayi!':'Your car blew up!','Zor ki takkar thi. Ab kya karna hai?':'That was a hard crash. What now?',
  'Gol si purani car':'Little round classic','Choti si tez car':'Small and quick','New York taxi':'New York taxi','Rally hatchback':'Rally hatchback','Bari saloon':'Big saloon','Pankhon wali classic':'Classic with fins','Dabba 4x4':'Boxy 4x4','Fauji 4x4':'Army 4x4','Lamba bonnet':'Long bonnet','Turbo coupe':'Turbo coupe','Peeche engine wali':'Rear engine','Shahi saloon':'Royal saloon','Teer jaisi supercar':'Wedge supercar','Hypercar':'Hypercar','Sab se tez car':'The fastest car',
  'Roz wali bike':'Everyday bike','Scooter':'Scooter','Street bike':'Street bike','Trail bike':'Trail bike','Classic bike':'Classic bike','Cafe racer':'Cafe racer','Lamba safar':'Adventure bike','Scrambler':'Scrambler','Naked bike':'Naked bike','Cruiser':'Cruiser','Chopper':'Chopper','Sport bike':'Sport bike','Electric bike':'Electric bike','Superbike':'Superbike','Sab se tez bike':'The fastest bike',
  'Gaari':'Cars','Bike':'Bikes','Gaari ya bike':'Car or bike','Baith jao':'Sit on it','Bas bike chalao':'Just ride','Bike phat gayi!':'Your bike blew up!','Bike badlo':'Change bike','Pichli bike':'Previous bike','Agli bike':'Next bike','Bike ka rang':'Bike colour','Camera: bike par baith kar':'Camera: on the bike','Camera: aage se':'Camera: front',
  'Rangon ka andaz':'Colour grading','Cinema':'Cinema','Qudrati':'Natural','Shokh':'Vivid','Garam':'Warm','Thanda':'Cool','Purana':'Vintage','Kala safaid':'B&W',
  'Save karo':'Save','Aage chalao':'Continue','Camera: pahiye ke paas':'Camera: by the wheel','Camera: meter ke paas':'Camera: at the clocks',
  'Choti car':'Small car','Purani classic':'Old classic','Japani coupe':'Japanese coupe',
  'Pahiya':'Wheel','Teer':'Arrows','Khud':'Manual',
  'Chalo!':'Go!','Chalo ghoomne!':"Let's drive!",'Aakhri lap!':'Last lap!','Ulta ja rahe ho!':'Wrong way!','Jeet gaye!':'You win!','Race khatam':'Race over','Gear: khud badlo':'Gears: manual','Gear: automatic':'Gears: automatic',
  'Camera: qareeb':'Camera: close','Camera: door':'Camera: far','Camera: gaari ke andar':'Camera: inside the car','Camera: bonnet':'Camera: bonnet',
  'Pehli position!':'You came 1st!','Doosri position':'You came 2nd','Teesri position':'You came 3rd','Tum':'You','Naya record!':'New record!','Best time':'Best time',
  'Dobara race':'Race again','Gaari badlo':'Change car','Ruk gaye':'Paused','Jaari rakho':'Carry on','Dobara shuru':'Start again',
  'Arrow keys chalao, Space handbrake, H horn, C camera, R sheesha, Q/E gear':'Arrow keys to drive, Space handbrake, H horn, C camera, R mirror, Q/E gears','Phone ko sideways karo, zyada maza aayega.':'Turn your phone sideways for a better view.',
  'Waqt':'Time','Mausam':'Weather','Zubaan':'Language','Extra':'Extra','Smooth mode (lag kam)':'Smooth mode (less lag)','Race kitni mushkil':'Race difficulty','Speed':'Speed','Taqat':'Power','Grip':'Grip',
  'Dosto ke saath khelo':'Play with friends','Baat karo':'Chat',
  'Race lagao':'Start race','Bas gaari chalao':'Just drive','Andar dekho':'See inside','Wapas':'Back','Ungli phero, chaaron taraf dekho':'Drag to look around',
  'Chhoti screen':'Exit full screen','Full screen':'Full screen','Gaari ka rang':'Car colour','Jagah':'Place','Pichli gaari':'Previous car','Agli gaari':'Next car','Band karo':'Close',
  'Camera badlo':'Change camera','Peeche dekhne wala sheesha':'Rear-view mirror','Rok do':'Pause','Gear upar':'Gear up','Gear neeche':'Gear down','Baayein':'Left','Daayein':'Right','Speed aur gear. Dabao to gear khud badlo.':'Speed and gear. Tap to change gears yourself.','Awaaz band karo':'Turn sound off','Awaaz chalao':'Turn sound on','Race ka manzar':'Race view',
  'Yeh app full screen nahi kholne deti. Phone ke browser (Chrome) mein khol kar try karo.':"This app won't open full screen. Try it in your phone's browser (Chrome).",
  'Mausam har tunnel ke baad badlega':'The weather changes after every tunnel',
  'Game khul rahi hai':'The game is opening','Pathar aur mitti':'Rock and soil','Boards aur truck art':'Signs and truck art','Boards':'Signs','Darakht':'Trees','Gaariyan':'Cars','Roshni':'Light','Shehar aur pul':'City and bridge','Bazaar, pul aur tunnel':'Bazaar, bridge and tunnel','Sadak ka saman':'Things by the road','Zameen':'Ground','Aasman aur roshni':'Sky and light',
  'Game load nahi hui: ':'The game did not load: ','Is phone ya browser par WebGL2 nahi chalta, is liye game nahi khul sakti.':'This phone or browser does not support WebGL2, so the game cannot open.'
};
let LANG='ur';
const tx=s=>LANG==='en'&&EN[s]||s;
function applyLang(l){LANG=l;document.documentElement.lang=l==='en'?'en':'ur-Latn';for(const e of document.querySelectorAll('[data-t]'))e.textContent=tx(e.dataset.t);for(const e of document.querySelectorAll('[data-a]'))e.setAttribute('aria-label',tx(e.dataset.a))}
