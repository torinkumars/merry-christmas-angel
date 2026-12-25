export const CONFIG = {
  friendName:'Angelina', senderName:'Torin', secret:'', siteUrl:'',
  askLines:['pls accept the gift 🥺','pretty pls?','it’s CHRISTMAS, Angelina!!','Mochi will cry…'],
  hubTitle:'You’ve got a package', letterGreeting:'Hi Angel,',
  // The animated greeting: "Hi" stays, each nickname pops in, gets scribbled out, then the final one stays.
  greetingHello:'Hi',
  greetingSequence:[
    {word:'Amore',emoji:'💘'},{word:'Bubu',emoji:'🧸'},{word:'Flatty',emoji:'😜'},{word:'Hotty',emoji:'🔥'},
    {word:'Naughty',emoji:'😈'},{word:'CU',emoji:'🤭'},{word:'CU',emoji:'😳'},{word:'sry',emoji:'🙊'},{word:'Kutty',emoji:'🤏'},
    {word:'adorable',emoji:'🥰'},{word:'beautiful',emoji:'🌸'},{word:'funny',emoji:'😂'},{word:'Sweet',emoji:'🍬'}
  ],
  greetingFinal:'Angel',
  letter:`This time last year, I was a completely different person. I was broken, and honestly, I didn't think I would feel okay again. But today I'm happy, and you are one of the biggest reasons why.

You came into my life when I was still stuck in my past. I wasn't ready, and I wasn't fair to you. I hurt you more than anyone in this world. I pushed you away, I ignored you… but somehow you stayed. And now, I want to stay with you too.

I don't even know how so much time passed. All I know is that something in my life became good, and you are the one who made it good. Thank you for that. Sometimes I still wonder if I make you even half as happy as you make me.

You came into my life like an angel. But I always thought angels have wings… and you have mood swings. 😌
I imagined a soft, sweet, vanilla voice… and I got that "HALOOOOOOOO" noise instead.
I thought angels have big, pure hearts… and mine is busy eating big puris with chaat. 🤭

And yet, my angel turned out to be a short girl with kutty hair, big eyes, a red bag and a hot body, and I happily accepted it. 💛

I don't know what the future holds, but in my present, you are my present. 🎁
Maybe one day I'll get to unwrap you… (sorry, light ha, I'm kajuu 🙈)

Thank you for staying, for understanding me, and for just being you. There are so many more words I want to tell you, so stay tuned. But for right now:

Merry Christmas to you and your family! 🎄✨`,
  cardTitle:'MERRY CHRISTMAS',cardCurvedText:"here's your Christmas cake",
  // Song lyrics on the gift photo pages, revealed one line at a time and synced to the mp3.
  // file: in public/audio/. start: second in the mp3 where the first line begins.
  // at: seconds after start for each line (measured from the clips with Whisper, ~0.25s early).
  // chorusFrom: from this line on, lines turn red and grow.
  giftSongs:[
    {gift:0,title:'I Wanna Be Yours',file:'audio/wanna-be-yours.mp3',start:0,chorusFrom:4,
      lines:[
        {text:'Secrets I have held in my heart',emoji:'🤫',at:0},
        {text:'Are harder to hide than I thought',emoji:'🙈',at:3.4},
        {text:'Maybe I just wanna be yours',emoji:'🥺',at:6.6},
        {text:'I wanna be yours, I wanna be yours',emoji:'💞',at:10.2},
        {text:'Wanna be yours',emoji:'💗',at:15.85},
        {text:'Wanna be yours',emoji:'💖',at:19.4},
        {text:'Wanna be yours',emoji:'💘',at:22.9}
      ]},
    {gift:1,title:'I Think They Call This Love',file:'audio/i-think-the-call-this-love.mp3',start:0,chorusFrom:6,
      lines:[
        {text:'How could this be anything, anything else?',emoji:'💭',at:0},
        {text:'When all I dream of is your eyes',emoji:'👀',at:2.85},
        {text:'All I long for is your touch',emoji:'💞',at:8.05},
        {text:'And, darling, something tells me that\u2019s enough, mm-mm-mm-mm',emoji:'🎶',at:11.35},
        {text:'You can say that I\u2019m a fool',emoji:'🤪',at:18.2},
        {text:'And I don\u2019t know very much',emoji:'🤷',at:21.3},
        {text:'But I think they call this love',emoji:'❤️',at:25}
      ]}
  ],
  // 1) Make a wish: these appear as stars after she blows out the candle
  cardWishes:[
    'May every single dream of yours come true this year ✨',
    'More calls + video calls next year 👀',
    'Unlimited pani puri… all on me 😋',
    'May your mood swings always swing towards me 🎢',
    'And may I kindly be the reason you smile 🤍'
  ],
  // 2) Decorate our tree: one memory per ornament
  treeNotes:[
    'thank you for all the flowers you made for me 💐',
    'every HALOOOO that woke me up 📢',
    'I want to buy all the softy for you 🍦',
    'Nov 28: auto rides, soft toys & the photo booth 🎞️',
    'every chaat date, every food date 😋',
    'and this Christmas, with you 🎄'
  ],
  // 3) Christmas coupons she can screenshot and redeem
  coupons:[
    {emoji:'😋',title:'1 chaat date',note:'I pay, you eat'},
    {emoji:'📹',title:'1+ hr video call',note:'no cutting the call early'},
    {emoji:'🙉',title:'1 HALOOOO pass',note:"I'll listen without complaining"},
    {emoji:'🤗',title:'Unlimited squeezy time',note:'redeem as many times as you want'},
    {emoji:'😏',title:'Bum Bum Bum',note:'you know what this means'},
    {emoji:'🎬',title:'1 movie date',note:'any movie you wish'}
  ],
  // Gift 3: the little story. Song plays from 0:00; they COLLIDE on the drop at 0:18.1.
  // Beats are seconds after song.start (accents measured from the clip: 2.2, 4.2, 6.2, 8.2, 10.2, 12.1, build 13.5/14.9/16.7, drop 18.1).
  // img = cartoon in art/raw (an emoji badge shows if the file is missing). step = how close they stand (0 far, 2 close).
  // Old version (song from 0:18): start:18.09, beats at 0/2/4/6/8/10, mergeAt:14.0, revealAt:17.95, buildBeats:[].
  story:{
    title:'our little story',
    song:{title:'Harleys In Hawaii',file:'audio/Harleys-In-Hawaai.mp3',start:0},
    beats:[
      {at:2.18, who:'her', step:0, img:'her-angry',      emoji:'😤', mood:'angry',    text:'F U, Torin'},
      {at:4.18, who:'him', step:0, img:'torin-innocent', emoji:'😇', mood:'innocent', text:'Thank you'},
      {at:6.18, who:'her', step:1, img:'her-crossed',    emoji:'😏', mood:'tease',    text:'U r Gundu and have Watermelon Hass'},
      {at:8.17, who:'him', step:1, img:'torin-cheeky',   emoji:'😜', mood:'cheeky',   text:'So you can squeeze it'},
      {at:10.17,who:'her', step:2, img:'her-happy',      emoji:'🥰', mood:'love',     text:'U r too cute mutta'},
      {at:12.14,who:'him', step:2, img:'torin-shy',      emoji:'☺️', mood:'shy',      text:'You too dear'}
    ],
    buildBeats:[13.51,14.88,16.72],
    mergeAt:18.09, together:'us-together', togetherEmoji:'💑',
    revealAt:22.08, photo:'story-us', caption:'and this is us, for real 💞'
  },
  // "Today, at church": the page right before the finale. Lines appear one by one (seconds after the page opens).
  // slides: video-call screenshots that "develop" in the frame. together: the two photos merged into one frame.
  church:{
    song:{title:'Love Story'},  // uses the site-wide background music (src/fx/bgm.js), a little louder here
    askBubble:'one pic pls 📸',
    lines:[
      {at:0.8, text:'Christmas morning. Church. You and me ⛪'},
      {at:5.0, text:'You asked me for just one picture together 📸'},
      {at:9.5, text:'…and you kept walking behind me for it 🙈'},
      {at:15.0,text:'and I just couldn\u2019t find the right moment.'},
      {at:19.0,text:'I\u2019m sorry, Angel 🥺'},
      {at:23.5,text:'But you looked incredibly beautiful today ✨'},
      {at:38.0,text:'So this one is ours for now 💛 Next time, the real picture, first thing, I promise 🤞'},
      {at:47.0,text:'Merry Christmas, my Angel 🎄',big:true}
    ],
    slidesAt:24.4, slideEvery:2.5,
    slides:['church-call1','church-call2','church-call3','church-call4','church-call5'],
    together:['church-her','church-him'], togetherAt:37.2,
    buttonAt:50.5
  },
  gifts:[{photo:'p1114',title:'',caption:"You: unique. Me: unique. Us: accidentally matching every time. That's not twinning, that's Twinque 😎💙"},{photo:'p1128d',title:'special',caption:"I hope one day we'll manifest this for real 🧸💛 Just not Batman first… because I'm already your Batman 🦇"},{type:'story',title:'our little story',caption:''}],
  callsTitle:'hours of talking ☎️',callsLine:'we spent hours talking, and those moments truly meant a lot to me.',
  laneTitle:'our recent date stories ✨',laneEnd:'saving this spot for next Christmas 🤍',boothCaption:'Nov 28. the best 4 seconds ever 🎞️',
  finale:{style:'love',line1:"I'LL ANNOY YOU",line2:'every Christmas, forever',sign:'Merry Christmas, Angelina! 🎄'},musicVolume:.45
};
