(()=>{'use strict';
let socialFilter='all';
const DAY_DURATION_MS=24*60*60*1000, WEEK_MS=7*24*60*60*1000, STARTING_CASH=3000000;
const $=id=>document.getElementById(id), money=n=>'$ '+Math.floor(n).toLocaleString('ru-RU'), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const defaults=()=>({name:'NOVA PICTURES',cash:STARTING_CASH,rep:10,level:1,xp:0,day:1,tutorialCompleted:true,films:[],trailerCampaigns:[],careerClaims:[],cast:[],crew:[{id:1,name:'Алексей Морозов',role:'Продюсер',skill:42,salary:18000,icon:'🎬'}],owned:[],transactions:[{label:'Стартовый капитал',amount:STARTING_CASH,day:1}],history:[STARTING_CASH],news:['NOVA PICTURES открыла двери. Индустрия ждёт вашу первую премьеру.'],newsLastRefresh:0,newsCycle:0,competitors:[{name:'ORION STUDIOS',power:65,cash:22000000},{name:'GOLDEN FRAME',power:52,cash:15000000},{name:'NORTHLIGHT FILMS',power:48,cash:12000000},{name:'RED PLANET PICTURES',power:39,cash:9000000},{name:'SILVER SCREEN',power:32,cash:7000000}],awards:[],awardInvites:[],activeCeremony:null,adventLastClaimDay:0,adventLastClaimAt:0,adventTotalClaims:0,castPool:[],crewPool:[],tokens:0,premiumOwned:[],lastTokenDay:0,ticketPrice:12,socialPosts:[],socialFollowers:120,adventClaimed:[],taskProgress:{},lastSalaryAt:Date.now(),adRequests:[],adContracts:[],platformOffers:[],platformChannels:[],managerMessages:[{who:'manager',text:'Здравствуйте! Я Алиса, ваш менеджер. Буду держать вас в курсе съёмок, актёров и предложений партнёров.'}],lastManagerDay:1,dayStartedAt:Date.now(),accountCreatedAt:Date.now(),nextAwardAt:Date.now()+WEEK_MS,adventStreak:0,adventHistory:[],realFilmPostsSeeded:false,socialFeedSeeded:false,pressBoost:0});
let bootProfile=null;try{bootProfile=JSON.parse(localStorage.getItem('movieStudioProfile')||'null')}catch(e){}
const profileSaveKey=id=>'movieStudioSave_'+String(id||'');
const PLAYER_ID_REGISTRY_KEY='movieStudioIssuedPlayerIds';
function readIssuedPlayerIds(){try{const ids=JSON.parse(localStorage.getItem(PLAYER_ID_REGISTRY_KEY)||'[]');return Array.isArray(ids)?ids.map(String):[]}catch(e){return []}}
function rememberPlayerId(id){const value=String(id||'').replace(/^MS-/i,'').trim();if(!/^\d{6,10}$/.test(value))return;const ids=readIssuedPlayerIds();if(!ids.includes(value)){ids.push(value);try{localStorage.setItem(PLAYER_ID_REGISTRY_KEY,JSON.stringify(ids.slice(-25000)))}catch(e){}}}
function allocatePlayerId(){const used=new Set(readIssuedPlayerIds());for(let i=0;i<5000;i++){let random=0;try{const data=new Uint32Array(1);crypto.getRandomValues(data);random=data[0]}catch(e){random=Math.floor(Math.random()*4294967296)}const candidate=String(100000+(random%900000));if(!used.has(candidate)){rememberPlayerId(candidate);return candidate}}throw new Error('Не удалось выделить свободный ID игрока. Очистите список старых тестовых профилей или подключите серверную регистрацию.')}
function ensurePlayerId(preferred){const value=String(preferred||'').replace(/^MS-/i,'').trim();if(/^\d{6,10}$/.test(value)){rememberPlayerId(value);return value}return allocatePlayerId()}
let state;try{state=JSON.parse((bootProfile&&bootProfile.profileId?localStorage.getItem(profileSaveKey(bootProfile.profileId)):null)||localStorage.getItem('movieStudioSave'))||defaults()}catch(e){state=defaults()}
function normalizeState(){
 state=Object.assign(defaults(),state&&typeof state==='object'?state:{});
 state.tokens=Number(state.tokens)||0;state.premiumOwned=Array.isArray(state.premiumOwned)?state.premiumOwned:[];state.lastTokenDay=Number(state.lastTokenDay)||0;
 ['castPool','crewPool','cast','crew','films','news','awards','trailerCampaigns','careerClaims','platformChannels','platformOffers','adContracts','managerMessages','adRequests','socialPosts','adventClaimed','adventHistory','awardInvites','owned','transactions','history','competitors'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[]});
 state.platformChannels.forEach(ch=>(ch.films||[]).forEach(item=>{if(item.advance==null)item.advance=item.revenue||0;if(item.earnedCents==null)item.earnedCents=0;if(!Array.isArray(item.history))item.history=[item.views||0];if(item.ratePerView==null)item.ratePerView=.018;}));
 state.managerMessages=state.managerMessages.length?state.managerMessages:[{who:'manager',text:'Здравствуйте! Я Алиса, ваш менеджер. Буду держать вас в курсе съёмок, актёров и предложений партнёров.'}];
 state.managerMessages=state.managerMessages.map(m=>m.text&&m.text.includes('Александр')?{...m,text:m.text.replace(/Александр/g,'Алиса')}:m);
 state.lastManagerDay=state.lastManagerDay||1;state.newsLastRefresh=state.newsLastRefresh||0;state.newsCycle=state.newsCycle||0;state.ticketPrice=state.ticketPrice||12;state.socialFollowers=state.socialFollowers||120;
 state.adventLastClaimDay=state.adventLastClaimDay||0;state.adventLastClaimAt=Number(state.adventLastClaimAt||0);if(!state.adventLastClaimAt&&state.adventLastClaimDay===state.day)state.adventLastClaimAt=Date.now();
 state.activeCeremony=state.activeCeremony||null;state.taskProgress=state.taskProgress||{};state.lastSalaryAt=state.lastSalaryAt||Date.now();state.dayStartedAt=state.dayStartedAt||Date.now();state.accountCreatedAt=state.accountCreatedAt||Date.now();state.nextAwardAt=state.nextAwardAt||state.accountCreatedAt+WEEK_MS;
 state.adventStreak=state.adventStreak||0;state.adventTotalClaims=Number.isFinite(Number(state.adventTotalClaims))?Number(state.adventTotalClaims):state.adventHistory.length;state.realFilmPostsSeeded=!!state.realFilmPostsSeeded;state.socialFeedSeeded=!!state.socialFeedSeeded;state.pressBoost=Number(state.pressBoost)||0;
 return state;
}
normalizeState();
// Переводим только нетронутые старые профили со стартового капитала 5 млн на новый старт 3 млн.
// Если игрок уже совершал игровые действия, его текущий баланс и история не меняются.
function migrateLegacyStartingBalance(){
 const untouchedLegacyStart = Number(state.cash)===5000000
  && Number(state.day)===1 && Number(state.level)===1 && Number(state.rep)===10 && Number(state.xp||0)===0
  && Number(state.tokens||0)===0
  && (!Array.isArray(state.films)||state.films.length===0)
  && (!Array.isArray(state.cast)||state.cast.length===0)
  && (!Array.isArray(state.owned)||state.owned.length===0)
  && (!Array.isArray(state.platformChannels)||state.platformChannels.length===0)
  && Array.isArray(state.transactions) && state.transactions.length===1
  && state.transactions[0].label==='Стартовый капитал' && Number(state.transactions[0].amount)===5000000
  && Array.isArray(state.history) && state.history.length===1 && Number(state.history[0])===5000000;
 if(untouchedLegacyStart){
  state.cash=STARTING_CASH;
  state.transactions[0].amount=STARTING_CASH;
  state.history=[STARTING_CASH];
 }
}
migrateLegacyStartingBalance();
const genres=['Боевик','Комедия','Ужасы','Фантастика','Драма','Приключения'];
const first=['Артём','Марк','Алексей','Даниил','Максим','Ева','София','Анна','Мия','Виктор','Илья','Полина','Кира','Роман','Лев'];
const last=['Морозов','Волков','Соколов','Орлова','Крылова','Белов','Миронов','Фёдорова','Смирнова','Громов','Лебедева','Новиков'];
const roles=['Режиссёр','Сценарист','Оператор','Монтажёр','Продюсер','Специалист по спецэффектам','Художник-постановщик','Звукорежиссёр','Композитор','Кастинг-директор','Гримёр','Костюмер','Линейный продюсер','PR-менеджер','Арт-директор','VFX-супервайзер','Осветитель','Помощник режиссёра'];
function newCrewCandidate(role){return {id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),role,skill:Math.floor(40+Math.random()*56),salary:Math.floor(10000+Math.random()*23000),exp:Math.floor(2+Math.random()*24),age:Math.floor(23+Math.random()*32),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин','Торонто']),previous:pick(['Мосфильм','Киностудия Горького','Northlight Films','Silver Screen','Независимые проекты']),specialty:pick(['Драматическое кино','Коммерческие проекты','Сериалы и мини-сериалы','Большие постановки']),mood:Math.floor(68+Math.random()*28),trust:50};}
function ensureCrewCandidates(){state.crewPool=Array.isArray(state.crewPool)?state.crewPool:[];roles.forEach(role=>{let count=state.crewPool.filter(c=>c.role===role).length;while(count<20){state.crewPool.push(newCrewCandidate(role));count++;}});}
function newActorCandidate(type){return {id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),skill:Math.floor(40+Math.random()*58),pop:Math.floor(15+Math.random()*85),fee:Math.floor(65000+Math.random()*380000),exp:Math.floor(1+Math.random()*30),type,country:pick(['Россия','США','Великобритания','Франция','Канада']),award:Math.random()<.22?'Номинант кинопремии':'Без наград',age:Math.floor(22+Math.random()*34),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин','Торонто','Лос-Анджелес']),languages:pick(['Русский, английский','Русский, французский','Английский, немецкий','Русский, английский, испанский']),filmography:Array.from({length:3+Math.floor(Math.random()*4)},()=>pick(filmography)),bio:pick(['Известен выразительной актёрской игрой и работой в крупных драматических проектах.','Начинал карьеру в театре, затем перешёл в кино и сериалы.','Специализируется на жанровом кино и сложных характерных ролях.','Участвовал в независимых проектах и нескольких популярных сериалах.']),awardsList:pick(['Премия зрительских симпатий','Номинация за лучшую роль','Фестивальный диплом','Пока без крупных наград'])};}
function ensureActorCandidates(){state.castPool=Array.isArray(state.castPool)?state.castPool:[];['Киноактёр','Театральный актёр','Актёр сериалов','Каскадёр'].forEach(type=>{let count=state.castPool.filter(a=>a.type===type).length;while(count<20){state.castPool.push(newActorCandidate(type));count++;}});}

const filmography=['Северный ветер','Город на рассвете','Последний сезон','Тонкая грань','Письма из будущего','Огни большого города','Точка возврата','Дорога домой','Зеркало времени','Чужая роль','Линия горизонта','Ночной экспресс'];
const platformNames=['Кинопоиск','Иви','Okko','START','KION','Wink','Premier','Кинотеатр онлайн'];
const shop=[{id:'stage',name:'Съёмочный павильон',icon:'🎥',desc:'+10% к качеству всех будущих фильмов.',price:850000},{id:'camera',name:'Камера 8K',icon:'📷',desc:'+8% к качеству и оценкам критиков.',price:620000},{id:'vfx',name:'Студия спецэффектов',icon:'✨',desc:'+15% к качеству фантастики и боевиков.',price:1200000},{id:'edit',name:'Монтажная комната',icon:'🎞️',desc:'Сокращает производство на 1 день.',price:480000},{id:'wardrobe',name:'Костюмерная',icon:'🧥',desc:'+5% к качеству фильмов.',price:350000},{id:'office',name:'Большой офис',icon:'🏢',desc:'+1 слот производства и +5 к репутации.',price:1600000},{id:'cinema',name:'Собственный кинотеатр',icon:'🍿',desc:'+20% дохода от проката.',price:2100000},{id:'camera2',name:'Кинокамера ARRI Alexa',icon:'🎥',desc:'+10% к качеству драм и триллеров.',price:1450000},{id:'drone',name:'Кинодрон 8K',icon:'🚁',desc:'+7% к зрительскому интересу.',price:780000},{id:'sound',name:'Студия Dolby Atmos',icon:'🔊',desc:'+5% к рейтингу каждого нового фильма.',price:930000},{id:'lens',name:'Набор анаморфотных объективов',icon:'🔭',desc:'+6% к визуальному качеству.',price:540000},{id:'motion',name:'Motion Capture Lab',icon:'🕺',desc:'+12% к качеству фантастики.',price:1750000}];
const adCampaigns=[
{id:'nova',brand:'NOVA ENERGY',name:'NOVA ENERGY',icon:'⚡',desc:'Энергетический бренд. Баннер в начальных и финальных титрах.',pay:140000},
{id:'tech',brand:'TECHZONE',name:'TECHZONE',icon:'💻',desc:'Техника и гаджеты. Рекламный щит в кадре или продукт в сюжете.',pay:190000},
{id:'travel',brand:'SKY TRAVEL',name:'SKY TRAVEL',icon:'✈️',desc:'Путешествия и авиаперелёты. Брендирование локации фильма.',pay:115000},
{id:'auto',brand:'MOTION AUTO',name:'MOTION AUTO',icon:'🚘',desc:'Автомобильный партнёр. Машина бренда в одной из сцен.',pay:240000},
{id:'food',brand:'URBAN FOOD',name:'URBAN FOOD',icon:'🍔',desc:'Сеть кафе. Размещение фирменной вывески в кадре.',pay:90000},
{id:'mobile',brand:'PULSE MOBILE',name:'PULSE MOBILE',icon:'📱',desc:'Мобильная техника. Устройство героя и баннер в титрах.',pay:160000},
{id:'samsung',brand:'SAMSUNG',name:'SAMSUNG',icon:'📱',desc:'Технологический партнёр: смартфон в кадре или титры.',pay:360000},
{id:'coca',brand:'COCA-COLA',name:'COCA-COLA',icon:'🥤',desc:'Напиток в сцене кафе или рекламный ролик перед премьерой.',pay:420000},
{id:'adidas',brand:'ADIDAS',name:'ADIDAS',icon:'👟',desc:'Одежда и экипировка персонажей.',pay:280000},
{id:'bmw',brand:'BMW',name:'BMW',icon:'🚘',desc:'Автомобиль в одной или нескольких сценах.',pay:510000},
{id:'spotify',brand:'SPOTIFY',name:'SPOTIFY',icon:'🎧',desc:'Музыкальный партнёр и интеграция в промоматериалы.',pay:230000},
{id:'lego',brand:'LEGO',name:'LEGO',icon:'🧱',desc:'Семейное размещение и реквизит в кадре.',pay:310000}
];
const platforms=[
{name:'Кинопоиск',icon:'🎞️',min:6,desc:'Покупка прав на цифровой релиз и продвижение в каталоге.'},
{name:'Иви',icon:'🍿',min:5,desc:'Онлайн-премьера и размещение в тематической подборке.'},
{name:'Okko',icon:'📺',min:7,desc:'Премиальный релиз для проектов с сильным рейтингом.'},
{name:'START',icon:'⭐',min:6,desc:'Партнёрство для авторских фильмов и сериалов.'},
{name:'KION',icon:'🎬',min:5,desc:'Цифровой релиз и дополнительная рекламная поддержка.'},
{name:'Wink',icon:'📡',min:5,desc:'Лицензирование фильма для онлайн-библиотеки.'}
];
const premiumItems=[
{id:'poster',name:'Премиум-постеры',icon:'🖼️',desc:'Эксклюзивное оформление карточек всех будущих фильмов.',cost:12},
{id:'press',name:'Большая рекламная кампания',icon:'📣',desc:'Бонус +10% к кассовым сборам следующей премьеры.',cost:18},
{id:'scout',name:'Агент по талантам',icon:'🕵️',desc:'Открывает расширенный список из 12 новых актёров.',cost:15},
{id:'suite',name:'VIP-гримёрка',icon:'💄',desc:'Постоянный бонус +5 к репутации студии.',cost:25},
{id:'festival',name:'Фестивальный пакет',icon:'🎞️',desc:'Даёт 80 XP и повышает шанс получить награду.',cost:20},
{id:'logo',name:'Золотой логотип',icon:'✨',desc:'Редкое оформление бренда вашей киностудии.',cost:10}
];
const titles=['Последний горизонт','Город без сна','Звёздный рубеж','Тень прошлого','Операция «Феникс»','После полуночи','Предел скорости','Параллельный мир','Золотая комната','Тихая гавань'];
const newsPhotos=['assets/news/dune.svg','assets/news/oppenheimer.svg','assets/news/wednesday.svg','assets/news/batman.svg','assets/news/series.svg'];
const industryHeadlines=[
'Крупные студии объявили о подготовке новых фантастических проектов.',
'Кинофестивали сезона усиливают внимание к дебютным режиссёрам.',
'Зрители всё чаще выбирают оригинальные истории и необычные сценарии.',
'Аналитики отмечают рост интереса к семейным приключенческим фильмам.',
'Кассовые успехи снова привлекли внимание к масштабным премьерам.',
'Стриминговые сервисы расширяют каталоги авторского кино.',
'В индустрии обсуждают новые технологии виртуального производства.',
'Кастинг-директора ищут свежие лица для международных кинопроектов.',
'Музыка и визуальные эффекты становятся важной частью продвижения премьер.',
'Кинокритики назвали сильный сценарий главным фактором зрительского интереса.'
];
const awardFilmRivals=['Дюна: Часть вторая','Оппенгеймер','Барби','Бедные-несчастные','Анора','Гладиатор 2'];
const awardActorRivals=['Киллиан Мёрфи','Эмма Стоун','Зендея','Тимоти Шаламе','Марго Робби','Пол Мескал'];
const awardDirectorRivals=['Кристофер Нолан','Дени Вильнёв','Грета Гервиг','Йоргос Лантимос','Мартин Скорсезе'];
const starterSocialPosts=[
 ['Мира Соколова','mira.sokolova','Актриса','🎭','Сегодня впервые примерила костюм своей героини. Кажется, эта история будет особенной. ✨'],
 ['Марк Северин','mark.severin','Режиссёр','🎬','На площадке важна каждая мелочь: от света до паузы перед репликой. Новый съёмочный день начался!'],
 ['Лина Мирская','lina.mirskaya','Актриса','🌙','Маленький закулисный момент: между дублями вся команда греется чаем и делится историями. ☕'],
 ['Дамир Левин','damir.levin','Актёр','🕶️','Готовлюсь к роли, для которой пришлось освоить совершенно новый навык. Скоро расскажу больше.'],
 ['Вера Ланская','vera.lanskaya','Режиссёр','🎥','Ищем локацию для зимней сцены. Снег сегодня настоящий, настроение — как в кино. ❄️'],
 ['Ника Орлова','nika.orlova','Сценарист','✍️','Переписала финальную сцену в третий раз. Иногда правильные слова приходят в самый последний момент.'],
 ['Тимур Белый','timur.bely','Оператор','📹','Поймали невероятный свет на вечерней площадке. Камера сегодня точно счастлива.'],
 ['Ева Норд','eva.nord','Актриса','💫','Спасибо всей команде за поддержку на сложной сцене. Вы лучшие!'],
 ['Роман Лис','roman.fox','Композитор','🎹','Записали главную музыкальную тему. В ней есть немного зимы, надежды и тайны.'],
 ['Алиса Грей','alice.grey','Продюсер','📋','Открываем набор в новую творческую группу. Люблю момент, когда проект только начинает собирать свою команду.'],
 ['Кирилл Ветров','kirill.vetrov','Каскадёр','⚡','Безопасность на площадке — прежде всего. Сегодня отработали сложную сцену с отличной командой постановщиков.'],
 ['Соня Рэй','sonya.ray','Художник по костюмам','🧵','Подготовили палитру для нового фильма: глубокий синий, зимний белый и немного праздничного красного.'],
 ['Илья Мартен','ilya.marten','Монтажёр','🖥️','Собрал первый черновой монтаж. Теперь фильм начинает звучать как единая история.'],
 ['Полина Вега','polina.vega','Кастинг-директор','🌟','Сегодня познакомилась с потрясающими молодыми артистами. Свежие лица — энергия любого проекта.'],
 ['Макс Рейн','max.rein','Звукорежиссёр','🎧','Записали атмосферу ночного города. Такие детали потом делают мир фильма настоящим.'],
 ['Артём Волков','art.volkov','Актёр','🧣','Между дублями успел поймать первые снежинки. Хороший знак для нашей зимней истории.'],
 ['Кира Белова','kira.belova','PR-продюсер','📣','Скоро покажем первые материалы со съёмок. Спасибо, что поддерживаете независимое кино!'],
 ['Олег Невский','oleg.nevsky','Постановщик света','💡','Световая схема готова. Сегодня площадка выглядит совершенно иначе — магия кино.']
];
function seedSocialFeed(){
 if(state.socialFeedSeeded)return;const now=Date.now(),comments=['Очень ждём! ✨','Какая атмосфера!','Удачи всей команде!','Поздравляю с новым этапом!','Покажите ещё закулисья!'];
 starterSocialPosts.forEach((v,i)=>state.socialPosts.push({id:'seed-'+i,author:v[0],handle:v[1],role:v[2],avatar:v[3],text:v[4],likes:Math.floor(32+Math.random()*950),views:Math.floor(500+Math.random()*14000),time:now-(i+1)*3600000,photo:newsPhotos[i%newsPhotos.length],comments:Array.from({length:1+(i%3)},()=>({name:pick(['filmlover','nina.k','MaxFrame','kino_fan']),text:pick(comments)})),verified:i%4===0,liked:false}));
 state.socialFeedSeeded=true;
}
seedSocialFeed();
const realFilmPosts=[
 {title:'Dune: Part Two',year:'2024',text:'Разбираем визуальный язык «Дюны: Часть вторая»: масштаб пустыни, свет и работа с пространством. Какой кадр запомнился вам больше всего?',photo:'https://image-cdn.hypb.st/https%3A%2F%2Fhk.hypebeast.com%2Ffiles%2F2024%2F01%2Fdune-part-two-timothee-chalamet-zendaya-austin-butler-florence-pugh-josh-brolin-first-look-images-revealed-018.jpeg?cbr=1&fit=max&q=75&w=800',source:'Hypebeast',sourceUrl:'https://hypebeast.com/zh/2024/1/dune-part-two-timothee-chalamet-zendaya-austin-butler-florence-pugh-josh-brolin-first-look-images-revealed'},
 {title:'Wednesday',year:'2022',text:'У «Уэнсдэй» мгновенно узнаваемая визуальная атмосфера. Обсуждаем цвет, костюмы и выразительность кадра в сериале.',photo:'https://i0.wp.com/nerdbot.com/wp-content/uploads/2022/09/wednesday.jpeg?resize=788%2C985&ssl=1',source:'NerdBot',sourceUrl:'https://nerdbot.com/2022/09/23/netflixs-wednesday-gets-poster-official-release-date/'},
 {title:'The Batman',year:'2022',text:'«Бэтмен» — отличный пример того, как свет и цвет формируют настроение сцены. Как вам нуарная эстетика фильма?',photo:'https://movieplayer.net-cdn.it/t/images/2022/02/19/the-batman_9_jpg_960x0_crop_q85.jpg',source:'Movieplayer',sourceUrl:'https://movieplayer.it/news/the-batman-esce-oggi-al-cinema-il-film-con-robert-pattinson-nei-panni-_110273/'},
 {title:'Stranger Things 5',year:'2025',text:'В пятом сезоне «Очень странных дел» снова важна командная динамика. Как вы оцениваете атмосферу и работу ансамбля?',photo:'https://klewtv.com/resources/media2/1x1/1800/1440/900x0/90/1f975f41-61ca-4608-8c7d-f95ca02917bb-StrangerThings_S5_0102_R.JPG',source:'KLEW-TV',sourceUrl:'https://klewtv.com/news/entertainment/the-upside-down-is-taking-over-in-the-newest-stranger-things-season-5-trailer'}
];
function seedRealFilmPosts(){
 if(state.realFilmPostsSeeded)return;
 realFilmPosts.forEach((v,i)=>state.socialPosts.push({id:'real-film-'+i,author:['КАДР · Кинокритика','София Мельник','Илья Мартен','КАДР · Сериалы'][i],handle:['kadr_review','sofia.melnik','ilya.marten','kadr_series'][i],role:i===1?'Режиссёр':i===2?'Монтажёр':'Кинокритик',avatar:['🎞️','🎬','🖥️','📺'][i],text:v.text,likes:Math.floor(950+Math.random()*6200),views:Math.floor(8000+Math.random()*95000),time:Date.now()-(i+1)*7200000,photo:v.photo,movieTitle:v.title,movieYear:v.year,imageSource:v.source,sourceUrl:v.sourceUrl,comments:[{name:'frame_by_frame',text:'Очень точное наблюдение!'}],verified:true,liked:false}));
 state.realFilmPostsSeeded=true;
}
seedRealFilmPosts();
state.awardInvites=state.awardInvites.filter(x=>x.status==='live'||(x.status==='pending'&&x.day>=state.day));
if(state.activeCeremony&&state.activeCeremony.status!=='live')state.activeCeremony=null;
// Один игровой день равен 24 часам реального времени
function refreshIndustryNews(silent=false){let picks=[];let pool=industryHeadlines.slice();for(let i=0;i<5;i++){let idx=Math.floor(Math.random()*pool.length);picks.push(pool.splice(idx,1)[0])}state.news=picks.map((title,i)=>({title,photo:newsPhotos[(state.newsCycle+i)%newsPhotos.length]})).concat(state.news.slice(0,7)).slice(0,12);state.newsLastRefresh=Date.now();state.newsCycle++;save();if(!silent)toast('Лента индустрии обновилась. Новые заголовки уже в обзоре.','Новости киноиндустрии','📰');renderNews()}
function renderNews(){let el=$('newsFeed');if(!el)return;el.innerHTML=state.news.slice(0,7).map((n,i)=>{let item=typeof n==='string'?{title:n,photo:newsPhotos[i%newsPhotos.length]}:n;return `<article class="news-card"><img src="${item.photo||newsPhotos[i%newsPhotos.length]}" alt="Киноиндустрия" loading="lazy"><div><b>${esc(item.title)}</b><span>${i===0?'Свежее обновление':'Лента индустрии'} · выпуск ${state.newsCycle||1}</span></div></article>`}).join('');let label=$('newsRefreshLabel');if(label){let left=Math.max(0,5*60*60*1000-(Date.now()-(state.newsLastRefresh||Date.now())));label.textContent='Следующее обновление через '+Math.floor(left/3600000)+' ч '+Math.floor(left%3600000/60000)+' мин'}}
function checkNewsRefresh(){if(!state.newsLastRefresh||Date.now()-state.newsLastRefresh>=5*60*60*1000)refreshIndustryNews(true);else renderNews()}

if(state.castPool.length<45){const missing=45-state.castPool.length;for(let i=0;i<missing;i++)state.castPool.push({id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),skill:Math.floor(40+Math.random()*58),pop:Math.floor(15+Math.random()*85),fee:Math.floor(65000+Math.random()*380000),exp:Math.floor(1+Math.random()*30),type:pick(['Киноактёр','Театральный актёр','Актёр сериалов','Каскадёр']),country:pick(['Россия','США','Великобритания','Франция','Канада']),award:'Без наград',age:Math.floor(22+Math.random()*34),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин','Торонто']),languages:'Русский, английский',filmography:Array.from({length:4},()=>pick(filmography)),bio:'Актёр с опытом работы в кино и сериалах.',awardsList:'Фестивальный диплом'})}
ensureCrewCandidates();
function save(){const snapshot=JSON.stringify(state);localStorage.setItem('movieStudioSave',snapshot);if(state.profileId)localStorage.setItem(profileSaveKey(state.profileId),snapshot);if($('sideCash'))$('sideCash').textContent=money(state.cash);if($('sideTokens'))$('sideTokens').textContent='🪙 '+(state.tokens||0)+' жетонов';if($('sideName'))$('sideName').textContent=state.name;if($('sideLevel'))$('sideLevel').textContent=state.level}
let toastTimer;
function toast(t,title='MOVIE STUDIO',icon='🎬'){let el=$('toast');if(!el)return;el.innerHTML=`<span class="toast-icon">${icon}</span><span class="toast-copy"><b>${esc(title)}</b><span>${esc(t)}</span></span><span class="toast-time">сейчас</span>`;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4400)}
function managerNotice(message,icon='💬'){state.managerMessages.push({who:'manager',text:message});state.managerMessages=state.managerMessages.slice(-60);toast(message,'Алиса · менеджер',icon)}
function liveAwardInvite(){return state.awardInvites.find(x=>x.day===state.day&&x.status==='pending')||null}
function isAwardDayLocked(){return !!(state.activeCeremony&&state.activeCeremony.status==='live')||!!liveAwardInvite()}
function syncAwardNavigation(){
 const live=!!(state.activeCeremony&&state.activeCeremony.status==='live');
 const section=$('awards'),existing=document.querySelector('[data-page="awards"]');
 if(live){
  if(section)section.hidden=false;
  if(!existing){const b=document.createElement('button');b.className='nav';b.dataset.page='awards';b.innerHTML='<i>🏆</i>Премия · LIVE';$('nav').appendChild(b)}
 }else{
  if(existing)existing.remove();
  if(section){section.hidden=true;section.classList.remove('active')}
  if(document.querySelector('.page.active')?.id==='awards')nav('manager');
 }
}
function renderManagerMessages(){
 const box=$('managerMessages');if(!box)return;
 box.innerHTML=state.managerMessages.map(m=>{
  const req=m.adRequestId?state.adRequests.find(x=>x.id===m.adRequestId):null;
  const invite=m.awardInviteId?state.awardInvites.find(x=>x.id===m.awardInviteId):null;
  let attachment='';
  if(req){attachment=req.status==='pending'?`<div class="manager-attachment ad-offer-attachment"><b>📢 Предложение бренда · ${esc(req.brand)}</b><span>Предлагают: ${money(req.pay)} · День ${req.day}</span><button class="btn gold" data-open-ad-request="${req.id}">Обсудить условия</button></div>`:`<div class="manager-attachment"><b>📢 ${esc(req.brand)}</b><span>${req.status==='accepted'?'Вы приняли предложение':'Вы отклонили предложение'}${req.agreedAmount?' · '+money(req.agreedAmount):''}</span></div>`}
  if(invite&&invite.status==='pending')attachment=`<div class="manager-attachment award-mail-attachment"><b>✉ Приглашение от телеканала «КИНОВОЛНА»</b><span>Премия «Северная звезда» · игровой день ${invite.day}</span><button class="btn gold" data-open-award-invite="${invite.id}">Открыть конверт</button></div>`;
  return `<div class="chat-bubble ${m.who==='me'?'me':''}"><small>${m.who==='me'?'Вы':'Алиса · менеджер'}</small>${esc(m.text)}${attachment}</div>`;
 }).join('');
 box.scrollTop=box.scrollHeight;
}
function tickProduction(){let changed=false;state.films.filter(f=>f.status==='shooting'&&f.productionEndsAt).forEach(f=>{const total=Math.max(60000,(f.productionMinutes||3)*60000),left=Math.max(0,f.productionEndsAt-Date.now());f.progress=Math.min(100,Math.round((1-left/total)*100));f.daysLeft=Math.ceil(left/60000);if(left<=0){f.status='ready';f.progress=100;f.daysLeft=0;news('Фильм «'+f.title+'» завершил съёмки и готов к премьере!');managerNotice('Фильм «'+f.title+'» готов! Пора планировать премьеру.','🎬');changed=true}});if(changed){save();render()}}
function updateDayTimer(){
 const el=$('dayTimer');if(!el)return;
 if(state.activeCeremony&&state.activeCeremony.status==='live'){el.textContent='ЭФИР LIVE · Время остановлено';el.classList.add('paused');return}
 if(liveAwardInvite()){el.textContent='Ожидает приглашение на эфир';el.classList.add('paused');return}
 el.classList.remove('paused');
 const left=Math.max(0,DAY_DURATION_MS-(Date.now()-(state.dayStartedAt||Date.now())));
 el.textContent='Новый день через '+String(Math.floor(left/3600000)).padStart(2,'0')+' ч '+String(Math.floor(left%3600000/60000)).padStart(2,'0')+' мин';
}
function tickGameDay(){
 if(isAwardDayLocked()){updateDayTimer();return}
 if(Date.now()>=(state.nextAwardAt||Date.now()+WEEK_MS)&&!state.awardInvites.some(x=>x.status==='pending'||x.status==='live')){issueAwardInvite();save();render();return}
 if(Date.now()-(state.dayStartedAt||Date.now())>=DAY_DURATION_MS){advanceDay();return}
 updateDayTimer();
}

$('toast').addEventListener('click',()=>{const title=$('toast').querySelector('.toast-copy b')?.textContent||'';$('toast').classList.remove('show');nav(title.includes('КИНОВОЛНА')&&state.activeCeremony?.status==='live'?'awards':'manager');});
function tx(label,amount){state.transactions.unshift({label,amount,day:state.day});state.transactions=state.transactions.slice(0,40)}
function spend(n,label){if(state.cash<n){toast('Недостаточно средств!');return false}state.cash-=n;tx(label,-n);return true}
function earn(n,label){state.cash+=n;tx(label,n)}
function xp(n){state.xp+=n;while(state.xp>=state.level*100){state.xp-=state.level*100;state.level++;state.rep=clamp(state.rep+3,0,100);news('Студия достигла '+state.level+' уровня! Репутация выросла.')} }
function news(t){state.news.unshift(t);state.news=state.news.slice(0,8)}
let newbieGuideActive=false;
function openModal(html){$('modalBody').innerHTML=html;$('modalBg').classList.add('show')}
function closeModal(){if(newbieGuideActive)return;$('modalBg').classList.remove('show')}
function openSettings(){
 openModal(`<small class="eyebrow">УПРАВЛЕНИЕ ПРОФИЛЕМ</small><h2>Настройки студии</h2><div class="settings-panel"><div class="settings-row"><div><b>💾 Сохранение прогресса</b><small>Игра автоматически сохраняет изменения в этом браузере.</small></div><span class="settings-state">АКТИВНО</span></div><div class="settings-row"><div><b>🏢 Текущая студия</b><small>${esc(state.name)} · уровень ${state.level} · день ${state.day}</small></div></div><div class="settings-row"><div><b>🎓 Обучение новичка</b><small>Повторите подсказки о создании фильма, съёмках, премьере и развитии студии.</small></div><button class="btn" id="replayGuideBtn">Пройти гайд</button></div></div><div class="settings-reset"><small>НОВАЯ ИГРА</small><h3>Начать сначала</h3><p>Полный рестарт этой студии: деньги вернутся к стартовым $3 000 000, удалятся все фильмы, платформы, актёры, сотрудники, покупки, жетоны, достижения и статистика. Вход в аккаунт и имя студии останутся прежними.</p><button class="btn danger-btn" id="openResetConfirm">↻ Сбросить и начать заново</button></div><div class="wizard-actions"><span></span><button class="btn" id="closeSettings">Готово</button></div>`);
 $('closeSettings').onclick=closeModal;
 $('replayGuideBtn').onclick=()=>{closeModal();startNewbieGuide(0)};
 $('openResetConfirm').onclick=()=>confirmRestart();
}
const newbieGuideSteps=[
 {icon:'🎬',kicker:'ДОБРО ПОЖАЛОВАТЬ В ИНДУСТРИЮ',title:'Теперь вы — владелец киностудии',text:'Ваша цель — придумывать фильмы, собирать команду, выпускать премьеры и превращать небольшую студию в известную кинокомпанию.',points:[['🏢','Ваша студия','Название и уровень компании отображаются в меню. Чем успешнее проекты, тем быстрее растёт репутация.'],['💰','Стартовый капитал','$3 000 000 — ваши первые деньги. Тратьте их с умом: каждый фильм требует бюджета.']],tip:'Не пытайтесь открыть всё сразу. Первый фильм — лучший способ познакомиться с игрой.'},
 {icon:'🧭',kicker:'ЗНАКОМСТВО С ИНТЕРФЕЙСОМ',title:'Главная страница — ваш штаб',text:'На странице «Обзор» собрана важная информация о студии: баланс, репутация, текущие проекты и новости киноиндустрии.',points:[['📊','Статистика','Следите за деньгами, количеством премьер, репутацией и размером команды.'],['💬','Менеджер','Заглядывайте к Алисе: она сообщает о съёмках, запросах сотрудников и предложениях.']],tip:'Кнопка «Фильмы» в боковом меню показывает все ваши проекты и их текущий статус.'},
 {icon:'📝',kicker:'ВАШ ПЕРВЫЙ ПРОЕКТ',title:'Создайте фильм за два шага',text:'Нажмите «＋ Новый фильм». Сначала придумайте название, выберите жанр и напишите сюжет. Не знаете, с чего начать? В конструкторе есть генератор идеи.',points:[['✍️','Идея фильма','Название и сюжет задают основу. Игра подготовит три ключевые сцены автоматически.'],['🎥','Производство','На втором шаге выберите бюджет, стратегию, аудиторию и финал. Затем нажмите «Запустить съёмки».']],tip:'Для первого проекта подойдёт «Дебютный» бюджет за $250 000: он быстрее и позволяет освоиться.'},
 {icon:'🌟',kicker:'АКТЁРЫ И КОМАНДА',title:'Подберите людей для своей истории',text:'В разделе «Кастинг» можно посмотреть актёров, сравнить мастерство и популярность и подписать контракт. В «Сотрудниках» нанимают специалистов.',points:[['🎭','Актёры','Популярные актёры могут привлечь больше зрителей, а мастерство влияет на качество фильма.'],['👥','Сотрудники','Режиссёры, сценаристы и другие специалисты помогают развивать производство.']],tip:'Это необязательный этап для первого фильма: начните с доступной команды и расширяйте её позже.'},
 {icon:'🍿',kicker:'СЪЁМКИ И ПРЕМЬЕРА',title:'Дождитесь окончания производства',text:'После запуска фильм появится в списке проектов. Следите за полосой прогресса и оставшимся временем. Когда съёмки завершатся, откройте карточку фильма.',points:[['⏱️','Производство','Длительность зависит от выбранного масштаба: дебютный проект быстрее, блокбастер дольше.'],['🎟️','Премьера','Когда фильм готов, нажмите кнопку выпуска в прокат. Результат повлияет на деньги, опыт и репутацию.']],tip:'После премьеры загляните в карточку фильма: там будут доступны его результаты.'},
 {icon:'🚀',kicker:'РАЗВИТИЕ СТУДИИ',title:'Растите и открывайте новые возможности',text:'Когда появятся первые доходы, развивайте студию постепенно. Улучшения, задания и новые сотрудники помогут сделать следующие проекты успешнее.',points:[['🏢','Студия и магазин','Покупайте улучшения, когда понимаете, какая часть производства нуждается в развитии.'],['🏆','Задания и цели','Выполняйте игровые задачи, получайте жетоны и повышайте уровень компании.']],tip:'Готовы? Начните с небольшого фильма — дальше индустрия будет открываться постепенно.'}
];
function startNewbieGuide(step=0){
 const index=Math.max(0,Math.min(newbieGuideSteps.length-1,Number(step)||0)),item=newbieGuideSteps[index],last=index===newbieGuideSteps.length-1;
 state.tutorialCompleted=false;save();newbieGuideActive=true;$('closeModal').hidden=true;
 openModal(`<div class="newbie-guide"><div class="newbie-guide-top"><span>🎓 ПУТЬ НОВИЧКА</span><b>ШАГ ${index+1} ИЗ ${newbieGuideSteps.length}</b></div><div class="newbie-guide-progress"><i style="width:${((index+1)/newbieGuideSteps.length)*100}%"></i></div><div class="newbie-guide-hero"><div class="newbie-guide-icon">${item.icon}</div><div><small>${item.kicker}</small><h2>${item.title}</h2><p>${item.text}</p></div></div><div class="newbie-guide-points">${item.points.map(([icon,title,body])=>`<div class="newbie-guide-point"><span>${icon}</span><div><b>${title}</b><p>${body}</p></div></div>`).join('')}</div><div class="newbie-guide-tip"><b>💡 Совет новичку</b><p>${item.tip}</p></div><div class="newbie-guide-actions"><button class="link" id="newbieGuideSkip">Пропустить обучение</button><div>${index>0?'<button class="btn" id="newbieGuideBack">← Назад</button>':''}<button class="btn gold" id="newbieGuideNext">${last?'🎬 Создать первый фильм':'Далее →'}</button></div></div></div>`);
 $('newbieGuideSkip').onclick=()=>finishNewbieGuide(false);
 $('newbieGuideBack')?.addEventListener('click',()=>startNewbieGuide(index-1));
 $('newbieGuideNext').onclick=()=>last?finishNewbieGuide(true):startNewbieGuide(index+1);
}
function finishNewbieGuide(launchFilm=false){
 newbieGuideActive=false;$('closeModal').hidden=false;state.tutorialCompleted=true;save();$('modalBg').classList.remove('show');
 if(launchFilm){nav('films');createFilm();}else toast('Обучение завершено. Удачи с вашей первой премьерой!','MOVIE STUDIO','🎬');
}

function confirmRestart(){
 openModal(`<small class="eyebrow">ПОДТВЕРЖДЕНИЕ</small><h2>Начать игру заново?</h2><p>Баланс станет $3 000 000, уровень и репутация вернутся к начальным значениям. Все фильмы, заявки, платформы, сотрудники, покупки, жетоны, задания и история будут удалены. Пароль и название аккаунта сохранятся.</p><div class="wizard-actions"><button class="btn" id="cancelRestart">Отмена</button><button class="btn danger-btn" id="confirmRestartBtn">Да, начать сначала</button></div>`);
 $('cancelRestart').onclick=openSettings;
 $('confirmRestartBtn').onclick=restartStudio;
}
function restartStudio(){
 const profile=typeof savedProfile!=='undefined'&&savedProfile?savedProfile:bootProfile||{};
 const fresh=defaults();
 fresh.name=(profile.studio||state.name||'NOVA PICTURES').toUpperCase();
 fresh.news=[fresh.name+' открыла двери. Индустрия ждёт вашу первую премьеру.'];
 fresh.playerName=profile.name||state.playerName||'Продюсер';
 fresh.profileId=ensurePlayerId(profile.profileId||state.profileId);
 fresh.accountCreatedAt=Date.now();fresh.nextAwardAt=Date.now()+WEEK_MS;fresh.dayStartedAt=Date.now();
 fresh.adventLastClaimDay=0;fresh.adventLastClaimAt=0;fresh.adventTotalClaims=0;fresh.adventClaimed=[];fresh.adventHistory=[];fresh.adventStreak=0;fresh.day=1;fresh.tokens=0;
 fresh.tutorialCompleted=false;state=fresh;normalizeState();seedSocialFeed();seedRealFilmPosts();
 try{localStorage.removeItem('movieStudioDraftTimer')}catch(e){}
 save();closeModal();nav('dashboard');render();toast('Новая игра началась. Ваша киностудия снова с чистого листа.','MOVIE STUDIO','🎬');setTimeout(()=>startNewbieGuide(0),180);
}

function nav(page){if(page==='awards'&&!(state.activeCeremony&&state.activeCeremony.status==='live'))return;document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===page));document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===page));let names={dashboard:'Обзор студии',films:'Фильмы и проекты',casting:'Кастинг',crew:'Команда студии',studio:'Студия и магазин',awards:'Премия «Северная звезда»',premium:'Клуб студии',social:'КАДР',team:'Команда',advent:'Адвент-календарь',tasks:'Задания студии',manager:'Менеджер студии'};const dynamic=document.querySelector('.nav[data-page="'+page+'"]');$('pageTitle').textContent=names[page]||(dynamic?dynamic.textContent.trim():'MOVIE STUDIO');render()}
function makePool(){if(!state.castPool.length)state.castPool=Array.from({length:45},()=>({id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),skill:Math.floor(45+Math.random()*48),pop:Math.floor(20+Math.random()*80),fee:Math.floor(80000+Math.random()*320000),exp:Math.floor(1+Math.random()*25),type:pick(['Киноактёр','Театральный актёр','Актёр сериалов','Каскадёр']),country:pick(['Россия','США','Великобритания','Франция','Канада']),award:Math.random()<.22?'Номинант кинопремии':'Без наград',age:Math.floor(22+Math.random()*34),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин','Торонто','Лос-Анджелес']),languages:pick(['Русский, английский','Русский, французский','Английский, немецкий','Русский, английский, испанский']),filmography:Array.from({length:3+Math.floor(Math.random()*4)},()=>pick(filmography)),bio:pick(['Известен выразительной актёрской игрой и работой в крупных драматических проектах.','Начинал карьеру в театре, затем перешёл в кино и сериалы.','Специализируется на жанровом кино и сложных характерных ролях.','Участвовал в независимых проектах и нескольких популярных сериалах.']),awardsList:pick(['Премия зрительских симпатий','Номинация за лучшую роль','Фестивальный диплом','Пока без крупных наград'])}));if(!state.crewPool.length)state.crewPool=roles.map((r,i)=>({id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),role:r,skill:Math.floor(40+Math.random()*55),salary:Math.floor(10000+Math.random()*23000),exp:Math.floor(2+Math.random()*24),age:Math.floor(23+Math.random()*32),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин']),previous:pick(['Мосфильм','Киностудия Горького','Northlight Films','Silver Screen','Независимые проекты']),specialty:pick(['Драматическое кино','Коммерческие проекты','Сериалы и мини-сериалы','Большие постановки'])}))}
function stats(){let released=state.films.filter(f=>f.status==='released').length;$('stats').innerHTML=[['💰','Баланс',money(state.cash),'Капитал студии'],['🎬','Фильмы выпущены',released,'Премьеры в прокате'],['⭐','Репутация',state.rep+'/100','Доверие зрителей'],['👥','Команда',state.crew.length+state.cast.length,'Сотрудники и актёры']].map(x=>`<div class="stat"><div class="stat-top"><span>${x[1]}</span><span class="stat-icon">${x[0]}</span></div><strong>${x[2]}</strong><em>${x[3]}</em></div>`).join('')}
function render(){ensureCrewCandidates();ensureActorCandidates();save();stats();$('dayLabel').textContent='ДЕНЬ '+state.day+' · 09:00';syncAwardNavigation();syncPlatformNavigation();renderPlatformChannels();updateDayTimer();if($('ticketPrice')){$('ticketPrice').value=state.ticketPrice;$('ticketPriceLabel').textContent=money(state.ticketPrice)}$('studioName').textContent=state.name;if(!state.profileId)state.profileId=allocatePlayerId();rememberPlayerId(state.profileId);if($('profileId'))$('profileId').textContent='MS-'+String(state.profileId).replace(/^MS-/i,'');if($('sidePlayerId'))$('sidePlayerId').textContent='MS-'+String(state.profileId).replace(/^MS-/i,'');$('tokenCount').textContent=state.tokens||0;if($('sideTokens'))$('sideTokens').textContent='🪙 '+(state.tokens||0)+' жетонов';$('levelBig').textContent=state.level;$('xpLabel').textContent=state.xp+' / '+(state.level*100)+' XP';$('xpBar').style.width=(state.xp/(state.level*100)*100)+'%';
$('dashProjects').innerHTML=state.films.filter(f=>f.status==='shooting').length?state.films.filter(f=>f.status==='shooting').map(f=>`<div class="mini-project"><div><b>${esc(f.title)}</b><small>${f.genre} · осталось ${f.daysLeft} мин.</small><div class="bar"><i style="width:${f.progress}%"></i></div></div><span class="badge">${f.progress}%</span></div>`).join(''):'<div class="empty">Пока нет фильмов в производстве. Запустите свой первый проект!</div>';
const activePage=document.querySelector('.page.active')?.id;document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===activePage));
renderNews();
$('competitors').innerHTML=state.competitors.map(c=>`<div class="competitor"><b>${c.name}</b><small>Мощь: ${c.power}/100</small><small>Капитал: ${money(c.cash)}</small></div>`).join('');
$('filmList').innerHTML=state.films.length?state.films.slice().reverse().map(filmCard).join(''):'<div class="panel empty">У вас пока нет проектов. Создайте фильм и начните строить свою кинематографическую империю.</div>';
let pool=state.castPool.slice(),q=($('castSearch')?.value||'').toLowerCase(),sort=$('castSort')?.value||'popular';
    pool=pool.filter(a=>(a.name+' '+(a.type||'')+' '+(a.country||'')).toLowerCase().includes(q));
    pool.sort((a,b)=>sort==='skill'?b.skill-a.skill:sort==='cheap'?a.fee-b.fee:b.pop-a.pop);
    $('castList').innerHTML=pool.map(a=>`<div class="person-card actor-card"><div class="person-top"><div class="person-avatar actor-avatar">${a.name[0]}</div><div><b>${esc(a.name)}</b><small>${esc(a.type||'Киноактёр')} · ${esc(a.country||'Международный')}</small></div></div><div class="actor-tags"><span>⭐ ${a.pop}/100 популярность</span><span>🎭 ${a.skill}/100 мастерство</span></div><p>Опыт: ${a.exp} лет · ${esc(a.award||'Без наград')}</p><div class="person-meta"><span>Контракт</span><b class="price">${money(a.fee)}</b></div><button class="btn" data-audition-actor="${a.id}">🎭 Проверить мастерство</button><button class="btn" data-actor-profile="${a.id}">Полное досье актёра</button><button class="btn gold" data-hire-actor="${a.id}">Подписать контракт</button>${a.auditionScore!=null?`<small class="audition-result">Проба: ${a.auditionScore}/100 · ${esc(a.auditionLabel||"Оценено")}</small>`:""}</div>`).join('')||'<div class="empty">Ничего не найдено. Измените поиск или обновите кандидатов.</div>';
    $('signedCast').innerHTML=state.cast.map(a=>`<div class="person-card"><div class="person-top"><div class="person-avatar">${a.name[0]}</div><div><b>${esc(a.name)}</b><small>${esc(a.type||'Актёр')} · ${esc(a.country||'')}</small></div></div><p>Популярность ${a.pop}/100 · Мастерство ${a.skill}/100</p><div class="badge">Контракт подписан</div><button class="btn" data-audition-actor="${a.id}">🎭 Повторить экранную пробу</button><button class="btn" data-actor-profile="${a.id}">Полное досье</button>${a.auditionScore!=null?`<small class="audition-result">Проба: ${a.auditionScore}/100 · ${esc(a.auditionLabel||"Оценено")}</small>`:""}</div>`).join('')||'<div class="empty">Вы пока не подписали контракты с актёрами.</div>';
    const crewFilter=$('crewRoleFilter');if(crewFilter&&crewFilter.options.length<roles.length+1){crewFilter.innerHTML='<option value="all">Все профессии</option>'+roles.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join('');crewFilter.value='Режиссёр';}const crewRoleFilter=crewFilter?.value||'Режиссёр';const visibleCrewCandidates=state.crewPool.filter(c=>crewRoleFilter==='all'||c.role===crewRoleFilter);$('crewList').innerHTML=state.crew.map(c=>`<div class="person-card"><div class="person-top"><div class="person-avatar">${c.icon||'👤'}</div><div><b>${esc(c.name)}</b><small>${c.role}</small></div></div><p>Профессионализм: ${c.skill}/100 · Настроение ${c.mood||70}/100</p><div class="person-meta"><span>Зарплата в день</span><b class="price">${money(c.salary)}</b></div><button class="btn" data-crew-profile="${c.id}">Анкета сотрудника</button></div>`).join('')+visibleCrewCandidates.map(c=>`<div class="person-card"><div class="person-top"><div class="person-avatar">＋</div><div><b>${esc(c.name)}</b><small>${c.role} · кандидат</small></div></div><p>Профессионализм: ${c.skill}/100</p><div class="person-meta"><span>Зарплата в день</span><b class="price">${money(c.salary)}</b></div><button class="btn" data-crew-profile="${c.id}">Анкета специалиста</button><button class="btn gold" data-hire-crew-id="${c.id}">Нанять</button></div>`).join('');
$('releaseList').innerHTML=state.films.filter(f=>f.status==='released').length?state.films.filter(f=>f.status==='released').map(f=>`<div class="film-card"><div class="film-title"><div><h3>${esc(f.title)}</h3><small>${f.genre} · День премьеры ${f.releaseDay}</small></div><span class="badge">В прокате</span></div><p class="film-desc">Зрители: ${f.viewers.toLocaleString('ru-RU')} · Оценка: ⭐ ${f.rating}/10</p><div class="person-meta"><span>Сборы</span><b class="price">${money(f.revenue)}</b></div><div class="person-meta"><span>Прибыль</span><b class="${f.profit>=0?'positive':'negative'}">${money(f.profit)}</b></div></div>`).join(''):'<div class="panel empty">Пока нет выпущенных фильмов. Завершите съёмки, чтобы отправить фильм в прокат.</div>';
if($('teamSummary'))$('teamSummary').innerHTML=`<div class="stat"><strong>${state.cast.length}</strong><em>Актёров</em></div><div class="stat"><strong>${state.crew.length}</strong><em>Специалистов</em></div><div class="stat"><strong>${state.awards.length}</strong><em>Наград студии</em></div>`;
if($('teamActors'))$('teamActors').innerHTML=state.cast.map(a=>`<div class="person-card"><div class="person-top"><div class="person-avatar">${esc(a.name[0])}</div><div><b>${esc(a.name)}</b><small>Актёр · мастерство ${a.skill}/100</small></div></div><p>Популярность ${a.pop||50}/100 · ${a.exp||1} лет опыта · Настроение ${a.mood||70}/100</p><button class="btn gold" data-team-bonus="${a.id}" data-team-kind="actor">🏅 Выдать премию</button></div>`).join('')||'<div class="panel empty">Пока нет актёров в команде. Найдите таланты в разделе «Кастинг».</div>';
if($('teamCrew'))$('teamCrew').innerHTML=state.crew.map(c=>`<div class="person-card"><div class="person-top"><div class="person-avatar">${c.icon||'👤'}</div><div><b>${esc(c.name)}</b><small>${esc(c.role)} · мастерство ${c.skill}/100</small></div></div><p>Зарплата: ${money(c.salary||0)} в день</p><button class="btn gold" data-team-bonus="${c.id}" data-team-kind="crew">🏅 Выдать премию</button></div>`).join('')||'<div class="panel empty">Наймите режиссёра, монтажёра, оператора и других специалистов.</div>';
$('shopList').innerHTML=shop.map(s=>{let owned=state.owned.includes(s.id);return `<div class="shop-card"><div class="shop-icon">${s.icon}</div><h3>${s.name}</h3><p>${s.desc}</p><div class="person-meta"><span>${owned?'Уже приобретено':'Стоимость'}</span><b class="price">${owned?'Куплено':money(s.price)}</b></div><button class="btn ${owned?'':'gold'}" data-buy="${s.id}" ${owned?'disabled':''}>${owned?'Приобретено':'Купить'}</button></div>`}).join('');
$('financeStats').innerHTML=[['Текущий баланс',money(state.cash)],['Доходы всего',money(state.transactions.filter(t=>t.amount>0).reduce((a,t)=>a+t.amount,0))],['Расходы всего',money(-state.transactions.filter(t=>t.amount<0).reduce((a,t)=>a+t.amount,0))],['Выпущено фильмов',state.films.filter(f=>f.status==='released').length]].map(x=>`<div class="stat"><div class="stat-top">${x[0]}</div><strong>${x[1]}</strong></div>`).join('');
let vals=state.history.slice(-12),max=Math.max(...vals,1);$('moneyChart').innerHTML=vals.map((v,i)=>`<div class="chart-col" style="height:${Math.max(5,v/max*100)}%"><span>${i+1}</span></div>`).join('');
$('transactions').innerHTML=state.transactions.slice(0,12).map(t=>`<div class="tx"><span>${esc(t.label)} <small> · День ${t.day}</small></span><b class="${t.amount>=0?'positive':'negative'}">${t.amount>=0?'+':''}${money(t.amount)}</b></div>`).join('');
$('premiumList').innerHTML=premiumItems.map(it=>{let owned=state.premiumOwned.includes(it.id);return `<div class="shop-card premium-card"><div class="shop-icon">${it.icon}</div><h3>${it.name}</h3><p>${it.desc}</p><div class="person-meta"><span>${owned?'Уже открыто':'Цена'}</span><b class="price">${owned?'Получено':it.cost+' жет.'}</b></div><button class="btn ${owned?'':'gold'}" data-premium-buy="${it.id}" ${owned?'disabled':''}>${owned?'Открыто':'Обменять жетоны'}</button></div>`}).join('');
if($('platformList'))$('platformList').innerHTML=platforms.map(p=>`<div class="shop-card"><div class="shop-icon">${p.icon}</div><h3>${p.name}</h3><p>${p.desc}</p><div class="person-meta"><span>Требуемая оценка</span><b>${p.min}/10</b></div></div>`).join('');
if($('platformOffers'))$('platformOffers').innerHTML=state.platformOffers.length?state.platformOffers.slice().reverse().map(o=>{let left=Math.max(0,Math.ceil(((o.dueAt||0)-Date.now())/1000));let label=o.status==='pending'?'Ответ через '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):o.status==='accepted'?'Принято · канал открыт':'Отказ · можно выбрать другую площадку';return `<div class="platform-offer-row"><div><b>${esc(o.platform)}</b><small>${esc(o.title)} · ${label}</small></div><b class="platform-offer-state ${o.status}">${o.status==='pending'?'⏳':o.status==='accepted'?'✓':'↻'}</b></div>`}).join(''):'<div class="panel empty">Вы ещё не отправляли фильмы на платформы.</div>';
renderManagerMessages();
$('payrollList').innerHTML=[...state.cast.map(a=>({...a,role:'Актёр'})),...state.crew].filter(p=>!p.nextPayAt||p.nextPayAt<=Date.now()).map(p=>`<div class="payroll-row"><div><b>${esc(p.name)}</b><small>${esc(p.role||'Сотрудник')} · запрос зарплаты</small></div><div class="payroll-actions"><button class="btn" data-raise-person="${p.id}">+10%</button><button class="btn gold" data-pay-person="${p.id}">Выдать зарплату · ${money(p.salary||p.fee||0)}</button></div></div>`).join('')||'<div class="empty">Все выплаты выданы. Новые запросы появятся примерно через 24 часа.</div>';
$('socialStats').innerHTML=`<div class="stat"><span>Подписчики</span><strong>${state.socialFollowers.toLocaleString('ru-RU')}</strong><em>подписчики КАДР</em></div><div class="stat"><span>Публикации</span><strong>${state.socialPosts.length}</strong><em>всего постов</em></div><div class="stat"><span>Охват</span><strong>${Math.floor(state.socialFollowers*(1+state.rep/100)).toLocaleString('ru-RU')}</strong><em>потенциальная аудитория</em></div>`;
let visiblePosts=state.socialPosts.slice().sort((a,b)=>(b.time||0)-(a.time||0));if(socialFilter==='actors')visiblePosts=visiblePosts.filter(p=>/акт[её]р|актрис/i.test(p.role||''));else if(socialFilter==='directors')visiblePosts=visiblePosts.filter(p=>/режисс[её]р/i.test(p.role||''));else if(socialFilter==='crew')visiblePosts=visiblePosts.filter(p=>!/акт[её]р|актрис|режисс[её]р/i.test(p.role||''));$('socialFeed').innerHTML=visiblePosts.map(p=>`<article class="social-post panel"><div class="post-head"><span class="social-avatar">${esc(p.avatar||'🎬')}</span><div><b>${esc(p.author||state.name)}</b><small>@${esc(p.handle||'studiopage')} · ${esc(p.role||'Киноиндустрия')} · ${new Date(p.time||Date.now()).toLocaleString('ru-RU')}</small></div><span class="post-follow">${p.verified?'✦ В эфире':'КАДР'}</span></div>${p.photo?`<img class="post-media" src="${p.photo}" alt="Публикация о ${esc(p.movieTitle||'кино')}" loading="lazy">`:''}${p.movieTitle?`<div class="movie-source"><b>${esc(p.movieTitle)} · ${esc(p.movieYear||'')}</b><a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer">Фото: ${esc(p.imageSource||'источник')}</a></div>`:''}<p>${esc(p.text)}</p><div class="post-stats">❤️ ${p.likes||0} · 👁 ${(p.views||0).toLocaleString('ru-RU')} просмотров · ${(p.comments||[]).length} комментариев</div><div class="post-actions"><button class="post-action ${p.liked?'liked':''}" data-like-post="${p.id}">${p.liked?'♥ Вам нравится':'♡ Нравится'}</button><button class="post-action" data-focus-comment="${p.id}">💬 Комментировать</button></div><div class="post-comments">${(p.comments||[]).slice(-3).map(cm=>`<p><b>${esc(cm.name)}:</b> ${esc(cm.text)}</p>`).join('')}<div class="comment-entry"><input data-comment-input="${p.id}" placeholder="Оставить комментарий…"><button class="comment-send" data-comment-post="${p.id}">Отправить</button></div></div></article>`).join('')||'<div class="panel empty">Лента пока пуста.</div>';
const adventWait=Math.max(0,DAY_DURATION_MS-(Date.now()-(state.adventLastClaimAt||0))),claimedToday=adventWait>0,adventCount=state.adventTotalClaims??state.adventHistory.length,adventDay=(adventCount%24)+1,adventCycle=Math.floor(adventCount/24)+1;
const cycleHistory=state.adventHistory.filter(h=>(h.cycle||Math.floor((h.step-1)/24)+1)===adventCycle);
const claimedSteps=new Map(cycleHistory.map(h=>[h.step,h]));
$('adventStreak').textContent='СЕРИЯ · '+(state.adventStreak||0)+' ДНЕЙ';
$('adventCycleLabel').textContent='КАЛЕНДАРЬ · '+adventDay+'/24 · ЦИКЛ '+adventCycle;
const adventIcons=['🎬','💎','❄️','💰','⭐','🎭','🎁','🎟️','📸','🎧','🎨','🧣','🎥','🍿','🚀','🪄','🎼','🏆','📽️','🧤','🕯️','🎀','🌟','🎄'];
$('adventGrid').innerHTML=Array.from({length:24},(_,i)=>{let n=i+1,entry=claimedSteps.get(n),active=n===adventDay&&!claimedToday,expired=n<adventDay&&!entry,future=n>adventDay;return `<button type="button" class="advent-door ${entry?'claimed':''} ${active?'today':''} ${expired?'expired':''}" ${active?'data-advent-claim':''} ${active?'':'disabled'} aria-label="День ${n}: ${entry?'подарок получен':active?'открыть подарок':expired?'день прошёл':'ещё закрыто'}"><span>${entry?'✓':adventIcons[i]}</span><b>${String(n).padStart(2,'0')}</b><small>${entry?'Получено':active?'Открыть':expired?'Пропущено':future?'Закрыто':'Сегодня'}</small></button>`}).join('');
const todaysGift=state.adventHistory[state.adventHistory.length-1]||null;
const waitH=Math.floor(adventWait/3600000),waitM=Math.floor(adventWait%3600000/60000);$('adventToday').innerHTML=claimedToday?`<div class="advent-claimed"><span>🎁</span><div><b>Подарок уже открыт</b><p>${esc(todaysGift?.reward||'Награда добавлена в бюджет студии.')} · Следующее окошко откроется через ${waitH} ч ${waitM} мин реального времени.</p></div><strong>✓</strong></div>`:`<div class="advent-reward-copy"><small>ПОДАРОК ${adventDay} · ОКОШКО ${adventDay} ИЗ 24</small><h3>Ваш зимний подарок ждёт</h3><p>Подарок доступен прямо сейчас. После открытия следующий появится ровно через 24 часа.</p></div>`;
const taskDefs=[['post','Опубликовать пост',1,3],['film','Выпустить фильм',1,5],['likes','Набрать 100 лайков',100,4],['ad','Подписать рекламный контракт',1,4],['hire','Подписать актёра',1,3],['social','Набрать 500 просмотров поста',500,3],['crew','Нанять сотрудника',1,3],['release2','Выпустить второй фильм',2,6],['followers','Набрать 300 подписчиков',300,5],['awards','Получить награду в эфире «КИНОВОЛНЫ»',1,8]];
$('taskList').innerHTML=taskDefs.map(([id,title,goal,reward])=>{let done=(state.taskProgress[id]||0)>=goal;return `<div class="shop-card task-card"><div class="shop-icon">${done?'✅':'🧩'}</div><h3>${title}</h3><p>Прогресс: ${Math.min(goal,state.taskProgress[id]||0)} / ${goal}</p><div class="person-meta"><span>Награда</span><b class="price">${reward} жет.</b></div><button class="btn ${done?'':'gold'}" data-task-claim="${id}" ${done?'disabled':''}>${done?'Выполнено':'Забрать после выполнения'}</button></div>`}).join('');
renderAwards();renderTrailerHub();renderCareerGoals();
}
function acceptedPlatformsForFilm(filmId){
 const names=state.platformOffers.filter(o=>o.filmId===filmId&&o.status==='accepted').map(o=>o.platform);
 state.platformChannels.forEach(ch=>{if((ch.films||[]).some(item=>Number(item.filmId)===Number(filmId)))names.push(ch.platform)});
 return [...new Set(names.filter(Boolean))];
}
function filmCard(f){
 let status=f.status==='shooting'?'Съёмки':f.status==='ready'?'Готов к премьере':'Выпущен';
 const accepted=acceptedPlatformsForFilm(f.id);
 const pending=state.platformOffers.some(o=>o.filmId===f.id&&o.status==='pending');
 const platformAction=f.status!=='released'?'':accepted.length
  ?`<p class="film-desc platform-accepted-note">✓ Фильм уже принят на платформу: ${accepted.map(esc).join(', ')}.</p>`
  :pending
   ?'<p class="countdown">Заявка на платформу рассматривается. Алиса сообщит о решении.</p>'
   :`${f.platformReadyAt>Date.now()?`<p class="countdown">Окно кинопроката: ${Math.ceil((f.platformReadyAt-Date.now())/1000)} сек.</p>`:'<p class="countdown">Можно отправлять заявку на платформу.</p>'}<button class="btn" data-submit-platform="${f.id}" ${f.platformReadyAt>Date.now()?'disabled':''}>📺 Отправить заявку</button>`;
 return `<div class="film-card">${f.preview?`<div class="film-preview" style="background-image:url('${f.preview}')"></div>`:''}<div class="film-title"><div><h3>${esc(f.title)}</h3><small>${f.genre} · Бюджет ${money(f.budget)}${f.productionDirection?' · '+esc(f.productionDirection):''}</small></div><span class="badge">${status}</span></div><p class="film-desc">Режиссёр: ${esc(f.director)} · Актёры: ${f.actors.length?f.actors.map(esc).join(', '):'не указаны'}</p>${f.targetAudience||f.endingStyle?`<p class="film-desc">Аудитория: ${esc(f.targetAudience||'широкая')} · Финал: ${esc(f.endingStyle||'не выбран')}</p>`:''}${f.status==='shooting'?`<div class="bar"><i style="width:${f.progress}%"></i></div><p class="film-desc">Производство: ${f.progress}% · Осталось минут: ${f.daysLeft}</p>`:''}${f.status==='ready'?'<p class="film-desc">Фильм готов! Запустите премьеру и узнайте кассовые сборы.</p>':''}${f.synopsis?`<p class="film-desc">${esc(f.synopsis)}</p>`:''}${f.scriptScore||f.editScore?`<p class="film-desc">Сценарий ${f.scriptScore||2}/10 · монтаж ${f.editScore||2}/10 · сцен ${(f.scenes||[]).length}</p>`:''}${f.status==='released'?`<p class="film-desc">Зрители: ${f.viewers.toLocaleString('ru-RU')} · Оценка: ${f.rating}/10 · Сборы: ${money(f.revenue)}</p>`:''}<div class="film-actions">${f.status==='ready'?`<button class="btn gold" data-release="${f.id}">🎟 Выпустить в прокат</button>`:''}${f.status==='shooting'?'<p class="film-desc">Съёмки идут по игровому расписанию.</p>':''}${platformAction}${f.status==='released'?`<button class="btn" data-watch-film="${f.id}">▶ Смотреть фильм</button>`:''}${f.status==='ready'?`<button class="btn" data-create-trailer="${f.id}">🎞 Создать трейлер</button>`:''}<button class="btn" data-film-detail="${f.id}">Подробнее</button></div></div>`;
}

function createTrailer(id){
 const f=state.films.find(x=>x.id===id);if(!f||f.status!=='ready')return toast('Трейлер можно создать для фильма, готового к премьере.');
 const existing=state.trailerCampaigns.find(x=>x.filmId===id);if(existing)return toast('Для этого фильма трейлер уже создан.','Трейлер','🎞️');
 openModal(`<small class="eyebrow">MARKETING · TRAILER STUDIO</small><h2>Выпуск трейлера</h2><p class="modal-note">Создайте рекламную кампанию, чтобы собрать аудиторию до выхода фильма.</p><div class="field"><label>Слоган трейлера</label><input id="trailerTagline" maxlength="90" placeholder="Например: этой зимой всё изменится"></div><div class="field"><label>Формат трейлера</label><select id="trailerFormat"><option value="short">Тизер · 30 секунд</option><option value="full">Большой трейлер · 90 секунд</option><option value="premiere">Финальный трейлер · 2 минуты</option></select></div><div class="field"><label>Бюджет продвижения</label><select id="trailerBudget"><option value="50000">$50 000 · Стартовый охват</option><option value="150000">$150 000 · Широкая аудитория</option><option value="350000">$350 000 · Национальная кампания</option><option value="700000">$700 000 · Мировая кампания</option></select></div><button class="btn gold" id="publishTrailer">🎬 Выпустить трейлер и начать кампанию</button>`);
 $('publishTrailer').onclick=()=>{
  const tagline=$('trailerTagline').value.trim()||'Скоро на больших экранах';
  const format=$('trailerFormat').value,budget=+$('trailerBudget').value;
  if(!spend(budget,'Продвижение трейлера: '+f.title))return;
  const base={short:1800,full:4500,premiere:8000}[format],reach=Math.floor(base*(1+state.rep/100)*(1+state.socialFollowers/5000));
  const campaign={id:Date.now(),filmId:id,title:f.title,tagline,format,budget,startedAt:Date.now(),endsAt:Date.now()+10*60*1000,viewers:0,target:reach,waitlist:0,status:'live',lastTick:Date.now()};
  state.trailerCampaigns.push(campaign);
  const post={id:'trailer-'+campaign.id,author:state.name,handle:'studio_'+state.name.toLowerCase().replace(/[^a-z0-9а-я]+/gi,'_'),role:'Киностудия',avatar:'🎞️',text:'🎬 Вышел трейлер фильма «'+f.title+'»! '+tagline+' Уже сейчас можно добавить премьеру в список ожидания.',likes:Math.floor(reach*.08),views:reach,time:Date.now(),photo:f.preview||pick(newsPhotos),movieTitle:f.title,comments:[{name:'MovieFan',text:'Уже жду премьеру! 🔥'},{name:'КиноМан',text:'Когда выйдет фильм?'}],verified:true,liked:false};
  state.socialPosts.push(post);state.socialFollowers+=Math.floor(reach*.025);state.taskProgress.trailer=(state.taskProgress.trailer||0)+1;
  news('Вышел трейлер «'+f.title+'»! Зрители начали ждать премьеру.');
  managerNotice('Трейлер «'+f.title+'» опубликован. Я слежу за просмотрами и списком ожидания.','🎞️');
  closeModal();render();toast('Трейлер опубликован! Кампания продлится 10 минут.','Промокампания','🚀');
 };
}
function tickTrailerCampaigns(){
 let changed=false,now=Date.now();
 state.trailerCampaigns.filter(c=>c.status==='live').forEach(c=>{
  const elapsed=Math.max(0,now-(c.lastTick||c.startedAt)),fraction=Math.min(1,elapsed/(10*60*1000));
  const before=c.viewers||0,desired=Math.floor(c.target*fraction),delta=Math.max(0,desired-before);
  if(delta){c.viewers=desired;c.waitlist=Math.floor(c.viewers*.18);c.lastTick=now;changed=true}
  if(now>=c.endsAt){c.status='complete';c.viewers=c.target;c.waitlist=Math.floor(c.target*.18);const f=state.films.find(x=>x.id===c.filmId);if(f){f.trailerViews=c.viewers;f.waitlist=c.waitlist}managerNotice('Кампания трейлера «'+c.title+'» завершена: '+c.viewers.toLocaleString('ru-RU')+' просмотров, '+c.waitlist.toLocaleString('ru-RU')+' зрителей ждут фильм.','📈');changed=true}
 });
 if(changed){save();renderTrailerHub()}
}
function renderTrailerHub(){
 const el=$('trailerHub');if(!el)return;
 const items=state.films.map(f=>({film:f,campaign:state.trailerCampaigns.find(c=>c.filmId===f.id)})).filter(x=>x.campaign||x.film.status==='ready');
 el.innerHTML=items.map(({film:f,campaign:c})=>c?`<div class="panel trailer-card"><small>🎞 ТРЕЙЛЕР · ${c.status==='live'?'КАМПАНИЯ ИДЁТ':'КАМПАНИЯ ЗАВЕРШЕНА'}</small><h3>${esc(f.title)}</h3><p>${esc(c.tagline)}</p><div class="trailer-metrics"><div><b>${(c.viewers||0).toLocaleString('ru-RU')}</b><small>просмотров</small></div><div><b>${(c.waitlist||0).toLocaleString('ru-RU')}</b><small>ждут премьеру</small></div></div><div class="bar"><i style="width:${Math.min(100,(c.viewers/c.target)*100)}%"></i></div><p class="film-desc">${c.status==='live'?'Продвижение завершится через '+Math.max(0,Math.ceil((c.endsAt-Date.now())/1000))+' сек.':'Аудитория собрана. Выпускайте фильм в прокат!'}</p></div>`:`<div class="panel trailer-card"><small>ГОТОВ К ПРОДВИЖЕНИЮ</small><h3>${esc(f.title)}</h3><p>Создайте трейлер и соберите зрителей до премьеры.</p><button class="btn gold" data-create-trailer="${f.id}">🎬 Создать трейлер</button></div>`).join('')||'<div class="panel empty">Сначала завершите съёмки фильма — затем здесь появится студия трейлеров.</div>';
}
const careerMilestones=[
 {id:'first_trailer',title:'Первый трейлер',desc:'Выпустите трейлер любого фильма.',goal:1,reward:5,metric:()=>state.trailerCampaigns.length},
 {id:'audience_10k',title:'Первые 10 000 зрителей',desc:'Соберите просмотры трейлеров.',goal:10000,reward:8,metric:()=>state.trailerCampaigns.reduce((n,c)=>n+(c.viewers||0),0)},
 {id:'first_premiere',title:'Первая премьера',desc:'Выпустите первый фильм в прокат.',goal:1,reward:10,metric:()=>state.films.filter(f=>f.status==='released').length},
 {id:'platform_deal',title:'Выход на платформу',desc:'Добейтесь одобрения хотя бы одной площадки.',goal:1,reward:15,metric:()=>state.platformOffers.filter(o=>o.status==='accepted').length},
 {id:'global_studio',title:'Крупная киностудия',desc:'Достигните 50 000 подписчиков.',goal:50000,reward:25,metric:()=>state.socialFollowers}
];
function renderCareerGoals(){
 const el=$('careerGoals');if(!el)return;
 el.innerHTML=careerMilestones.map(g=>{const val=g.metric(),done=val>=g.goal,claimed=state.careerClaims.includes(g.id);return `<div class="panel goal-card"><small>КАРЬЕРНАЯ ЦЕЛЬ</small><h3>${g.title}</h3><p>${g.desc}</p><div class="bar"><i style="width:${Math.min(100,val/g.goal*100)}%"></i></div><div class="goal-meta"><span>${Math.min(g.goal,val).toLocaleString('ru-RU')} / ${g.goal.toLocaleString('ru-RU')}</span><b>🏅 ${g.reward} жет.</b></div><button class="btn ${done&&!claimed?'gold':''}" data-career-claim="${g.id}" ${!done||claimed?'disabled':''}>${claimed?'Награда получена':done?'Забрать награду':'Продолжить путь'}</button></div>`}).join('');
}
function claimCareerGoal(id){
 const g=careerMilestones.find(x=>x.id===id);if(!g||state.careerClaims.includes(id)||g.metric()<g.goal)return;
 state.careerClaims.push(id);state.tokens=(state.tokens||0)+g.reward;xp(50);render();toast('Получено '+g.reward+' жетонов и 50 XP!','Цель выполнена','🏆');
}
function tickPlatformOffers(){
 let changed=false,now=Date.now();
 state.platformOffers.filter(o=>o.status==='pending'&&(o.dueAt||0)<=now).forEach(o=>{
  const f=state.films.find(x=>x.id===o.filmId),p=platforms.find(x=>x.name===o.platform);
  const promo=state.trailerCampaigns.find(c=>c.filmId===o.filmId),audienceBoost=promo?Math.min(.10,(promo.viewers||0)/180000):0;
  const craft=((f?.scriptScore||2)+(f?.editScore||2)-4)*.018;
  const chance=f&&p?clamp(.27+(f.rating-p.min)*.055+state.rep*.0025+audienceBoost+craft,.08,.82):.1;
  o.status=Math.random()<chance?'accepted':'rejected';o.resolvedAt=now;o.acceptanceChance=chance;
  if(o.status==='accepted'&&f){
   const advance=Math.max(15000,Math.min(300000,Math.floor((f.budget||250000)*(.045+(f.rating||5)*.003))));
   earn(advance,'Лицензионный аванс '+o.platform+': '+o.title);
   let channel=state.platformChannels.find(c=>c.platform===o.platform);
   if(!channel){channel={id:'platform-'+Date.now()+'-'+Math.floor(Math.random()*9999),platform:o.platform,icon:p?.icon||'📺',joinedAt:now,films:[]};state.platformChannels.push(channel)}
   if(!channel.films.some(x=>x.filmId===f.id)){
    const launchViews=Math.max(0,Math.floor((f.viewers||0)*(.006+Math.random()*.009)));
    channel.films.push({filmId:f.id,title:f.title,views:launchViews,likes:Math.floor(launchViews*(.025+Math.random()*.025)),rating:clamp(Number((f.rating+(Math.random()-.5)*.5).toFixed(1)),1,10),revenue:0,earnedCents:0,advance,lastTick:now,ratePerView:.012+Math.random()*.026,viralUntilAt:0,viralEvents:0,history:[launchViews],watchHours:0,lastGrowth:0,genre:f.genre});
   }
   news(o.platform+' одобрила фильм «'+o.title+'»!');managerNotice('Отличная новость! '+o.platform+' ПРИНЯЛА фильм «'+o.title+'». Лицензионный аванс '+money(advance)+' уже зачислен. Теперь у фильма есть отдельная страница '+o.platform+'.','📺');
  }else{
   news(o.platform+' отклонила заявку фильма «'+o.title+'».');managerNotice(o.platform+' отказала фильму «'+o.title+'». Не сдаёмся — отправь заявку на другую платформу. Я сообщу ответ через минуту.','📩');
  }
  changed=true;
 });
 if(changed){save();render()}
}
function tickPlatformChannels(){
 let changed=false,now=Date.now();
 state.platformChannels.forEach(ch=>{
  ch.films.forEach(item=>{
   const f=state.films.find(x=>x.id===item.filmId);if(!f)return;
   item.ratePerView=item.ratePerView||.018;if(item.earnedCents==null)item.earnedCents=0;item.history=Array.isArray(item.history)?item.history:[item.views||0];
   const quality=Number(f.rating)||5;
   const trailer=state.trailerCampaigns.find(c=>c.filmId===f.id);
   const demand=(state.socialFollowers/8000)+(f.actorPop||10)/120+(trailer?(trailer.viewers||0)/50000:0)+Math.max(0,quality-5)*.18;
   const baseline=clamp(.65+demand*.55,.6,12);
   let added=Math.max(0,Math.round(baseline*(.25+Math.random()*1.25)));
   const viralChance=.0025+Math.min(.006,(state.socialFollowers/1000000))+(quality>=9?.002:0);
   if(!item.viralUntilAt&&Math.random()<viralChance){item.viralUntilAt=now+90000+Math.floor(Math.random()*90000);item.viralEvents=(item.viralEvents||0)+1;news('В '+ch.platform+' обсуждают фильм «'+item.title+'»: начинается всплеск просмотров!');managerNotice('Похоже, «'+item.title+'» начали активно обсуждать на '+ch.platform+'. Посмотрим, удержится ли интерес зрителей.','🔥')}
   if(item.viralUntilAt>now)added=Math.max(added,Math.floor((baseline+2)*(5+Math.random()*13)));
   else if(item.viralUntilAt&&item.viralUntilAt<=now){item.viralUntilAt=0;}
   if(added>0){
    item.views=(item.views||0)+added;item.lastGrowth=added;
    const likeRate=clamp(.018+quality*.004+(Math.random()-.5)*.025,.008,.09);item.likes=(item.likes||0)+Math.max(0,Math.round(added*likeRate));
    item.watchHours=(item.watchHours||0)+added*(.65+Math.random()*.35)/60;
    const previousRating=Number(item.rating||quality),ratingShift=(Math.random()-.51)*(.025+added/3000);
    item.rating=clamp(Number((previousRating+ratingShift).toFixed(2)),1,10);
    item.ratingTrend=item.rating>previousRating?'up':item.rating<previousRating?'down':'steady';
    item.earnedCents+=Math.round(added*item.ratePerView*100);const payout=Math.floor(item.earnedCents/100);
    if(payout>0){item.earnedCents-=payout*100;item.revenue=(item.revenue||0)+payout;earn(payout,'Роялти за просмотры на '+ch.platform+': '+item.title)}
   }else item.lastGrowth=0;
   item.history.push(item.views||0);item.history=item.history.slice(-24);item.lastTick=now;changed=true;
  });
 });
 if(changed){renderPlatformChannels();save()}
}
function syncPlatformNavigation(){
 const navBox=$('dynamicPlatformNav'),mount=$('platformPagesMount');
 const channels=state.platformChannels.filter(c=>c.films&&c.films.length);
 if(navBox){navBox.hidden=!channels.length;const navHtml=channels.map(ch=>{const idx=platformNames.indexOf(ch.platform);const pageId='platform-view-'+(idx>=0?idx:ch.id.replace(/[^a-z0-9_-]/gi,''));return `<button class="nav platform-nav" data-page="${pageId}"><i>${esc(ch.icon||'📺')}</i>${esc(ch.platform)}</button>`}).join('');if(navBox.dataset.signature!==navHtml){navBox.innerHTML=navHtml;navBox.dataset.signature=navHtml}}
 if(mount){const existing=new Set([...mount.querySelectorAll('.platform-page')].map(e=>e.id));const wanted=new Set(channels.map(ch=>{const idx=platformNames.indexOf(ch.platform);return 'platform-view-'+(idx>=0?idx:ch.id.replace(/[^a-z0-9_-]/gi,''))}));channels.forEach(ch=>{const idx=platformNames.indexOf(ch.platform);const pageId='platform-view-'+(idx>=0?idx:ch.id.replace(/[^a-z0-9_-]/gi,''));if(!document.getElementById(pageId)){const sec=document.createElement('section');sec.className='page platform-page';sec.id=pageId;mount.appendChild(sec)}});existing.forEach(id=>{if(!wanted.has(id))document.getElementById(id)?.remove()})}
}
function renderPlatformChannels(){
 const mount=$('platformPagesMount');if(!mount)return;
 const channels=state.platformChannels.filter(c=>c.films&&c.films.length);
 channels.forEach(ch=>{
  const idx=platformNames.indexOf(ch.platform),pageId='platform-view-'+(idx>=0?idx:ch.id.replace(/[^a-z0-9_-]/gi,'')),el=$(pageId);if(!el)return;
  const totalViews=ch.films.reduce((n,x)=>n+(x.views||0),0);
  const totalLikes=ch.films.reduce((n,x)=>n+(x.likes||0),0);
  const totalRoyalties=ch.films.reduce((n,x)=>n+(x.revenue||0),0);
  const filmCards=ch.films.map(item=>{
   const f=state.films.find(x=>x.id===item.filmId)||{},viral=item.viralUntilAt>Date.now(),views=item.views||0,growth=item.lastGrowth||0;
   const bars=(item.history||[]).slice(-28);
   return `<article class="streaming-film">
    <div class="streaming-film-art">${f.preview?`<img src="${esc(f.preview)}" alt="Постер фильма ${esc(item.title)}">`:`<span>${esc(ch.icon||'🎬')}</span><small>ПРОЕКТ СТУДИИ</small>`}</div>
    <div class="streaming-film-body">
     <div class="streaming-film-title"><div><small>ФИЛЬМ В БИБЛИОТЕКЕ</small><h3>${esc(item.title)}</h3><span>${esc(item.genre||f.genre||'Кино')} · Добавлен ${new Date(ch.joinedAt||Date.now()).toLocaleDateString('ru-RU')}</span></div><span class="live-pill">● В КАТАЛОГЕ</span></div>
     <div class="streaming-metrics"><div><b>${views.toLocaleString('ru-RU')}</b><small>просмотры</small><em>${growth?'+':''}${growth.toLocaleString('ru-RU')} за 10 сек.</em></div><div><b>${(item.likes||0).toLocaleString('ru-RU')}</b><small>лайки</small><em>доля аудитории ${views?((item.likes||0)/views*100).toFixed(1):'0.0'}%</em></div><div><b>${Number(item.rating||0).toFixed(2)}/10 ${item.ratingTrend==='up'?'↑':item.ratingTrend==='down'?'↓':'→'}</b><small>рейтинг зрителей</small><em>${item.ratingTrend==='up'?'растёт':item.ratingTrend==='down'?'снижается':'стабильный'}</em></div><div><b>${money(item.revenue||0)}</b><small>роялти</small><em>аванс: ${money(item.advance||0)}</em></div></div>
     <div class="streaming-foot"><span>⏱ ${(item.watchHours||0).toFixed(1)} ч просмотра</span><span>${viral?'🔥 Вирусный интерес':'Органические просмотры'}</span><span>Обновлено: ${new Date(item.lastTick||Date.now()).toLocaleTimeString('ru-RU')}</span></div>
     <div class="streaming-chart" aria-label="Динамика просмотров">${bars.map((v,i,a)=>`<i style="height:${Math.max(7,Math.min(100,(v/Math.max(1,...a))*100))}%"></i>`).join('')}</div>
     <div class="streaming-film-actions"><button class="btn gold" data-watch-film="${item.filmId}">▶ Смотреть фильм</button><button class="btn" data-film-detail="${item.filmId}">Подробнее</button></div>
    </div>
   </article>`
  }).join('');
  const content=`
   <div class="platform-page-head panel">
    <div class="platform-head-main"><div class="platform-mark">${esc(ch.icon||'📺')}</div><div class="platform-head-copy"><small>ПАРТНЁРСКИЙ КАНАЛ · MOVIE STUDIO</small><h1>${esc(ch.platform)}</h1><p>Ваша библиотека фильмов на платформе. Следите за просмотрами, реакциями зрителей и доходом от лицензий.</p><div class="platform-head-tags"><span class="live-pill">● КАНАЛ ПОДКЛЮЧЁН</span><span class="platform-film-count">${ch.films.length} фильм${ch.films.length===1?'':'а'} в каталоге</span></div></div></div>
    <div class="platform-head-actions"><button class="btn gold" data-action="create-film">＋ Создать фильм</button><small>Новый проект можно запустить прямо отсюда</small></div>
   </div>
   <div class="section-head"><div><small>АНАЛИТИКА КАНАЛА</small><h2>Результаты платформы</h2></div><span class="platform-updated">Данные обновляются автоматически</span></div>
   <div class="platform-overview"><div class="stat"><small>ВСЕ ПРОСМОТРЫ</small><b>${totalViews.toLocaleString('ru-RU')}</b><span>по всем фильмам</span></div><div class="stat"><small>ВСЕ ЛАЙКИ</small><b>${totalLikes.toLocaleString('ru-RU')}</b><span>реакции аудитории</span></div><div class="stat"><small>РОЯЛТИ</small><b>${money(totalRoyalties)}</b><span>доход от просмотров</span></div><div class="stat"><small>ФИЛЬМОВ ПРИНЯТО</small><b>${ch.films.length}</b><span>в вашей библиотеке</span></div></div>
   <div class="section-head platform-library-head"><div><small>КАТАЛОГ</small><h2>Фильмы вашей студии</h2></div><button class="link" data-page="films">Все проекты →</button></div>
   <div class="streaming-film-list">${filmCards}</div>`;
  if(el.dataset.rendered!==content){el.innerHTML=content;el.dataset.rendered=content}
 });
}

function watchFilm(id){const f=state.films.find(x=>x.id===Number(id));if(!f)return toast('Фильм не найден');const player=f.videoUrl?`<video class="movie-player" controls playsinline preload="metadata" src="${f.videoUrl}"></video>`:`<div class="movie-screen"><div class="movie-screen-glow">▶</div><small>ПРЕДПРОСМОТР · ${esc(f.genre||'КИНО')}</small><h3>${esc(f.title)}</h3><p>${esc(f.synopsis||'Сюжет пока не добавлен.')}</p></div><div class="movie-storyboard">${(f.scenes||[]).length?(f.scenes||[]).map((sc,i)=>`<article><b>Сцена ${i+1} · ${esc(sc.title)}</b><small>${esc(sc.location||'')}</small><p>${esc(sc.moment||'')}</p></article>`).join(''):`<p class="modal-note">Пока нет списка сцен. Добавьте сценарий и готовый видеоролик при создании фильма, чтобы расширить предпросмотр.</p>`}`;openModal(`<small class="eyebrow">ПРОСМОТР · ${esc(f.status==='released'?'ВЫПУЩЕННЫЙ ФИЛЬМ':'РАБОЧИЙ МАТЕРИАЛ')}</small><h2>${esc(f.title)}</h2>${player}<p class="modal-note">${f.videoUrl?'Ваш загруженный видеоролик.':'Сейчас открыт текстовый предпросмотр проекта. Для просмотра готового видео добавьте MP4 или WebM при создании фильма.'}</p><button class="btn" id="closeFilmPlayer">Закрыть просмотр</button>`);$('closeFilmPlayer').onclick=closeModal}
function createFilm(){
 const directors=state.crew.filter(c=>c.role==='Режиссёр'),actors=state.cast;
 const recommended=actors.slice().sort((a,b)=>(b.skill+b.pop*.35)-(a.skill+a.pop*.35)).slice(0,Math.min(2,actors.length)).map(a=>a.id);
 const draft={title:pick(titles),synopsis:'',preview:'',video:'',genre:genres[0],budget:'250000',duration:'1',actorIds:recommended,script:'',lead:'',antagonist:'',ally:'',direction:'hit',audience:'general',ending:'twist'};
 let pendingUploads=[];
 const directions={
  hit:{name:'Зрительский хит',qualityBonus:0,audienceMultiplier:1.22,description:'Больше потенциальных зрителей и шанс на громкую премьеру.'},
  festival:{name:'Фестивальное кино',qualityBonus:1,audienceMultiplier:.92,description:'Ставка на качество истории и более высокую оценку критиков.'},
  spectacle:{name:'Большое зрелище',qualityBonus:.5,audienceMultiplier:1.12,description:'Зрелищная подача, которая помогает привлечь широкую аудиторию.'}
 };
 const audiences={
  general:{name:'Широкая аудитория',multiplier:1.08,qualityBonus:0,help:'Больше потенциальных зрителей.'},
  family:{name:'Семейный просмотр',multiplier:1.04,qualityBonus:.25,help:'Тёплый фильм для совместного просмотра.'},
  fans:{name:'Киноманы',multiplier:.94,qualityBonus:.8,help:'Меньше случайных зрителей, выше интерес критиков.'},
  young:{name:'Молодая аудитория',multiplier:1.12,qualityBonus:-.1,help:'Сильнее отклик в соцсетях.'}
 };
 const endings={
  twist:{name:'Неожиданный поворот',qualityBonus:.45,audienceMultiplier:1.04},
  emotional:{name:'Эмоциональная развязка',qualityBonus:.7,audienceMultiplier:1},
  hopeful:{name:'Светлый финал',qualityBonus:.2,audienceMultiplier:1.05}
 };
 const storyIdeas={
  'Боевик':['Команда получает последнее задание, но вскоре понимает, что заказчик скрыл главную часть правды.','Обычный курьер случайно становится единственным свидетелем крупного заговора и должен доставить важные документы.','После неудачной операции бывший напарник собирает команду, чтобы исправить старую ошибку.'],
  'Комедия':['Два совершенно разных человека вынуждены притвориться одной командой, чтобы выиграть необычный конкурс.','Небольшая ошибка в бронировании превращает спокойный отпуск в череду невероятных приключений.','Герой решает начать новую жизнь, но каждый его план заканчивается неожиданным и смешным поворотом.'],
  'Ужасы':['Новая семья переезжает в дом, где каждую ночь меняется одна деталь, которую никто кроме них не замечает.','Группа друзей находит старую видеозапись и решает выяснить, кто снимал её много лет назад.','В небольшом городе люди начинают получать письма с событиями следующего дня.'],
  'Фантастика':['Учёные получают сигнал из космоса, который оказывается посланием от человечества из далёкого будущего.','После сбоя экспериментальной системы один человек начинает видеть несколько вариантов ближайшего будущего.','На далёкой станции команда обнаруживает планету, которая меняется вместе с воспоминаниями исследователей.'],
  'Драма':['После долгой разлуки брат и сестра возвращаются в родной город, чтобы разобраться с семейной тайной.','Молодой музыкант получает шанс на большую сцену и должен решить, чем готов пожертвовать ради мечты.','Соседи, которые годами не разговаривали, объединяются ради спасения старого районного кинотеатра.'],
  'Приключения':['Трое друзей находят старую карту и отправляются в путешествие, которое меняет их планы на жизнь.','Исследователь получает загадочную посылку и отправляется на поиски места, которого нет ни на одной карте.','Команда отправляется восстановить заброшенную обсерваторию и неожиданно находит след неизвестной экспедиции.']
 };
 const autoSynopsis=(genre,title)=>{
  const idea=pick(storyIdeas[genre]||storyIdeas['Драма']);
  return `${idea} Фильм «${title}» — история о выборе, доверии и последствиях решений, где героям предстоит пройти путь до самого конца.`;
 };
 const autoScenes=(genre,title,synopsis)=>{
  const beats={
   'Боевик':[['Неожиданное задание','Штаб / город','Герой получает задачу и узнаёт, что времени почти не осталось.'],['План рушится','Улицы города','Первые союзники и противники меняют ход операции.'],['Последний выбор','Промышленная зона','Герой решает, что важнее: выполнить задание или спасти команду.']],
   'Комедия':[['Обычный день идёт не по плану','Квартира / город','Небольшая ошибка запускает череду забавных событий.'],['Неловкое совпадение','Публичное место','Герои пытаются исправить ситуацию, но только сильнее её запутывают.'],['Большой финал','Праздник / сцена','Все недоразумения раскрываются, а герои находят общий язык.']],
   'Ужасы':[['Первый странный знак','Старый дом','Герои замечают деталь, которую невозможно объяснить.'],['Тайна становится ближе','Закрытая комната','Они находят доказательство и понимают, что опасность рядом.'],['Ответ в темноте','Подвал / чердак','Героям приходится встретиться лицом к лицу со своим страхом.']],
   'Фантастика':[['Сигнал','Научная станция','Необычное открытие нарушает привычный порядок вещей.'],['Эксперимент','Лаборатория','Команда проверяет гипотезу и обнаруживает неожиданные последствия.'],['Новая реальность','Центр управления','Герой принимает решение, от которого зависит будущее.']],
   'Драма':[['Возвращение','Родной город','Герой встречается с прошлым и людьми, которых давно не видел.'],['Сложный разговор','Дом / вокзал','Скрытая правда меняет отношения между персонажами.'],['Примирение или выбор','Знакомое место','Герои решают, что возьмут с собой в новую жизнь.']],
   'Приключения':[['Карта','Дом / архив','Герои находят подсказку и решаются отправиться в путь.'],['Неожиданная остановка','Дорога / лес','Путешествие проверяет их смелость и умение работать вместе.'],['Главная находка','Затерянное место','Они находят ответ, но понимают, что настоящим сокровищем стала сама дорога.']]
  };
  return (beats[genre]||beats['Драма']).map((x,i)=>({id:Date.now()+i,title:x[0],location:x[1],moment:x[2]+' Основа истории: '+synopsis.slice(0,170)}));
 };
 const actorOptions=()=>actors.map(a=>`<label class="wizard-actor"><input type="checkbox" data-actor-id="${a.id}" ${draft.actorIds.includes(a.id)?'checked':''}><span><b>${esc(a.name)}</b><small>${esc(a.type||'Актёр')} · мастерство ${a.skill}/100 · популярность ${a.pop}/100</small></span></label>`).join('');
 const roleOptions='<option value="">Не назначен</option>'+actors.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('');
 const showStepOne=()=>{
  // Открываем модальное окно при первом запуске конструктора и при возврате на шаг 1.
  $('modalBg').classList.add('show');
  $('modalBody').innerHTML=`<small class="eyebrow">НОВЫЙ ФИЛЬМ · ШАГ 1 ИЗ 2</small><h2>Придумайте свою историю</h2><div class="step-progress"><i style="width:50%"></i></div><div class="field"><label>Название фильма</label><div class="wizard-title-row"><input id="fTitle" maxlength="60" placeholder="Например, Последний горизонт" value="${esc(draft.title)}"><button type="button" class="btn" id="randomFilmTitle" title="Предложить название">🎲</button></div><small class="modal-note">Придумайте своё название или выберите случайное.</small></div><div class="field"><label>Жанр фильма</label><select id="fGenre">${genres.map(g=>`<option value="${esc(g)}" ${g===draft.genre?'selected':''}>${g}</option>`).join('')}</select></div><div class="field"><label>Сюжет фильма <span class="optional-label">можно сгенерировать</span></label><textarea id="fSynopsis" rows="4" maxlength="600" placeholder="Кто главный герой? Чего он хочет? Что ему мешает?">${esc(draft.synopsis)}</textarea><div class="wizard-hint-row"><small class="modal-note">Не обязательно писать сценарий — игра сама подготовит три ключевые сцены.</small><button type="button" class="link" id="suggestFilmStory">✨ Придумать сюжет</button></div></div><div class="wizard-actions"><span class="wizard-step-note">1 / 2 · Идея и жанр</span><button class="btn gold" id="nextFilmStep">Выбрать производство →</button></div>`;
  $('randomFilmTitle').onclick=()=>{$('fTitle').value=pick(titles);draft.title=$('fTitle').value};
  $('suggestFilmStory').onclick=()=>{draft.genre=$('fGenre').value;draft.title=$('fTitle').value.trim()||pick(titles);$('fTitle').value=draft.title;draft.synopsis=autoSynopsis(draft.genre,draft.title);$('fSynopsis').value=draft.synopsis;toast('Готова новая идея сюжета. Её можно изменить!','Сценарная комната','✨')};
  $('nextFilmStep').onclick=()=>{draft.title=$('fTitle').value.trim();draft.genre=$('fGenre').value;draft.synopsis=$('fSynopsis').value.trim();if(!draft.title)return toast('Введите название фильма');if(!draft.synopsis)draft.synopsis=autoSynopsis(draft.genre,draft.title);showStepTwo()};
 };
 const collectStepTwo=()=>{
  if(!$('fAudience'))return;
  const preset=document.querySelector('input[name="filmPreset"]:checked')?.value||draft.budget+'|'+draft.duration;
  [draft.budget,draft.duration]=preset.split('|');
  draft.direction=document.querySelector('input[name="filmDirection"]:checked')?.value||draft.direction;
  draft.actorIds=[...document.querySelectorAll('[data-actor-id]:checked')].map(x=>Number(x.dataset.actorId));
  draft.audience=$('fAudience').value;draft.ending=$('fEnding').value;
  if($('fDirector'))draft.director=$('fDirector').value;
  if($('fScript'))draft.script=$('fScript').value;
  if($('fLead'))draft.lead=$('fLead').value;
  if($('fAntagonist'))draft.antagonist=$('fAntagonist').value;
  if($('fAlly'))draft.ally=$('fAlly').value;
 };
 const showStepTwo=()=>{
  const actorCount=actors.length;
  $('modalBody').innerHTML=`<small class="eyebrow">НОВЫЙ ФИЛЬМ · ШАГ 2 ИЗ 2</small><h2>Соберите свой кинопроект</h2><div class="step-progress"><i style="width:100%"></i></div><div class="wizard-summary"><b>🎬 ${esc(draft.title)} · ${esc(draft.genre)}</b><span>${esc(draft.synopsis)}</span></div>
   <div class="field"><label>Масштаб производства</label><div class="production-presets">
    <label class="production-preset"><input type="radio" name="filmPreset" value="250000|1" ${draft.budget==='250000'?'checked':''}><span><b>🎞 Дебютный</b><strong>$250 000</strong><small>1 минута · быстрый старт</small></span></label>
    <label class="production-preset"><input type="radio" name="filmPreset" value="600000|2" ${draft.budget==='600000'?'checked':''}><span><b>🎥 Стандарт</b><strong>$600 000</strong><small>2 минуты · баланс цены и качества</small></span></label>
    <label class="production-preset"><input type="radio" name="filmPreset" value="1200000|3" ${draft.budget==='1200000'?'checked':''}><span><b>🚀 Блокбастер</b><strong>$1 200 000</strong><small>3 минуты · масштабная постановка</small></span></label>
   </div></div>
   <div class="field"><label>Ваша стратегия</label><div class="direction-choices">
    <label class="direction-choice"><input type="radio" name="filmDirection" value="hit" ${draft.direction==='hit'?'checked':''}><span class="direction-icon">🎯</span><span class="direction-copy"><b>Зрительский хит</b><small>+22% к потенциальной аудитории</small><em>Больше шансов на кассовый успех</em></span></label>
    <label class="direction-choice"><input type="radio" name="filmDirection" value="festival" ${draft.direction==='festival'?'checked':''}><span class="direction-icon">🏆</span><span class="direction-copy"><b>Фестивальное кино</b><small>+1 к качеству фильма</small><em>Ставка на рейтинг и признание критиков</em></span></label>
    <label class="direction-choice"><input type="radio" name="filmDirection" value="spectacle" ${draft.direction==='spectacle'?'checked':''}><span class="direction-icon">💥</span><span class="direction-copy"><b>Большое зрелище</b><small>+0,5 к качеству и +12% к аудитории</small><em>Масштабные сцены и широкая премьера</em></span></label>
   </div><small class="modal-note">Стратегия меняет результат премьеры, а не только описание проекта.</small></div>
   <div class="form-grid"><div class="field"><label>Для кого снимаем?</label><select id="fAudience"><option value="general">Широкая аудитория</option><option value="family">Семейный просмотр</option><option value="fans">Киноманы и критики</option><option value="young">Молодая аудитория</option></select></div><div class="field"><label>Какой будет финал?</label><select id="fEnding"><option value="twist">Неожиданный поворот</option><option value="emotional">Эмоциональная развязка</option><option value="hopeful">Светлый финал</option></select></div></div>
   <div class="field"><div class="wizard-section-head"><label>Актёрский состав</label><span class="optional-label">необязательно</span></div>${actorCount?`<div class="wizard-actors">${actorOptions()}</div><small class="modal-note">Можно выбрать до нескольких актёров. Их мастерство и популярность повлияют на результат.</small>`:'<div class="wizard-empty">Пока нет подписанных актёров. Не страшно: для первого фильма подойдёт дебютный состав. Позже найдите звёзд в разделе «Кастинг».</div>'}</div>
   <details class="wizard-advanced"><summary>Дополнительные настройки <span>режиссёр, сценарий, роли, постер и видео — по желанию</span></summary><div class="wizard-advanced-body"><div class="field"><label>Режиссёр</label><select id="fDirector"><option value="">Штатный продюсер</option>${directors.map(d=>`<option value="${esc(d.name)}" ${d.name===draft.director?'selected':''}>${esc(d.name)}</option>`).join('')}</select></div><div class="field"><label>Сценарий и диалоги <span class="optional-label">необязательно</span></label><textarea id="fScript" rows="5" maxlength="10000" placeholder="СЦЕНА 1 — ИНТ. КВАРТИРА — НОЧЬ\n\nГЕРОЙ: Я знал, что этот день наступит…">${esc(draft.script)}</textarea><small class="modal-note">Даже без сценария игра подготовит три сцены из вашей идеи.</small></div><div class="role-grid"><div class="field"><label>Главный герой</label><select id="fLead">${roleOptions}</select></div><div class="field"><label>Антагонист</label><select id="fAntagonist">${roleOptions}</select></div><div class="field"><label>Союзник</label><select id="fAlly">${roleOptions}</select></div></div><div class="field"><label>Постер / обложка <span class="optional-label">до 700 КБ</span></label><input id="fPreview" type="file" accept="image/*"><small class="modal-note">Обложка появится на карточке фильма и в канале партнёра.</small></div><div class="field"><label>Готовое видео <span class="optional-label">MP4 / WebM до 1,5 МБ</span></label><input id="fVideo" type="file" accept="video/mp4,video/webm"><small class="modal-note">Прикреплённое видео можно будет посмотреть в карточке фильма.</small></div></div></details>
   <div class="wizard-launch-box"><div><b>Проект готов к запуску</b><small id="productionSummary">Съёмки начнутся сразу после подтверждения</small></div><span class="wizard-cost" id="wizardCost">$ 250 000</span></div>
   <div class="wizard-actions"><button class="btn" id="backFilmStep">← Назад</button><button class="btn gold" id="startFilm">🎬 Запустить съёмки</button></div><p class="modal-note wizard-footnote">После запуска бюджет спишется. Через 1–3 минуты фильм будет готов к премьере. Сценарий и видеоролик загружать необязательно.</p>`;
  $('fAudience').value=draft.audience;$('fEnding').value=draft.ending;
  if($('fDirector'))$('fDirector').value=draft.director;
  if($('fScript'))$('fScript').value=draft.script;
  if($('fLead'))$('fLead').value=draft.lead;
  if($('fAntagonist'))$('fAntagonist').value=draft.antagonist;
  if($('fAlly'))$('fAlly').value=draft.ally;
  const presetInputs=[...document.querySelectorAll('input[name="filmPreset"]')];
  const chosenPreset=presetInputs.find(x=>x.value===draft.budget+'|'+draft.duration)||presetInputs[0];if(chosenPreset)chosenPreset.checked=true;
  const updateSummary=()=>{
   const preset=document.querySelector('input[name="filmPreset"]:checked')?.value||'250000|1';
   const [budget,duration]=preset.split('|');draft.budget=budget;draft.duration=duration;
   draft.direction=document.querySelector('input[name="filmDirection"]:checked')?.value||draft.direction;
   $('wizardCost').textContent=money(+budget);
   $('productionSummary').textContent=`${directions[draft.direction].name} · съёмки ${duration} мин. · аудитория: ${audiences[$('fAudience').value].name.toLowerCase()}`;
  };
  presetInputs.forEach(input=>input.addEventListener('change',updateSummary));
  document.querySelectorAll('input[name="filmDirection"]').forEach(input=>input.addEventListener('change',updateSummary));
  $('fAudience').addEventListener('change',updateSummary);$('fEnding').addEventListener('change',updateSummary);
  updateSummary();
  $('backFilmStep').onclick=()=>{collectStepTwo();showStepOne()};
  if($('fPreview'))$('fPreview').onchange=e=>{
   const file=e.target.files?.[0];if(!file)return;
   if(!file.type.startsWith('image/')){toast('Выберите файл изображения');e.target.value='';return}
   if(file.size>700000){toast('Выберите изображение до 700 КБ');e.target.value='';return}
   const promise=new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>{draft.preview=String(reader.result||'');resolve(true)};reader.onerror=()=>{toast('Не удалось прочитать изображение');resolve(false)};reader.readAsDataURL(file)});pendingUploads.push(promise);
  };
  if($('fVideo'))$('fVideo').onchange=e=>{
   const file=e.target.files?.[0];if(!file)return;
   if(!/^video\/(mp4|webm)$/.test(file.type)){toast('Поддерживаются только MP4 и WebM');e.target.value='';return}
   if(file.size>1572864){toast('Видео слишком большое. Максимальный размер — 1,5 МБ');e.target.value='';return}
   const promise=new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>{draft.video=String(reader.result||'');resolve(true)};reader.onerror=()=>{toast('Не удалось прочитать видеофайл');resolve(false)};reader.readAsDataURL(file)});pendingUploads.push(promise);
  };
  $('startFilm').onclick=async()=>{
   collectStepTwo();
   const button=$('startFilm');if(button.disabled)return;
   button.disabled=true;button.textContent=pendingUploads.length?'Загружаю файлы…':'Запускаю…';
   if(pendingUploads.length){await Promise.all(pendingUploads);pendingUploads=[]}
   const title=draft.title.trim(),budget=Number(draft.budget);
   if(!title){button.disabled=false;button.textContent='🎬 Запустить съёмки';return toast('Вернитесь назад и введите название фильма')}
   if(!Number.isFinite(budget)||budget<=0){button.disabled=false;button.textContent='🎬 Запустить съёмки';return toast('Выберите бюджет производства')}
   if(!spend(budget,'Производство: '+title)){button.disabled=false;button.textContent='🎬 Запустить съёмки';return}
   const ids=[...new Set(draft.actorIds.map(Number).filter(Boolean).concat([draft.lead,draft.antagonist,draft.ally].map(Number).filter(Boolean)))];
   const selected=state.cast.filter(a=>ids.includes(a.id));
   const script=draft.script.trim(),synopsis=draft.synopsis.trim()||autoSynopsis(draft.genre,title);
   const words=script.split(/\s+/).filter(Boolean).length;
   const sceneParts=script.split(/(?=^\s*СЦЕНА\s*\d+)/gmi).filter(x=>x.trim());
   const dialogue=(script.match(/^[А-ЯЁA-ZА-ЯЁ][А-ЯЁA-ZА-ЯЁ\s-]{1,24}:/gm)||[]).length;
   const scenes=sceneParts.length?sceneParts.map((part,i)=>{const lines=part.trim().split('\n');const heading=lines.shift()||('Сцена '+(i+1));return{id:Date.now()+i,title:heading.replace(/^\s*СЦЕНА\s*\d*\s*[-—:]?/i,'').trim()||('Сцена '+(i+1)),location:'',moment:lines.join('\n').trim()}}):autoScenes(draft.genre,title,synopsis);
   const direction=directions[draft.direction]||directions.hit,audience=audiences[draft.audience]||audiences.general,ending=endings[draft.ending]||endings.twist;
   const duration=Math.max(1,Number(draft.duration)||1);
   const film={id:Date.now()+Math.floor(Math.random()*1000),title,synopsis,script,scriptScore:script?clamp(Math.round(2+Math.min(3,words/140)+Math.min(2,scenes.length*.45)+Math.min(2,dialogue*.25)),1,10):5,editScore:5,editStyle:'Автоматический монтаж',scenes,roles:{lead:draft.lead,antagonist:draft.antagonist,ally:draft.ally},preview:draft.preview,videoUrl:draft.video,genre:draft.genre,budget,director:draft.director||'Штатный продюсер',actors:selected.map(a=>a.name),actorSkill:selected.length?selected.reduce((sum,a)=>sum+a.skill,0)/selected.length:35,actorPop:selected.length?selected.reduce((sum,a)=>sum+a.pop,0)/selected.length:10,crewSkill:state.crew.length?state.crew.reduce((n,c)=>n+(c.skill||40),0)/state.crew.length:25,qualityBonus:direction.qualityBonus+audience.qualityBonus+ending.qualityBonus,audienceMultiplier:direction.audienceMultiplier*audience.multiplier*ending.audienceMultiplier,productionDirection:direction.name,targetAudience:audience.name,endingStyle:ending.name,daysTotal:duration,daysLeft:duration,productionMinutes:duration,productionStartedAt:Date.now(),productionEndsAt:Date.now()+duration*60000,progress:0,status:'shooting',created:state.day};
   state.films.push(film);
   state.taskProgress=state.taskProgress||{};state.taskProgress.created=(state.taskProgress.created||0)+1;
   news('Началось производство фильма «'+title+'». '+film.genre+' · '+direction.name+' · '+audience.name+'.');
   managerNotice('Проект «'+title+'» запущен! Я подготовила план из '+scenes.length+' ключевых сцен. Через '+duration+' мин. можно будет устроить премьеру.','🎬');
   closeModal();nav('films');toast('Фильм создан! Съёмки начались — следите за прогрессом в разделе «Фильмы».');
  };
 };
 showStepOne();
}
function release(id){
 let f=state.films.find(x=>x.id===id);if(!f||f.status!=='ready')return;
 let upgrades=state.owned.reduce((n,id)=>n+({stage:10,camera:8,vfx:(f.genre==='Фантастика'||f.genre==='Боевик'?15:0),wardrobe:5}[id]||0),0);
 const scriptBonus=((f.scriptScore||2)+(f.editScore||2)-4)*.12+Math.min(1.2,(f.scenes||[]).length*.12);
 let quality=clamp(Math.round(3+f.budget/650000+f.actorSkill/28+(f.crewSkill||25)/22+upgrades/11+state.rep/28+scriptBonus+(f.qualityBonus||0)+(Math.random()-.5)*2),1,10);
 let campaign=state.trailerCampaigns.find(c=>c.filmId===f.id),preAudience=campaign?Math.floor((campaign.waitlist||0)*.32):0;
 let organic=(1400+state.socialFollowers*4+f.actorPop*95+state.rep*110+f.budget/260)*(f.audienceMultiplier||1);
 let viewers=Math.floor((organic+preAudience)*(quality/6)*(.82+Math.random()*.38));
 let breakout=false;if(Math.random()<.018+(quality>=8?.012:0)){viewers=Math.floor(viewers*(2.2+Math.random()*4.2));breakout=true}
 let ticketPrice=Number(state.ticketPrice)||12,gross=Math.floor(viewers*ticketPrice),studioShare=Math.floor(gross*.43);
 if(state.pressBoost){studioShare=Math.floor(studioShare*(1+state.pressBoost/100));state.pressBoost=0}
 const marketingSpend=campaign?(campaign.budget||0):0;
 f.status='released';f.platformReadyAt=Date.now()+60*1000;f.releaseDay=state.day;f.viewers=viewers;f.rating=quality;f.boxOfficeGross=gross;f.studioShare=studioShare;f.revenue=gross;f.profit=studioShare-(f.budget||0)-marketingSpend;f.breakout=breakout;
 earn(studioShare,'Доля студии от проката: '+f.title);
 state.rep=clamp(state.rep+(quality>=8?5:quality>=6?2:-2)+(breakout?2:0),0,100);
 state.adContracts.filter(c=>c.filmId===f.id).forEach(c=>{f.revenue+=c.pay;f.profit+=c.pay;earn(c.pay,'Рекламное размещение: '+c.brand)});
 state.taskProgress.film=(state.taskProgress.film||0)+1;state.taskProgress.release2=state.taskProgress.film;xp(Math.floor(25+quality*5));state.tokens=(state.tokens||0)+Math.max(1,Math.floor(quality/3));
 news('Премьера «'+f.title+'»: '+viewers.toLocaleString('ru-RU')+' зрителей, оценка '+quality+'/10.'+(breakout?' Фильм неожиданно стал хитом!':''));render();toast('Премьера состоялась! Касса: '+money(gross)+', доля студии: '+money(studioShare)+(breakout?' · НЕОЖИДАННЫЙ ХИТ':''),'Кинопрокат','🎟️')
}
function advanceDay(){
 if(isAwardDayLocked()){updateDayTimer();return}
 state.day++;state.dayStartedAt=Date.now();let managerAlert=false;
 if(issueAwardInvite())managerAlert=true;
 if(Math.random()<.32)createAdRequest();
 

 state.competitors.forEach(c=>{c.cash+=Math.floor(10000+Math.random()*45000);if(Math.random()<.25)c.power=clamp(c.power+1,1,100)});
 state.history.push(state.cash);state.history=state.history.slice(-30);if(Math.random()<.32)randomEvent();render();if(!managerAlert)toast('Начался игровой день '+state.day);
}
function randomEvent(){let events=[()=>{let f=pick(state.films.filter(x=>x.status==='released'));if(!f)return false;let bonus=Math.floor(f.revenue*.18);f.revenue+=bonus;f.profit+=bonus;earn(bonus,'Вирусная популярность: '+f.title);news('Фильм «'+f.title+'» стал вирусным!');return true},()=>{state.rep=clamp(state.rep+3,0,100);news('Критики отметили работу вашей студии. Репутация +3.');return true},()=>{let loss=90000;if(state.cash<loss)return false;spend(loss,'Внеплановые расходы');news('На площадке возникла техническая проблема. Расходы: '+money(loss));return true},()=>{let bonus=180000;earn(bonus,'Партнёрское соглашение');news('Партнёры предложили выгодное сотрудничество: '+money(bonus));return true},()=>{state.rep=clamp(state.rep-2,0,100);news('Конкурент выпустил похожий проект. Репутация немного снизилась.');return true}];for(let i=0;i<events.length;i++){if(pick(events)())break}}
function refreshCast(){state.castPool=Array.from({length:45},()=>({id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),skill:Math.floor(40+Math.random()*58),pop:Math.floor(15+Math.random()*85),fee:Math.floor(65000+Math.random()*380000),exp:Math.floor(1+Math.random()*30),type:pick(['Киноактёр','Театральный актёр','Актёр сериалов','Каскадёр']),country:pick(['Россия','США','Великобритания','Франция','Канада']),award:Math.random()<.22?'Номинант кинопремии':'Без наград',age:Math.floor(22+Math.random()*34),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин','Торонто','Лос-Анджелес']),languages:pick(['Русский, английский','Русский, французский','Английский, немецкий','Русский, английский, испанский']),filmography:Array.from({length:3+Math.floor(Math.random()*4)},()=>pick(filmography)),bio:pick(['Известен выразительной актёрской игрой и работой в крупных драматических проектах.','Начинал карьеру в театре, затем перешёл в кино и сериалы.','Специализируется на жанровом кино и сложных характерных ролях.','Участвовал в независимых проектах и нескольких популярных сериалах.']),awardsList:pick(['Премия зрительских симпатий','Номинация за лучшую роль','Фестивальный диплом','Пока без крупных наград'])}));render();toast('Новые актёры доступны для контракта')}
const auditionScenes=[
 {title:'Сцена 1 · Трудное признание',prompt:'Герой должен признаться близкому человеку в серьёзной ошибке. Как сыграть момент?',answers:['Сразу повысить голос и подробно объяснить всё.','Сделать паузу, удержать взгляд и показать внутреннее напряжение.','Улыбнуться и перевести разговор на другую тему.'],correct:1,why:'Точная пауза и внутренняя реакция дают сцене достоверность.'},
 {title:'Сцена 2 · Неожиданная новость',prompt:'Персонаж получает новость, которая меняет его планы. Как показать первую реакцию?',answers:['Сначала сдержать эмоцию, затем дать ей постепенно проявиться.','Мгновенно перейти к сильному крику.','Не менять выражение лица и полностью замереть.'],correct:0,why:'Постепенное изменение эмоции помогает зрителю поверить персонажу.'},
 {title:'Сцена 3 · Игра без слов',prompt:'В кадре нет реплик: герой ждёт важного решения. На чём сосредоточиться?',answers:['На точном взгляде, дыхании и небольшом жесте.','На постоянных движениях, чтобы кадр не был скучным.','На прямом взгляде в камеру.'],correct:0,why:'В немой сцене работают взгляд, дыхание и контролируемая пластика.'}
];
let auditionSession=null;
function startAudition(id){const actor=state.castPool.find(x=>x.id===id)||state.cast.find(x=>x.id===id);if(!actor)return;auditionSession={actorId:id,answers:[],step:0};renderAuditionStep()}
function renderAuditionStep(){
 const s=auditionSession;if(!s)return;const actor=state.castPool.find(x=>x.id===s.actorId)||state.cast.find(x=>x.id===s.actorId);if(!actor)return closeModal();
 if(s.step>=auditionScenes.length){const correct=s.answers.filter((v,i)=>v===auditionScenes[i].correct).length,score=clamp(Math.round(actor.skill*.62+correct*12.7),0,100),label=score>=88?'Выдающаяся проба':score>=75?'Сильная проба':score>=60?'Перспективный кандидат':'Нужно больше репетиций';actor.auditionScore=score;actor.auditionLabel=label;actor.auditionAt=Date.now();const rec=score>=85?'Рекомендую предложить заметную роль.':score>=70?'Можно пригласить на повторную пробу под конкретный образ.':'Для сложной роли стоит рассмотреть других кандидатов.';openModal(`<small class="eyebrow">РЕЗУЛЬТАТ ЭКРАННОЙ ПРОБЫ</small><h2>${esc(actor.name)}</h2><div class="audition-score"><strong>${score}</strong><span>/100</span></div><h3>${label}</h3><p>${correct} из 3 режиссёрских задач выполнено верно.</p><p class="modal-note">${rec}</p><div class="modal-actions"><button class="btn" id="auditionClose">Закрыть</button><button class="btn gold" id="auditionHire">Перейти к контракту</button></div>`);$('auditionClose').onclick=closeModal;$('auditionHire').onclick=()=>{closeModal();if(state.castPool.some(x=>x.id===actor.id))hireActor(actor.id)};render();return}
 const q=auditionScenes[s.step];openModal(`<small class="eyebrow">ПРОБА · ${esc(actor.name)} · ЭТАП ${s.step+1}/3</small><h2>${q.title}</h2><p class="audition-prompt">${q.prompt}</p><div class="audition-options">${q.answers.map((a,i)=>`<button class="audition-option" data-audition-answer="${i}">${a}</button>`).join('')}</div><div class="broadcast-progress"><span style="width:${s.step/auditionScenes.length*100}%"></span></div><p class="modal-note">Представьте, что вы режиссёр на площадке. Выберите наиболее точное актёрское решение.</p>`);
}
function answerAudition(choice){if(!auditionSession)return;auditionSession.answers.push(choice);auditionSession.step++;renderAuditionStep()}
function actorProfile(id){let a=state.castPool.find(x=>x.id===id)||state.cast.find(x=>x.id===id);if(!a)return;let isSigned=state.cast.some(x=>x.id===id);openModal(`<small class="eyebrow">ЛИЧНОЕ ДЕЛО · АКТЁРСКОЕ АГЕНТСТВО</small><h2>${esc(a.name)}</h2><div class="profile-dossier"><div class="dossier-avatar">🎭</div><div><h3>${esc(a.type||'Киноактёр')}</h3><p>${esc(a.bio||'Профессиональный артист с опытом работы в кино и сериалах.')}</p><span class="badge">${isSigned?'В вашей студии':'Свободный агент'}</span></div></div><div class="dossier-grid"><div><small>ВОЗРАСТ</small><b>${a.age||Math.floor(22+Math.random()*25)} лет</b></div><div><small>ГОРОД</small><b>${esc(a.city||a.country||'Москва')}</b></div><div><small>ОПЫТ</small><b>${a.exp} лет</b></div><div><small>ЯЗЫКИ</small><b>${esc(a.languages||'Русский, английский')}</b></div><div><small>ПОПУЛЯРНОСТЬ</small><b>${a.pop}/100</b></div><div><small>МАСТЕРСТВО</small><b>${a.skill}/100</b></div><div><small>СТАВКА</small><b>${money(a.fee||a.salary||0)}</b></div><div><small>НАГРАДЫ</small><b>${esc(a.awardsList||a.award||'Без наград')}</b></div></div><h3>Избранная фильмография</h3><div class="profile-list">${(a.filmography||[pick(filmography),pick(filmography),pick(filmography)]).map((x,i)=>(i+1)+'. '+esc(x)).join('<br>')}</div><p class="modal-note">Фильмография и биография — вымышленные данные игрового персонажа.</p>${isSigned?'<button class="btn" id="profileClose">Закрыть</button>':'<button class="btn gold" id="profileHire">Подписать контракт</button>'}`);if($('profileHire'))$('profileHire').onclick=()=>{closeModal();hireActor(id)};if($('profileClose'))$('profileClose').onclick=closeModal}
function crewProfile(id){let c=state.crewPool.find(x=>x.id===id)||state.crew.find(x=>x.id===id);if(!c)return;openModal(`<small class="eyebrow">ДОСЬЕ СОТРУДНИКА</small><h2>${esc(c.name)}</h2><div class="profile-dossier"><div class="dossier-avatar">🎬</div><div><h3>${esc(c.role)}</h3><p>Специалист с опытом ${c.exp||5} лет. Основное направление: ${esc(c.specialty||'Производство кино')}.</p></div></div><div class="dossier-grid"><div><small>ОПЫТ</small><b>${c.exp||5} лет</b></div><div><small>ВОЗРАСТ</small><b>${c.age||29} лет</b></div><div><small>ГОРОД</small><b>${esc(c.city||'Москва')}</b></div><div><small>ПРЕДЫДУЩЕЕ МЕСТО</small><b>${esc(c.previous||'Независимые проекты')}</b></div><div><small>МАСТЕРСТВО</small><b>${c.skill}/100</b></div><div><small>ЗАРПЛАТА</small><b>${money(c.salary)}/день</b></div></div><p class="modal-note">Профиль — вымышленный игровой персонаж.</p><button class="btn" id="crewProfileClose">Закрыть</button>`);$('crewProfileClose').onclick=closeModal}
function createAdRequest(){
 const brand=pick(adCampaigns),req={id:Date.now()+Math.floor(Math.random()*1000),brand:brand.brand,pay:brand.pay,day:state.day,status:'pending'};
 state.adRequests.push(req);state.managerMessages.push({who:'manager',text:'Для студии есть рекламное предложение. Можно обсудить сумму, выбрать фильм и решить, подходят ли нам условия.',adRequestId:req.id});state.managerMessages=state.managerMessages.slice(-80);toast('Новое рекламное предложение у менеджера','Рекламный партнёр','📢');return req;
}
function openAdRequest(id){
 const req=state.adRequests.find(x=>x.id===id);if(!req||req.status!=='pending')return;
 const films=state.films.filter(f=>f.status==='ready'||f.status==='released'||f.status==='shooting');
 if(!films.length){openModal(`<small class="eyebrow">ПРЕДЛОЖЕНИЕ БРЕНДА</small><h2>${esc(req.brand)}</h2><p>Партнёр предлагает ${money(req.pay)}, но пока нет фильма, который можно включить в договор. Предложение можно отклонить или вернуться к нему после запуска проекта.</p><button class="btn" id="declineAdRequest">Отклонить предложение</button>`);$('declineAdRequest').onclick=()=>resolveAdRequest(req.id,false);return}
 openModal(`<small class="eyebrow">РЕКЛАМНОЕ ПРЕДЛОЖЕНИЕ · ДЕНЬ ${req.day}</small><h2>${esc(req.brand)}</h2><div class="manager-ad-summary"><span>Предлагают</span><b>${money(req.pay)}</b><small>Вы можете изменить сумму и предложить партнёру собственные условия.</small></div><div class="field"><label>Сумма, которую вы хотите получить ($)</label><input id="adAgreedAmount" type="number" min="1000" max="100000000" step="1000" value="${req.pay}"></div><div class="field"><label>Фильм для рекламной интеграции</label><select id="adChosenFilm">${films.map(f=>`<option value="${f.id}">${esc(f.title)} · ${f.status==='released'?'выпущен':f.status==='ready'?'готов':'съёмки'}</option>`).join('')}</select></div><div class="field"><label>Формат рекламы</label><select id="adChosenFormat"><option>Бренд в начальных титрах</option><option>Бренд в финальных титрах</option><option>Предмет бренда в кадре</option><option>Интеграция в сюжет</option><option>Рекламная вывеска в декорациях</option></select></div><p class="modal-note">Условия: бренд получит указанную интеграцию в выбранном фильме. При согласии деньги поступят в бюджет студии.</p><div class="modal-actions"><button class="btn" id="declineAdRequest">Нет, не соглашаюсь</button><button class="btn gold" id="acceptAdRequest">Да, принимаю условия</button></div>`);
 $('declineAdRequest').onclick=()=>resolveAdRequest(req.id,false);
 $('acceptAdRequest').onclick=()=>{const amount=Number($('adAgreedAmount').value),filmId=+$('adChosenFilm').value,format=$('adChosenFormat').value;if(!Number.isFinite(amount)||amount<1000||amount>100000000){toast('Укажите сумму от $1 000 до $100 000 000');return}const film=state.films.find(f=>f.id===filmId);if(!film)return;req.status='accepted';req.agreedAmount=Math.floor(amount);req.filmId=film.id;req.filmTitle=film.title;req.format=format;earn(req.agreedAmount,'Рекламный контракт: '+req.brand);state.adContracts.push({id:req.id,brand:req.brand,filmTitle:film.title,filmId:film.id,format,pay:req.agreedAmount,status:'active'});if(film.status==='released'){film.revenue=(film.revenue||0)+req.agreedAmount;film.profit=(film.profit||0)+req.agreedAmount}state.taskProgress.ad=(state.taskProgress.ad||0)+1;state.managerMessages.push({who:'manager',text:'Отлично! Я приняла ваши условия для '+req.brand+'. '+money(req.agreedAmount)+' зачислено в бюджет, интеграция добавлена в фильм «'+film.title+'».'});closeModal();news('Подписан рекламный договор '+req.brand+' для фильма «'+film.title+'».');render();toast('Вы приняли рекламное предложение. Деньги зачислены!','Алиса · менеджер','🤝')};
}
function resolveAdRequest(id,accepted){const req=state.adRequests.find(x=>x.id===id);if(!req||req.status!=='pending')return;req.status=accepted?'accepted':'declined';state.managerMessages.push({who:'manager',text:accepted?'Предложение принято. Я оформлю договор и внесу его в карточку фильма.':'Хорошо, я отклонила предложение '+req.brand+'. Никаких обязательств перед партнёром нет.'});closeModal();render();toast(accepted?'Предложение принято':'Вы отказались от рекламы','Алиса · менеджер',accepted?'🤝':'💬')}
function sendManager(){const input=$('managerInput');if(!input){toast('Поле чата не найдено');return}const t=(input.value||'').trim();if(!t)return;input.value='';try{sendManagerText(t)}catch(err){console.error(err);state.managerMessages.push({who:'manager',text:'Извини, сообщение обработалось с ошибкой. Попробуй спросить о балансе, зарплатах, фильмах или партнёрах.'});renderManagerMessages();save()}}
function sendManagerText(t){
  state.managerMessages.push({who:'me',text:t});let answer='',low=t.toLowerCase();
  if(low.includes('предлож')||low.includes('партнёр')){
    const pending=state.adRequests.some(x=>x.status==='pending');const req=pending?state.adRequests.find(x=>x.status==='pending'):createAdRequest();
    answer='Я нашла партнёра '+req.brand+'. Предлагаемая сумма — '+money(req.pay)+'. В сообщении выше появилось предложение: откройте его, выберите фильм, установите свою цену и решите, соглашаться ли на условия.';
  }else if(low.includes('доволь')||low.includes('актёр')){
    const team=[...state.cast,...state.crew];
    if(!team.length)answer='Пока в команде только базовый состав. Подпишите актёров и специалистов — я буду следить за настроением каждого.';
    else{team.forEach(p=>{p.mood=p.mood||Math.floor(75+Math.random()*20)});const avg=Math.round(team.reduce((n,p)=>n+p.mood,0)/team.length),happy=team.filter(p=>p.mood>=80).length,needs=team.filter(p=>p.mood<65);answer='Сейчас средняя удовлетворённость команды — '+avg+'/100. '+happy+' из '+team.length+' сотрудников довольны условиями. '+(needs.length?'Обрати внимание на '+needs.map(p=>p.name).slice(0,3).join(', ')+': им может понадобиться разговор или улучшение условий.':'Серьёзных жалоб нет, команда настроена позитивно.');}
  }else if(low.includes('новост')||low.includes('команд')){
    const shooting=state.films.filter(f=>f.status==='shooting'),ready=state.films.filter(f=>f.status==='ready'),person=pick([...state.cast,...state.crew]);
    answer=(shooting.length?'На площадке сейчас снимают '+shooting.map(f=>'«'+f.title+'»').join(', ')+'. ':'')+(ready.length?'К премьере готовы: '+ready.map(f=>'«'+f.title+'»').join(', ')+'. ':'')+(person?person.name+' передаёт, что команда работает в хорошем темпе. ':'В команде пока спокойно. ')+'Я буду сообщать тебе о важных изменениях.';
  }else if(low.includes('статус')||low.includes('проект')||low.includes('съём')){
    const active=state.films.filter(f=>f.status==='shooting'),ready=state.films.filter(f=>f.status==='ready'),released=state.films.filter(f=>f.status==='released');
    answer='По проектам: в производстве — '+active.length+', готовы к премьере — '+ready.length+', уже выпущено — '+released.length+'. '+(active.length?'Ближайший дедлайн: «'+active[0].title+'», осталось '+active[0].daysLeft+' игровых минут.':'Можно запустить новый фильм, чтобы загрузить съёмочную команду.');
  }else if(low.includes('зарплат')){const due=[...state.cast,...state.crew].filter(p=>!p.nextPayAt||p.nextPayAt<=Date.now());answer=due.length?'Сейчас ожидают зарплату: '+due.map(p=>p.name+' ('+money(p.salary||p.fee||0)+')').join(', ')+'. Я открыла для вас ведомость — нажмите «Выдать зарплату» напротив нужного сотрудника.':'На данный момент все выплаты актуальны. Я сообщу, когда кому-то потребуется зарплата.';}else if(low.includes('баланс')||low.includes('деньг')||low.includes('жетон'))answer='Баланс студии — '+money(state.cash)+', жетонов — '+(state.tokens||0)+'. Доходы от фильмов и лицензий я учитываю в журнале операций.';else if(low.includes('обуч')||low.includes('прокач')||low.includes('мастерств'))answer='Сейчас отдельное обучение отключено. Мастерство команды растёт благодаря опыту на съёмках, успешным проектам и хорошим условиям работы.';
  else if(low.includes('реклам')){const pending=state.adRequests.some(x=>x.status==='pending');const req=pending?state.adRequests.find(x=>x.status==='pending'):createAdRequest();answer='Предложение '+req.brand+' уже добавлено в чат выше. Там можно изменить сумму, выбрать фильм и принять или отклонить условия.';}
  else answer='Сообщение получила! Могу проверить настроение актёров, найти предложения партнёров, рассказать о съёмках и дать сводку по проектам. Выберите быструю тему над чатом или напишите свой вопрос.';
  state.managerMessages.push({who:'manager',text:answer});state.managerMessages=state.managerMessages.slice(-80);render();
}

function talkPerson(id,kind){let p=(kind==='actor'?[...state.cast,...state.castPool]:kind==='crew'?[...state.crew,...state.crewPool]:[...state.cast,...state.crew,...state.castPool,...state.crewPool]).find(x=>x.id===id);if(!p)return;const actor=state.cast.includes(p)||state.castPool.includes(p);let questions=actor?[
 ['Как ты готовишься к новой роли?',['Разбираю сценарий и мотивацию героя.','Хочу больше репетиций с режиссёром.','Мне нужна сложная роль, чтобы расти.']],
 ['Что думаешь о сценарии нашего фильма?',['История сильная, готов выкладываться.','Хочу обсудить характер своего героя.','Предлагаю добавить больше эмоциональных сцен.']],
 ['Как тебе условия на площадке?',['Всё отлично, команда поддерживает.','Нужно больше времени на отдых.','Нужна дополнительная актёрская подготовка.']]
 ]:[
 ['Как идут дела на твоём участке работы?',['Всё по графику, качество на уровне.','Нужно дополнительное оборудование.','Хочу согласовать больше времени на подготовку.']],
 ['Что улучшить в работе команды?',['Чётче планировать смены.','Добавить совместные репетиции.','Обновить рабочее оборудование.']],
 ['Какой проект тебе интереснее?',['Большой полнометражный фильм.','Сериал с несколькими сезонами.','Независимая авторская картина.']]
 ];let q=questions[Math.floor(Math.random()*questions.length)];openModal(`<div class="eyebrow">ЛИЧНАЯ ВСТРЕЧА · ${actor?'АКТЁР':'СОТРУДНИК'}</div><h2>${esc(p.name)}</h2><p>${esc(q[0])}</p><div class="choice-stack">${q[1].map((a,i)=>`<button class="btn staff-answer" data-answer="${i}">${esc(a)}</button>`).join('')}</div><p class="modal-note">Вы разговариваете напрямую. Ваш ответ влияет на доверие, настроение и мастерство.</p>`);document.querySelectorAll('.staff-answer').forEach(b=>b.onclick=()=>{let i=+b.dataset.answer;p.morale=clamp((p.morale||70)+(i===1?-1:7),0,100);p.mood=clamp((p.mood||70)+(i===1?0:5),0,100);p.trust=clamp((p.trust||50)+6,0,100);if(i===2)p.skill=clamp((p.skill||40)+1,0,100);p.lastTalkAt=Date.now();closeModal();news(p.name+' поговорил с вами напрямую: '+q[1][i]);render();toast('Разговор завершён. Отношения стали лучше.','Команда','💬')})}
function trainPerson(id,kind){let p=(kind==='actor'?state.cast:state.crew).find(x=>x.id===id);if(!p)return;if(p.lastTrainingAt&&Date.now()-p.lastTrainingAt<DAY_DURATION_MS){toast('Этот сотрудник уже проходил обучение. Следующее доступно через 24 часа.');return}let cost=50000+Math.floor((p.skill||40)*1200);if(!spend(cost,'Обучение: '+p.name))return;let gain=3+Math.floor(Math.random()*4);p.skill=clamp((p.skill||40)+gain,0,100);p.mood=clamp((p.mood||70)+5,0,100);p.trust=clamp((p.trust||50)+3,0,100);p.lastTrainingAt=Date.now();p.trainingCount=(p.trainingCount||0)+1;news(p.name+' прошёл обучение: мастерство +'+gain+'.');xp(20);render();toast(p.name+' стал профессиональнее на '+gain+' пунктов!','Обучение команды','📚')}

function payPerson(id){let p=state.cast.find(x=>x.id===id)||state.crew.find(x=>x.id===id);if(!p)return;const amount=Math.max(0,Math.floor(p.salary||p.fee||0));if(!amount){toast('Для сотрудника не задан размер зарплаты.');return}if(!spend(amount,'Зарплата: '+p.name))return;p.nextPayAt=Date.now()+DAY_DURATION_MS;p.payNoticeSent=false;p.lastSalaryPaidAt=Date.now();p.mood=clamp((p.mood||70)+3,0,100);p.morale=clamp((p.morale||70)+3,0,100);state.managerMessages.push({who:'manager',text:'Зарплата '+money(amount)+' для '+p.name+' выдана. Следующая выплата будет доступна через 24 часа.'});closeModal();render();toast('Зарплата выдана: '+p.name+' · '+money(amount),'Ведомость зарплат','💵')}

function signAd(id){let ad=adCampaigns.find(x=>x.id===id);if(!ad)return;let ready=state.films.filter(f=>f.status==='ready'||f.status==='released');if(!ready.length){toast('Сначала завершите хотя бы один фильм');return}openModal(`<small class="eyebrow">РЕКЛАМНЫЙ КОНТРАКТ</small><h2>${ad.name}</h2><div class="field"><label>Выберите фильм</label><select id="adFilm">${ready.map(f=>`<option value="${f.id}">${esc(f.title)}</option>`).join('')}</select></div><div class="field"><label>Формат размещения</label><select id="adFormat"><option>Баннер в начале фильма</option><option>Баннер в финальных титрах</option><option>Брендированный предмет в кадре</option><option>Рекламная вывеска в локации</option></select></div><div class="project-preview">📢</div><p class="modal-note">Гонорар: ${money(ad.pay)}. После подтверждения деньги поступят в бюджет студии.</p><button class="btn gold" id="confirmAd">Подписать контракт</button>`);$('confirmAd').onclick=()=>{let f=state.films.find(x=>x.id===+$('adFilm').value);if(!f)return;earn(ad.pay,'Рекламный контракт: '+ad.brand);state.taskProgress.ad=1;state.adContracts.push({id:Date.now(),brand:ad.brand,filmTitle:f.title,filmId:f.id,format:$('adFormat').value,pay:ad.pay,status:'active'});if(f.status==='released'){f.revenue=(f.revenue||0)+ad.pay;f.profit=(f.profit||0)+ad.pay}closeModal();news('Подписан рекламный контракт '+ad.brand+' для фильма «'+f.title+'».');render();toast('Реклама добавлена в фильм!')}}
function submitPlatform(id){
 let f=state.films.find(x=>x.id===id);
 if(!f||f.status!=='released'){toast('Сначала выпустите фильм в прокат');return}
 if(f.platformReadyAt&&Date.now()<f.platformReadyAt){toast('Сначала дождитесь окончания окна проката');return}
 if(state.platformOffers.some(o=>o.filmId===id&&o.status==='pending')){toast('Заявка уже рассматривается. Алиса сообщит ответ через минуту.');return}
 const tried=state.platformOffers.filter(o=>o.filmId===id).map(o=>o.platform);
 const available=platforms.filter(p=>!tried.includes(p.name));
 if(!available.length){toast('Вы уже отправили заявки на все доступные платформы.');return}
 openModal(`<small class="eyebrow">ПРЕДЛОЖЕНИЕ ПЛАТФОРМЕ</small><h2>Выберите площадку</h2><div class="field"><label>Платформа</label><select id="offerPlatform">${available.map(p=>`<option value="${esc(p.name)}">${esc(p.name)} · рейтинг от ${p.min}/10</option>`).join('')}</select></div><p class="modal-note">Ответ поступит ровно через 1 минуту. Алиса напишет в чате, приняла ли площадка фильм. Если будет отказ — можно отправить заявку на следующую площадку. У каждой платформы будет собственный раздел со статистикой.</p><button class="btn gold" id="sendOffer">Отправить заявку</button>`);
 $('sendOffer').onclick=()=>{
  let name=$('offerPlatform').value;
  if(state.platformOffers.some(o=>o.filmId===id&&(o.platform===name||o.status==='pending'))){toast('Для этого фильма уже есть заявка на рассмотрении или эта площадка уже отвечала.');return}
  const submitted=Date.now();
  state.platformOffers.push({id:submitted,filmId:id,title:f.title,platform:name,status:'pending',submittedAt:submitted,dueAt:submitted+60*1000});
  news('Заявка фильма «'+f.title+'» отправлена на '+name+'.');
  managerNotice('Заявка на фильм «'+f.title+'» отправлена в '+name+'. Я проверю ответ через одну минуту и сразу напишу тебе.','📨');
  closeModal();render();toast('Заявка отправлена! Ответ будет через 1 минуту.');
 }
}
function claimAdventGift(){
 const cooldown=DAY_DURATION_MS-(Date.now()-(state.adventLastClaimAt||0));if(cooldown>0){toast('Следующий подарок будет доступен через '+Math.ceil(cooldown/3600000)+' ч.');return}
 state.adventStreak=state.adventLastClaimAt&&Date.now()-state.adventLastClaimAt<=48*60*60*1000?state.adventStreak+1:1;
 state.adventLastClaimAt=Date.now();state.adventLastClaimDay=state.day;
 const claimedCount=state.adventTotalClaims??state.adventHistory.length,step=(claimedCount%24)+1,cycle=Math.floor(claimedCount/24)+1;
 const prizes=[
  ()=>{const v=65000+Math.floor(Math.random()*60000);earn(v,'Адвент: денежный бонус');return 'Денежный бонус '+money(v)},
  ()=>{const v=3+Math.floor(Math.random()*3);state.tokens+=v;return v+' Studio Tokens'},
  ()=>{const v=2+Math.floor(Math.random()*2);state.rep=clamp(state.rep+v,0,100);return 'Репутация +'+v},
  ()=>{const v=100000+Math.floor(Math.random()*80000);earn(v,'Адвент: зимний контракт');return 'Зимний бонус '+money(v)},
  ()=>{const v=70+Math.floor(Math.random()*41);xp(v);return v+' XP'},
  ()=>{const actor=pick(state.castPool);if(actor){actor.pop=clamp(actor.pop+7,0,100);return 'Популярность актёра '+actor.name+' +7'}state.tokens+=4;return '4 Studio Tokens'},
  ()=>{const v=190000+Math.floor(Math.random()*110000);earn(v,'Адвент: большая награда');state.tokens+=5;state.rep=clamp(state.rep+1,0,100);return money(v)+' и 5 Studio Tokens'},
  ()=>{const v=4+Math.floor(Math.random()*3);state.tokens+=v;return 'Зимний набор: '+v+' Studio Tokens'},
  ()=>{const v=130000+Math.floor(Math.random()*90000);earn(v,'Адвент: бонус партнёра');return 'Партнёрский бонус '+money(v)},
  ()=>{const v=100+Math.floor(Math.random()*51);xp(v);return v+' XP за развитие студии'},
  ()=>{state.pressBoost=(state.pressBoost||0)+12;return 'Бонус к следующей премьере +12%'},
  ()=>{const v=3;state.rep=clamp(state.rep+v,0,100);state.tokens+=2;return 'Репутация +3 и 2 Studio Tokens'},
  ()=>{const v=210000+Math.floor(Math.random()*100000);earn(v,'Адвент: зимняя касса');return 'Зимняя касса '+money(v)},
  ()=>{const v=5+Math.floor(Math.random()*3);state.tokens+=v;return v+' Studio Tokens'},
  ()=>{const v=160;xp(v);return 'Пакет опыта: '+v+' XP'},
  ()=>{const actor=pick(state.castPool);if(actor){actor.skill=clamp(actor.skill+3,0,100);return 'Актёрская подготовка: '+actor.name+' +3 к мастерству'}state.rep=clamp(state.rep+2,0,100);return 'Репутация +2'},
  ()=>{const v=175000+Math.floor(Math.random()*100000);earn(v,'Адвент: праздничный бонус');return 'Праздничный бонус '+money(v)},
  ()=>{state.tokens+=6;state.rep=clamp(state.rep+2,0,100);return '6 Studio Tokens и репутация +2'},
  ()=>{const v=190;xp(v);return v+' XP'},
  ()=>{const v=240000+Math.floor(Math.random()*120000);earn(v,'Адвент: сюрприз продюсера');return 'Сюрприз продюсера '+money(v)},
  ()=>{const v=8;state.tokens+=v;return 'Подарочный набор: '+v+' Studio Tokens'},
  ()=>{const v=4;state.rep=clamp(state.rep+v,0,100);return 'Репутация +4'},
  ()=>{const v=250000;earn(v,'Адвент: канун праздника');state.tokens+=5;return money(v)+' и 5 Studio Tokens'},
  ()=>{const v=500000;earn(v,'Адвент: главный зимний подарок');state.tokens+=10;state.rep=clamp(state.rep+5,0,100);xp(250);return 'Большой подарок: '+money(v)+', 10 Studio Tokens, +5 репутации и 250 XP'}
 ];
 const reward=prizes[step-1]();state.adventTotalClaims=claimedCount+1;state.adventHistory.push({day:state.day,cycle,step,reward,claimedAt:Date.now()});state.adventHistory=state.adventHistory.slice(-240);render();toast('Подарок открыт: '+reward,'Зимний адвент','🎁');
}
function dailyTokens(){if(state.lastTokenDay===state.day){toast('Награда дня уже получена');return}state.lastTokenDay=state.day;state.tokens+=3;news('Ежедневная награда: +3 Studio Tokens.');render();toast('Получено 3 жетона!')}
function premiumBuy(id){let it=premiumItems.find(x=>x.id===id);if(!it||state.premiumOwned.includes(id))return;if(state.tokens<it.cost){toast('Не хватает игровых жетонов');return}state.tokens-=it.cost;state.premiumOwned.push(id);if(id==='suite')state.rep=clamp(state.rep+5,0,100);if(id==='press')state.pressBoost=10;if(id==='festival')xp(80);if(id==='scout'){state.castPool.push(...Array.from({length:12},()=>({id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),skill:Math.floor(50+Math.random()*49),pop:Math.floor(25+Math.random()*75),fee:Math.floor(90000+Math.random()*350000),exp:Math.floor(1+Math.random()*25),type:pick(['Киноактёр','Актёр сериалов','Театральный актёр']),country:pick(['Россия','США','Великобритания','Франция']),award:'Новый кандидат'})))}news('Открыт бонус клуба студии: '+it.name+'.');render();toast('Бонус получен!')}
function hireActor(id){let a=state.castPool.find(x=>x.id===id);if(!a)return;if(!spend(a.fee,'Контракт актёра: '+a.name))return;a.salary=a.salary||Math.max(2500,Math.floor(a.fee/18));a.mood=a.mood||Math.floor(76+Math.random()*22);a.nextPayAt=Date.now()+DAY_DURATION_MS;a.payNoticeSent=false;state.cast.push(a);state.taskProgress.hire=1;state.castPool=state.castPool.filter(x=>x.id!==id);news('Актёр '+a.name+' подписал контракт с вашей студией.');render();managerNotice('К нам присоединился актёр '+a.name+'. Я добавил его в список команды.','🌟')}
function hireCrew(id){let c=state.crewPool.find(x=>x.id===id);if(!c)return;if(!spend(c.salary*5,'Подписание сотрудника: '+c.name))return;c.mood=c.mood||Math.floor(76+Math.random()*22);c.nextPayAt=Date.now()+DAY_DURATION_MS;c.payNoticeSent=false;state.taskProgress.crew=1;state.crew.push(c);state.crewPool=state.crewPool.filter(x=>x.id!==id);news('В команду принят '+c.name+' ('+c.role+').');render();managerNotice('Новый сотрудник — '+c.name+', должность: '+c.role+'. Добро пожаловать в команду!','👥')}
function hireCrewModal(){openModal(`<small class="eyebrow">ПОИСК ТАЛАНТОВ</small><h2>Новый сотрудник</h2><p class="modal-note">Найм сотрудника стоит пять дневных зарплат. Затем зарплата списывается каждый игровой день.</p><div class="field"><label>Специализация</label><select id="newRole">${roles.map(r=>`<option>${r}</option>`).join('')}</select></div><button class="btn gold" id="findCrew">Найти кандидата</button>`);$('findCrew').onclick=()=>{let role=$('newRole').value,c={id:Math.floor(Math.random()*1e9),name:pick(first)+' '+pick(last),role,skill:Math.floor(45+Math.random()*50),salary:Math.floor(10000+Math.random()*25000),exp:Math.floor(2+Math.random()*24),age:Math.floor(23+Math.random()*32),city:pick(['Москва','Санкт-Петербург','Лондон','Берлин']),previous:pick(['Мосфильм','Киностудия Горького','Northlight Films','Silver Screen','Независимые проекты']),specialty:pick(['Драматическое кино','Коммерческие проекты','Сериалы и мини-сериалы','Большие постановки'])};state.crewPool.unshift(c);closeModal();nav('crew');toast('Найден кандидат: '+c.name)}}
function buy(id){let s=shop.find(x=>x.id===id);if(!s||state.owned.includes(id))return;if(!spend(s.price,'Покупка: '+s.name))return;state.owned.push(id);if(id==='office')state.rep=clamp(state.rep+5,0,100);news('Приобретено улучшение: '+s.name+'.');render();toast('Покупка успешно оформлена')}
function issueAwardInvite(){
 if(state.awardInvites.some(x=>x.status==='pending'||x.status==='live'))return false;
 const invite={id:Date.now()+state.day,day:state.day,status:'pending',opened:false,realDate:new Date().toLocaleDateString('ru-RU')};state.awardInvites.push(invite);
 state.managerMessages.push({who:'manager',text:'Сегодня пришло важное письмо: телеканал «КИНОВОЛНА» приглашает нашу студию на еженедельную премию. Игровое время остановлено до вашего решения и завершения эфира.',awardInviteId:invite.id});
 state.managerMessages=state.managerMessages.slice(-80);toast('Пришло приглашение на прямой эфир. Откройте конверт у менеджера.','КИНОВОЛНА','✉️');return true;
}
function buildAwardWinners(){
  const released=state.films.filter(f=>f.status==='released');
  const bestFilm=released.slice().sort((a,b)=>((b.rating||0)*8+(b.viewers||0)/100000+(b.actorPop||0)*.12)-((a.rating||0)*8+(a.viewers||0)/100000+(a.actorPop||0)*.12))[0]||null;
  const studioPower=clamp(state.rep*.48+state.level*3+(released.length?released.reduce((n,f)=>n+(f.rating||0)*1.5+(f.actorPop||0)*.08,0)/released.length:0),0,100);
  const userFilmScore=bestFilm?clamp((bestFilm.rating||0)*7.2+(bestFilm.actorPop||0)*.13+state.rep*.22+Math.min(12,(bestFilm.viewers||0)/100000),0,100):0;
  const rivalFilm=pick(awardFilmRivals),rivalFilmScore=72+Math.random()*22;
  const pictureOurs=!!bestFilm&&userFilmScore>=rivalFilmScore-7;
  const actorsInFilms=state.cast.filter(a=>released.some(f=>(f.actors||[]).includes(a.name)));
  const bestActor=actorsInFilms.slice().sort((a,b)=>(b.skill*.55+b.pop*.45)-(a.skill*.55+a.pop*.45))[0]||null;
  const actorScore=bestActor?bestActor.skill*.55+bestActor.pop*.45+state.rep*.12:0;
  const actorOurs=!!bestActor&&actorScore>=83;
  const rivalDirector=pick(awardDirectorRivals),directorOurs=!!bestFilm&&studioPower>=63&&bestFilm.director!=='Штатный продюсер';
  const box=released.slice().sort((a,b)=>(b.revenue||0)-(a.revenue||0))[0]||null;
  const boxOurs=!!box&&(box.revenue||0)>4200000;
  const vfxOurs=!!bestFilm&&userFilmScore>rivalFilmScore+2;
  const winners=[
    {category:'Лучший фильм сезона',winner:pictureOurs?bestFilm.title:rivalFilm,ours:pictureOurs},
    {category:'Актёрская работа года',winner:actorOurs?bestActor.name:pick(awardActorRivals),ours:actorOurs},
    {category:'Лучший режиссёр',winner:directorOurs?bestFilm.director:rivalDirector,ours:directorOurs},
    {category:'Лучший сериал сезона',winner:pick(['Одни из нас','Наследники','Медведь','Разделение','Корона','Дом дракона','Уэнсдэй']),ours:false},
    {category:'Лучший визуальный образ',winner:vfxOurs?bestFilm.title:pick(awardFilmRivals.filter(x=>x!==rivalFilm)),ours:vfxOurs},
    {category:'Выбор зрителей',winner:boxOurs?box.title:pick(awardFilmRivals),ours:boxOurs}
  ];
  return {winners,studioPower,won:winners.filter(w=>w.ours).length};
}
function openAwardInvite(id){
  const invite=state.awardInvites.find(x=>x.id===id);if(!invite||invite.status!=='pending')return;
  invite.opened=true;save();
  openModal(`<div class="award-letter"><div class="letter-seal">✦</div><small>ТЕЛЕКАНАЛ «КИНОВОЛНА» · ДЕНЬ ${invite.day}</small><h2>Приглашение в прямой эфир</h2><p>Уважаемая команда <b>${esc(state.name)}</b>!</p><p>Приглашаем вас на церемонию вручения премии <b>«Северная звезда»</b>. На сцене будут объявлены победители в пяти категориях, а ваша студия сможет побороться за признание зрителей и профессионального сообщества.</p><p>Дата эфира: игровой день ${invite.day}. Ведущие уже готовятся к трансляции.</p><div class="letter-sign">Редакция телеканала «КИНОВОЛНА»</div><button class="btn gold" id="acceptAwardInvite">Принять приглашение и войти в эфир</button></div>`);
  $('acceptAwardInvite').onclick=()=>{closeModal();startAwardCeremony(invite.id)};
}
function startAwardCeremony(inviteId){
  if(state.activeCeremony&&state.activeCeremony.status==='live'){toast('Прямой эфир уже идёт — дождитесь объявления всех победителей.');return}
  const invite=state.awardInvites.find(x=>x.id===inviteId);if(!invite)return;
  const built=buildAwardWinners();invite.status='live';
  state.activeCeremony={id:invite.id,day:invite.day,status:'live',winners:built.winners,won:built.won,studioPower:built.studioPower,revealed:[],revealIndex:0,nextRevealAt:Date.now()+120000};
  save();render();nav('awards');toast('Вы в прямом эфире «КИНОВОЛНЫ». Первый победитель будет объявлен через две минуты.','КИНОВОЛНА · LIVE','📺');
}
function finishAwardCeremony(c){
  if(c.status!=='live')return;c.status='finished';const year=Math.ceil(c.day/7);
  if(!state.awards.some(a=>a.day===c.day)){
    if(c.won>0)state.taskProgress.awards=Math.max(1,state.taskProgress.awards||0);
    state.awards.push({year,day:c.day,winners:c.winners,won:c.won,studioPower:c.studioPower,channel:'КИНОВОЛНА'});
    const grant=c.won?c.won*250000:50000;earn(grant,'Грантовая поддержка премии «Северная звезда»');
    state.rep=clamp(state.rep+(c.won?c.won*3:1),0,100);xp(80+c.won*35);
    news('Эфир телеканала «КИНОВОЛНА» завершён. Студия получила '+c.won+' наград(ы).');
    managerNotice(c.won?'Поздравляю! На премии «Северная звезда» наша студия получила '+c.won+' наград(ы). Грант уже зачислен.':'Церемония «Северная звезда» завершилась. В этот раз статуэтки получили другие участники. Я подготовила план для следующего сезона.','🏆');
  }
  const invite=state.awardInvites.find(x=>x.id===c.id);if(invite)invite.status='finished';state.nextAwardAt=Date.now()+WEEK_MS;state.dayStartedAt=Date.now();save();render();nav('manager');
}
function tickAwardCeremony(){
  const c=state.activeCeremony;if(!c||c.status!=='live')return;let changed=false,now=Date.now();
  while(c.status==='live'&&now>=c.nextRevealAt&&c.revealIndex<c.winners.length){
    const winner=c.winners[c.revealIndex];c.revealed.push(winner);c.revealIndex++;c.nextRevealAt+=120000;changed=true;
    news('КИНОВОЛНА объявила победителя: '+winner.category+' — '+winner.winner+'.');
    managerNotice('В прямом эфире объявили победителя в номинации «'+winner.category+'»: '+winner.winner+'. '+(winner.ours?'Это наша победа!':'Продолжаем смотреть трансляцию.'),winner.ours?'🏆':'📺');
  }
  if(c.revealIndex>=c.winners.length){finishAwardCeremony(c);return}
  if(changed){save();renderAwards()}
}
function renderAwards(){
 const broadcast=$('awardBroadcast'),section=$('awards');if(!broadcast||!section)return;
 const c=state.activeCeremony;
 if(!c||c.status!=='live'){section.hidden=true;return}
 section.hidden=false;
 const left=Math.max(0,c.nextRevealAt-Date.now()),mm=String(Math.floor(left/60000)).padStart(2,'0'),ss=String(Math.floor(left%60000/1000)).padStart(2,'0');
 broadcast.innerHTML=`<div class="award-channel-banner"><div class="channel-mark">КВ</div><div><small>ТЕЛЕКАНАЛ «КИНОВОЛНА» · LIVE SHOW</small><h2>Вечер кино и больших имён</h2><p>Победители раскрываются по одному каждые две минуты. Текущий день и расписание студии приостановлены до финала.</p></div><div class="channel-spark">✦</div></div><div class="broadcast-panel"><div class="broadcast-head"><div><small>ПРЯМОЙ ЭФИР · ДЕНЬ ${c.day}</small><h2>Премия «Северная звезда»</h2></div><span class="live-pill"><i></i> LIVE</span></div><div class="broadcast-progress"><span style="width:${c.revealIndex/c.winners.length*100}%"></span></div><div class="broadcast-countdown"><span>${c.revealIndex<c.winners.length?'Следующее объявление через':'Подготовка финала'}</span><b>${c.revealIndex<c.winners.length?mm+':'+ss:'—'}</b></div><div class="winner-reveal-list">${c.revealed.map((w,i)=>`<div class="winner-reveal ${w.ours?'our-award':''}"><span class="winner-number">${String(i+1).padStart(2,'0')}</span><div><small>${esc(w.category)}</small><b>${esc(w.winner)}</b></div><span class="winner-cup">${w.ours?'🏆':'✦'}</span></div>`).join('')}${c.revealIndex<c.winners.length?`<div class="sealed-result"><span>✉</span><div><b>Следующий конверт закрыт</b><small>Осталось номинаций: ${c.winners.length-c.revealIndex}</small></div></div>`:''}</div></div>`;
}
function rename(){openModal(`<small class="eyebrow">БРЕНД КИНОСТУДИИ</small><h2>Изменить название</h2><div class="field"><label>Новое название</label><input id="renameInput" maxlength="28" value="${esc(state.name)}"></div><button class="btn gold" id="renameSave">Сохранить название</button>`);$('renameSave').onclick=()=>{let n=$('renameInput').value.trim().toUpperCase();if(!n)return toast('Введите название');state.name=n;news('Киностудия теперь называется '+n+'.');closeModal();render();toast('Название обновлено')}}
function detail(id){let f=state.films.find(x=>x.id===id);if(!f)return;openModal(`<small class="eyebrow">ДОСЬЕ ПРОЕКТА</small><h2>${esc(f.title)}</h2><p class="modal-note">Жанр: ${esc(f.genre)}<br>Бюджет: ${money(f.budget)}<br>Стратегия: ${esc(f.productionDirection||'Стандартная')}<br>Аудитория: ${esc(f.targetAudience||'Широкая аудитория')}<br>Финал: ${esc(f.endingStyle||'Не указан')}<br>Съёмки: ${Number(f.productionMinutes||1)} мин.<br>Режиссёр: ${esc(f.director)}<br>Актёры: ${f.actors.map(esc).join(', ')||'Дебютный состав'}<br>Статус: ${f.status==='shooting'?'Съёмки':f.status==='ready'?'Готов к премьере':'Выпущен'}${f.status==='released'?'<br>Зрители: '+f.viewers.toLocaleString('ru-RU')+'<br>Оценка: '+f.rating+'/10<br>Касса: '+money(f.revenue):''}</p><div class="modal-note"><b>План сцен</b><br>${(f.scenes||[]).map((sc,i)=>(i+1)+'. '+esc(sc.title)+': '+esc(sc.moment||'')).join('<br>')}</div><button class="btn" id="detailClose">Закрыть</button>`);$('detailClose').onclick=closeModal}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.addEventListener('click',e=>{const talk=e.target.closest('[data-talk-person]');if(talk){talkPerson(+talk.dataset.talkPerson);return}let teamBonus=e.target.closest('[data-team-bonus]');if(teamBonus){let person=(teamBonus.dataset.teamKind==='actor'?state.cast:state.crew).find(x=>x.id===+teamBonus.dataset.teamBonus);if(person){openModal(`<h2>Премия сотруднику</h2><p>${esc(person.name)} · ${esc(person.role||'Актёр')}</p><label>Сумма премии</label><input id="teamBonusAmount" type="number" min=1000 value=25000><button class="btn gold" id="confirmTeamBonus">Выплатить премию</button>`);$('confirmTeamBonus').onclick=()=>{let amount=Math.max(1000,+$('teamBonusAmount').value||0);if(spend(amount,'Премия: '+person.name)){managerNotice('Вы выплатили '+person.name+' премию '+money(amount)+'. Сотрудник благодарит за признание!','🏅');closeModal();render()}}}return}let socialTab=e.target.closest('[data-social-filter]');if(socialTab){socialFilter=socialTab.dataset.socialFilter;document.querySelectorAll('[data-social-filter]').forEach(x=>x.classList.toggle('active',x===socialTab));render();return}let prompt=e.target.closest('[data-manager-prompt]');if(prompt){sendManagerText(prompt.dataset.managerPrompt);return}let invite=e.target.closest('[data-open-award-invite]');if(invite){openAwardInvite(+invite.dataset.openAwardInvite);return}let adOffer=e.target.closest('[data-open-ad-request]');if(adOffer){openAdRequest(+adOffer.dataset.openAdRequest);return}let audition=e.target.closest('[data-audition-actor]');if(audition){startAudition(+audition.dataset.auditionActor);return}let auditionAnswer=e.target.closest('[data-audition-answer]');if(auditionAnswer){answerAudition(+auditionAnswer.dataset.auditionAnswer);return}let p=e.target.closest('[data-page]');if(p){nav(p.dataset.page);return}let a=e.target.closest('[data-action]');if(a){let act=a.dataset.action;if(act==='create-film'){createFilm();return}if(act==='refresh-cast'){refreshCast();return}if(act==='hire-crew'){hireCrewModal();return}if(act==='rename'){rename();return}if(act==='open-settings'){openSettings();return}}let b=e.target.closest('[data-buy]');if(b){buy(b.dataset.buy);return}let ap=e.target.closest('[data-actor-profile]');if(ap){actorProfile(+ap.dataset.actorProfile);return}let pb=e.target.closest('[data-premium-buy]');if(pb){premiumBuy(pb.dataset.premiumBuy);return}let h=e.target.closest('[data-hire-actor]');if(h){hireActor(+h.dataset.hireActor);return}let hc=e.target.closest('[data-hire-crew-id]');if(hc){hireCrew(+hc.dataset.hireCrewId);return}let ct=e.target.closest('[data-create-trailer]');if(ct){createTrailer(+ct.dataset.createTrailer);return}let cg=e.target.closest('[data-career-claim]');if(cg){claimCareerGoal(cg.dataset.careerClaim);return}let r=e.target.closest('[data-release]');if(r){release(+r.dataset.release);return}let d=e.target.closest('[data-film-detail]');if(d){detail(+d.dataset.filmDetail);return}let cp=e.target.closest('[data-crew-profile]');if(cp){crewProfile(+cp.dataset.crewProfile);return}let pay=e.target.closest('[data-pay-person]');if(pay){payPerson(+pay.dataset.payPerson);return}let raise=e.target.closest('[data-raise-person]');if(raise){let p=state.cast.find(x=>x.id===+raise.dataset.raisePerson)||state.crew.find(x=>x.id===+raise.dataset.raisePerson);if(p){let cost=Math.max(5000,Math.floor((p.salary||p.fee||0)*2));if(spend(cost,'Пересмотр гонорара: '+p.name)){p.salary=Math.ceil((p.salary||p.fee||0)*1.1);p.nextPayAt=Date.now()+DAY_DURATION_MS;p.payNoticeSent=false;managerNotice('Я согласовал повышение гонорара '+p.name+' на 10%. Следующий запрос появится через 24 часа.','🤝');render()}}return}let ac=e.target.closest('[data-ad-contract]');if(ac){signAd(ac.dataset.adContract);return}let pf=e.target.closest('[data-submit-platform]');if(pf){submitPlatform(+pf.dataset.submitPlatform);return}});
 document.addEventListener('click',e=>{const watch=e.target.closest('[data-watch-film]');if(watch){watchFilm(watch.dataset.watchFilm);return}});
if($('ticketPrice'))$('ticketPrice').oninput=e=>{state.ticketPrice=+e.target.value;$('ticketPriceLabel').textContent=money(state.ticketPrice);save()};
$('publishPost').onclick=()=>{let box=$('socialPostText'),text=box.value.trim();if(!text)return toast('Напишите текст публикации');let likes=Math.floor(15+Math.random()*180+state.socialFollowers*.12),views=Math.floor(likes*(2+Math.random()*5));let viral=Math.random()<Math.min(.42,.08+state.rep/300+state.level*.012);if(viral){likes*=Math.floor(4+Math.random()*10);views*=Math.floor(5+Math.random()*14);state.socialFollowers+=Math.floor(150+Math.random()*2400);state.rep=clamp(state.rep+2,0,100);managerNotice('Ваш пост неожиданно залетел! Подписчики активно обсуждают новости студии.','🔥')}else state.socialFollowers+=Math.floor(2+Math.random()*35);state.taskProgress.followers=state.socialFollowers;let names=['Аня','Максим','КиноМан','LenaFilm','Денис','MovieFan','Критик_24','Алекс'];let comments=['Очень ждём премьеру! 🔥','Постер выглядит круто!','Когда покажете трейлер?','Люблю такой жанр.','Актёрский состав интригует!','Удачи вашей команде!'];let post={id:'post-'+Date.now(),author:state.name,handle:'studio_'+state.name.toLowerCase().replace(/[^a-z0-9а-я]+/gi,'_'),role:'Киностудия',avatar:'🎬',text,likes,views,time:Date.now(),photo:pick(newsPhotos),comments:Array.from({length:2+Math.floor(Math.random()*5)},()=>({name:pick(names),text:pick(comments)})),verified:true,liked:false};state.socialPosts.push(post);state.taskProgress.post=1;state.taskProgress.likes=(state.taskProgress.likes||0)+likes;state.taskProgress.social=(state.taskProgress.social||0)+views;box.value='';render();toast(viral?'Публикация стала вирусной! Подписчики растут.':'Публикация опубликована. Реакции аудитории уже появляются.','КАДР','✦')};
document.addEventListener('click',e=>{
 let like=e.target.closest('[data-like-post]');if(like){let post=state.socialPosts.find(x=>String(x.id)===like.dataset.likePost);if(post){post.liked=!post.liked;post.likes=Math.max(0,(post.likes||0)+(post.liked?1:-1));render();save()}return}
 let focus=e.target.closest('[data-focus-comment]');if(focus){document.querySelector(`[data-comment-input="${focus.dataset.focusComment}"]`)?.focus();return}
 let comment=e.target.closest('[data-comment-post]');if(comment){let id=comment.dataset.commentPost,box=document.querySelector(`[data-comment-input="${id}"]`),post=state.socialPosts.find(x=>String(x.id)===id);if(post&&box&&box.value.trim()){post.comments=post.comments||[];post.comments.push({name:state.name,text:box.value.trim()});box.value='';render();save()}return}
 let share=e.target.closest('[data-share-post]');if(share){toast('Публикация добавлена в ваши сохранённые идеи.','КАДР','↗');return}
 let ad=e.target.closest('[data-advent-claim]');if(ad){claimAdventGift();return}let claim=e.target.closest('[data-task-claim]');if(claim){let defs={post:[1,3],film:[1,5],likes:[100,4],ad:[1,4],hire:[1,3],social:[500,3],crew:[1,3],release2:[2,6],followers:[300,5],awards:[1,8]},d=defs[claim.dataset.taskClaim];if((state.taskProgress[claim.dataset.taskClaim]||0)<d[0])return toast('Задание ещё не выполнено');state.taskProgress[claim.dataset.taskClaim]=0;state.tokens+=d[1];toast('Награда: '+d[1]+' жетонов!','Задание выполнено','🏅');render();return}});
$('managerSend').type='button';$('managerSend').onclick=e=>{e.preventDefault();sendManager()};$('managerInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendManager()}});$('dailyTokenBtn').onclick=dailyTokens;$('castSearch').oninput=render;$('castSort').onchange=render;$('crewRoleFilter')?.addEventListener('change',render);$('closeModal').onclick=closeModal;$('modalBg').onclick=e=>{if(e.target===$('modalBg'))closeModal()};$('saveBtn').onclick=()=>{save();toast('Игра сохранена')};$('settingsBtn')?.addEventListener('click',openSettings);
document.addEventListener('click',e=>{let g=e.target.closest('[data-goto]');if(g)nav(g.dataset.goto)});
window.addEventListener('beforeunload',save);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save()});

function enhanceSelects(root=document){root.querySelectorAll('select:not([multiple]):not([data-customized])').forEach(sel=>{sel.dataset.customized='1';let wrap=document.createElement('div');wrap.className='select-wrap';sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);sel.classList.add('native-select-hidden');let trigger=document.createElement('button');trigger.type='button';trigger.className='select-trigger';trigger.textContent=sel.selectedOptions[0]?.textContent||'Выберите';let menu=document.createElement('div');menu.className='select-menu';Array.from(sel.options).forEach(opt=>{let b=document.createElement('button');b.type='button';b.className='select-option'+(opt.selected?' selected':'');b.textContent=opt.textContent;b.onclick=()=>{sel.value=opt.value;sel.dispatchEvent(new Event('change',{bubbles:true}));trigger.textContent=opt.textContent;menu.classList.remove('open');wrap.classList.remove('is-open');menu.querySelectorAll('.select-option').forEach(x=>x.classList.toggle('selected',x===b))};menu.appendChild(b)});trigger.onclick=()=>{document.querySelectorAll('.select-menu.open').forEach(m=>{if(m!==menu){m.classList.remove('open');m.parentElement?.classList.remove('is-open')}});menu.classList.toggle('open');wrap.classList.toggle('is-open',menu.classList.contains('open'))};wrap.append(trigger,menu);sel.addEventListener('change',()=>{trigger.textContent=sel.selectedOptions[0]?.textContent||'Выберите'})})}
document.addEventListener('click',e=>{if(!e.target.closest('.select-wrap'))document.querySelectorAll('.select-menu.open').forEach(m=>{m.classList.remove('open');m.parentElement?.classList.remove('is-open')})});
new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.nodeType===1)enhanceSelects(n)}))).observe(document.body,{childList:true,subtree:true});

$('copyPlayerId')?.addEventListener('click',async()=>{const playerId='MS-'+String(state.profileId||'').replace(/^MS-/i,'');if(!playerId||playerId==='MS-'){toast('ID пока не создан. Перезайдите в игру.','ID игрока','⚠️');return}try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(playerId)}else{const field=document.createElement('textarea');field.value=playerId;field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.select();const copied=document.execCommand('copy');field.remove();if(!copied)throw new Error('copy failed')}toast(playerId+' скопирован. Отправьте его организатору розыгрыша.','Ваш игровой ID','🆔')}catch(err){toast('Ваш ID: '+playerId+' — выделите и скопируйте его вручную.','Ваш игровой ID','🆔')}});
$('menuToggle')?.addEventListener('click',()=> $('mainSidebar')?.classList.toggle('menu-open'));document.querySelectorAll('.sidebar .nav').forEach(b=>b.addEventListener('click',()=> $('mainSidebar')?.classList.remove('menu-open')));
const loginScreen=$('loginScreen'),gameLayout=$('gameLayout');
let savedProfile=bootProfile;
let authMode='';
let shouldShowNewbieGuide=false;
const authChoices=$('authChoices'),authForm=$('loginForm'),registerFields=$('registerFields'),savedProfileBox=$('savedProfileBox');
function openAuth(mode){
  authMode=mode;authChoices.hidden=true;authForm.hidden=false;authForm.style.display='flex';$('profilePassword').value='';
  const registering=mode==='register';
  $('authTag').textContent=registering?'РЕГИСТРАЦИЯ НОВОЙ СТУДИИ':'ЗАЩИЩЁННЫЙ ВХОД';
  $('authTitle').innerHTML=registering?'Создайте новую<br><em>киностудию.</em>':'С возвращением<br><em>в вашу студию.</em>';
  registerFields.hidden=!registering;savedProfileBox.hidden=registering;
  $('profileName').required=registering;$('profileStudio').required=registering;
  $('profilePassword').autocomplete=registering?'new-password':'current-password';
  $('authSubmitBtn').textContent=registering?'Зарегистрироваться':'Войти в студию';
  $('registerWarning').hidden=!(registering&&!!savedProfile);
  if(registering){$('profileName').value='';$('profileStudio').value='';}
  else if(savedProfile){savedProfileBox.innerHTML='<b>'+String(savedProfile.name||'Ваша студия').replace(/[<>&"']/g,'')+'</b><span>'+String(savedProfile.studio||'').replace(/[<>&"']/g,'')+'</span><small>Введите пароль для продолжения</small>';}
  else{savedProfileBox.innerHTML='<b>Сохранённый профиль не найден</b><span>Сначала зарегистрируйте киностудию.</span>';}
}
$('showLoginBtn').addEventListener('click',()=>openAuth('login'));
$('showRegisterBtn').addEventListener('click',()=>openAuth('register'));
$('authBackBtn').addEventListener('click',()=>{authForm.hidden=true;authForm.style.display='';authChoices.hidden=false;authMode='';$('profilePassword').value=''});
authForm.addEventListener('submit',e=>{
  e.preventDefault();const password=$('profilePassword').value;
  if(password.length<4){toast('Пароль должен содержать минимум 4 символа');return}
  if(authMode==='login'){
    if(!savedProfile){toast('Аккаунт не найден. Сначала зарегистрируйтесь.','Нет профиля','🔎');return}
    if(savedProfile.password!==password){toast('Неверный пароль профиля','Вход не выполнен','🔒');return}
    if(savedProfile.profileId){try{const accountState=JSON.parse(localStorage.getItem(profileSaveKey(savedProfile.profileId))||'null');if(accountState)state=accountState}catch(err){}}
    state.playerName=savedProfile.name||state.playerName||'Продюсер';state.name=(savedProfile.studio||state.name||'NOVA PICTURES').toUpperCase();
    state.profileId=ensurePlayerId(savedProfile.profileId||state.profileId);savedProfile.profileId=state.profileId;localStorage.setItem('movieStudioProfile',JSON.stringify(savedProfile));save();
  }else if(authMode==='register'){
    const name=$('profileName').value.trim(),studio=$('profileStudio').value.trim();
    if(!name||!studio){toast('Заполните имя и название киностудии');return}
    state=defaults();state.adventLastClaimDay=0;state.adventLastClaimAt=0;state.adventTotalClaims=0;state.adventClaimed=[];state.adventHistory=[];state.day=1;state.tokens=0;
    state.playerName=name;state.name=studio.toUpperCase();state.profileId=allocatePlayerId();
    state.accountCreatedAt=Date.now();state.nextAwardAt=Date.now()+WEEK_MS;state.dayStartedAt=Date.now();state.adventLastClaimDay=0;state.tutorialCompleted=false;shouldShowNewbieGuide=true;
    savedProfile={name,studio,password,profileId:state.profileId};localStorage.setItem('movieStudioProfile',JSON.stringify(savedProfile));save();toast('Ваш ID: MS-'+state.profileId+'. Скопируйте его для участия в розыгрышах.','Регистрация завершена','🆔');
  }else{return}
  loginScreen.style.display='none';gameLayout.style.display='';render();
  if(shouldShowNewbieGuide||state.tutorialCompleted===false){shouldShowNewbieGuide=false;setTimeout(()=>startNewbieGuide(0),160)}
});
enhanceSelects();makePool();checkNewsRefresh();
if(savedProfile){
  state.profileId=ensurePlayerId(savedProfile.profileId||state.profileId);
  if(savedProfile.profileId!==state.profileId){savedProfile.profileId=state.profileId;localStorage.setItem('movieStudioProfile',JSON.stringify(savedProfile))}
  state.playerName=savedProfile.name||state.playerName||'Продюсер';state.name=(savedProfile.studio||state.name||'NOVA PICTURES').toUpperCase();
  loginScreen.style.display='none';gameLayout.style.display='';
  save();render();if(state.tutorialCompleted===false)setTimeout(()=>startNewbieGuide(0),220);
}else{loginScreen.style.display='';gameLayout.style.display='none';}
setInterval(()=>{tickProduction();tickGameDay();tickAwardCeremony();tickPlatformOffers();tickPlatformChannels();tickTrailerCampaigns();let due=[...state.cast,...state.crew].filter(p=>p.nextPayAt&&p.nextPayAt<=Date.now()&&!p.payNoticeSent);if(due.length){due.forEach(p=>{p.payNoticeSent=true;state.managerMessages.push({who:'manager',text:p.name+' написал мне: просит выдать зарплату '+money(p.salary||p.fee||0)+'. Загляните в ведомость.'})});managerNotice(due.length===1?due[0].name+' просит выдать зарплату.':due.length+' сотрудника просят зарплату.','💬');render()}else{let eligible=[...state.cast,...state.crew].filter(p=>!p.nextPayAt||p.nextPayAt<=Date.now());if(eligible.length&&Math.random()<.018){let p=pick(eligible);p.nextPayAt=Date.now()+DAY_DURATION_MS;p.payNoticeSent=false;let askRaise=Math.random()<.45;managerNotice(askRaise?p.name+' написал менеджеру: хочет обсудить повышение гонорара. Я передал вам просьбу.':' '+p.name+' написал менеджеру: просит выплатить гонорар '+money(p.salary||p.fee||0)+'. Я добавил запрос в ведомость.','💬');render()}}if(!state.newsLastRefresh||Date.now()-state.newsLastRefresh>=5*60*60*1000)refreshIndustryNews(false);else renderNews();render()},10000);
})();