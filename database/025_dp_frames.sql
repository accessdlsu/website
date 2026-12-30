CREATE TABLE dp_frames (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 140),
  caption TEXT NOT NULL CHECK (length(caption) <= 8000),
  status TEXT NOT NULL CHECK (status IN ('draft','live','archive')),
  asset TEXT,
  image BLOB,
  mime TEXT CHECK (mime IN ('image/png','image/webp')),
  revision INTEGER NOT NULL DEFAULT 1,
  CHECK ((asset IS NOT NULL AND image IS NULL) OR (asset IS NULL AND image IS NOT NULL AND mime IS NOT NULL))
);

-- Original public-2024 campaigns. Archive entries remain available in the maker.
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('ARW24',
  '🌐 Harness the power of unity with ACCESS! 🌐' || char(10) ||
  '' || char(10) ||
  'I’m [YOUR NAME], [YOUR COMMITTEE AND POSITION] of ACCESS, and I’m thrilled to invite you to this year''s Annual Recruitment Week, happening on October 7-12, 2024.' || char(10) ||
  '' || char(10) ||
  'Join the elite Computer Engineering students from District 2: Masonry, where we don’t just code—we innovate! Together, we’re shaping the future by laying the groundwork for revolutionary technologies and tackling today’s tech challenges head-on. 💚' || char(10) ||
  '' || char(10) ||
  'This is your chance to be part of a vibrant community that empowers you to grow, learn, and make an impact. May the code always be in your favor! 🌟' || char(10) ||
  '' || char(10) ||
  'Check out these links right here:' || char(10) ||
  '🔗 ACCESS FB Page: facebook.com/AccessDLSU' || char(10) ||
  '🔗 ACCESS IG Page: instagram.com/dlsu_access' || char(10) ||
  '🔗 ARW FB Page: facebook.com/DLSUARW' || char(10) ||
  '🔗 ARW Website: cso-arw24.com' || char(10) ||
  '' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '#JoinACCESS' || char(10) ||
  '#ARW2024' || char(10) ||
  '#ARWayToVictory' || char(10) ||
  '#LeadYourDistrict' || char(10) ||
  '' || char(10) ||
  'Pub by Aztine Armelle Ganaden' || char(10) ||
  'Caption by Russel Ian Eleydo' || char(10) ||
  'As per ARW-IMC: ARW24-P0010',
  'archive','/dp-blast/images/frame1.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('ACCESS Scares',
  '🌕 𝐏𝐫𝐞𝐩𝐚𝐫𝐞 𝐟𝐨𝐫 𝐚 𝐓𝐡𝐫𝐢𝐥𝐥𝐢𝐧𝐠 𝐀𝐝𝐯𝐞𝐧𝐭𝐮𝐫𝐞 𝐰𝐢𝐭𝐡 𝐀𝐂𝐂𝐄𝐒𝐒! 🎃' || char(10) ||
  '' || char(10) ||
  'I’m [NAME], [YOUR COMMITTEE AND POSITION] of ACCESS, and I’m excited to invite you to 𝗔𝗖𝗖𝗘𝗦𝗦 𝗦𝗰𝗮𝗿𝗲𝘀 on November 6, 2024 in the A903 Lecture Room of the Br. Andrew Gonzales Building!' || char(10) ||
  '' || char(10) ||
  'Join us for an afternoon filled with thrills and chills as we celebrate the Halloween season together! This is your chance to connect with fellow Computer Engineering students and unleash your creativity—costumes are encouraged but totally optional! 👻✨' || char(10) ||
  '' || char(10) ||
  'Let’s embrace the spirit of fun and unity as we embark on this eerie journey together. Don’t miss out on the spooktacular surprises we have in store!' || char(10) ||
  '' || char(10) ||
  'Stay updated with all the exciting details:' || char(10) ||
  '🔗 ACCESS FB Page: facebook.com/AccessDLSU' || char(10) ||
  '🔗 ACCESS IG Page: instagram.com/dlsu_access' || char(10) ||
  '' || char(10) ||
  'Be sure to reserve your spot by pre-registering here:' || char(10) ||
  '' || char(10) ||
  '🔗 Pre-Registration Form: tinyurl.com/ACCESS-Scares-PreReg' || char(10) ||
  '' || char(10) ||
  '#ACCESSScares' || char(10) ||
  '#ACCESSGeneralAssembly' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Win Clarence Sy' || char(10) ||
  'Per CSO-PNP Approved: OPA-01334',
  'archive','/dp-blast/images/frame2.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('ACCESS Under the Sea',
  '🌊🐠 ACCESS Under the Sea 🐠🌊' || char(10) ||
  '' || char(10) ||
  'Hi, I’m [Name], [Position], and I’m ready to SEA what’s in store because ACCESS is about to make a big splash! 🌊💻' || char(10) ||
  'I’m shore excited to dive deep, explore, and swim alongside an incredible community of innovators and dreamers! Whether you''re a curious guppy or a seasoned sea explorer, this event is your chance to ride the waves of innovation and adventure! 🌊🐚✨' || char(10) ||
  '' || char(10) ||
  '📅 March 12, 2025' || char(10) ||
  '🕔 5:00 PM' || char(10) ||
  '📍 A1403' || char(10) ||
  '📝 Pre-Register: https://tinyurl.com/ACCESS-UTSGA-PREREG' || char(10) ||
  '' || char(10) ||
  '#ACCESSUnderTheSea' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Frances Salazar' || char(10) ||
  'As Per CSO-PNP Approved: OPA-05684',
  'archive','/dp-blast/images/frame3.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('LEAP2025: Rank Up!',
  '1️⃣ more Day till the departure day! Mateys, we set sail tomorrow, we’ll be on route for our pirate adventure at Rank Up!' || char(10) ||
  '' || char(10) ||
  'It’s not too late to join with fellow crewmates in the pirate journey in Rank Up! Pack your things 🎒 and get ready to charter the seas 🌊 of the gaming world, meet different pirate captains and uncover the treasures of knowledge and opportunity. 🪙' || char(10) ||
  '' || char(10) ||
  'Pack yer gear, polish those hooks, and prepare to board - adventure awaits matey!' || char(10) ||
  '' || char(10) ||
  '📅: June 20, 2025 - 4:30PM to 7:30PM' || char(10) ||
  '🔗: dlsucso-leap.com' || char(10) ||
  '' || char(10) ||
  '#LEAP2025' || char(10) ||
  '#SoarBeyondLimits' || char(10) ||
  '#LEAPintoTheMagic' || char(10) ||
  '' || char(10) ||
  'Caption by: Johann Huang' || char(10) ||
  'Pub by: Xhane Batiller' || char(10) ||
  'As Per LEAP-IMC Approved: LEAP-0364 & LEAP-0365',
  'archive','/dp-blast/images/frame4.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('Full Throttle: ACCESS Grand Prix · President',
  '🔥We''re going full throttle🔥' || char(10) ||
  '' || char(10) ||
  'Hi! I''m [insert name], [insert position], and I’m geared up and ready to hit the gas because ACCESS is going to accelerate in this race! 🏎💨' || char(10) ||
  'We’re fueling up for an unforgettable ride—where ideas accelerate, friendships shift into high gear, and every turn brings a new adventure! Whether you’re a rookie on the track or a seasoned racer, this GA is your pit stop for purpose and power! 🏁🚦' || char(10) ||
  '' || char(10) ||
  '📅 July 9, 2025' || char(10) ||
  '🕔 5:00 PM' || char(10) ||
  '📍 A1403' || char(10) ||
  '' || char(10) ||
  'Pre-register for this event with this link:' || char(10) ||
  'https://tinyurl.com/ACCESS-AY2425-T3-GA' || char(10) ||
  '' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '#FullThrottle' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Stanley Ng' || char(10) ||
  'As Per CSO-PNP Approved: OPA-08961',
  'archive','/dp-blast/images/frame5/president.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('Full Throttle: ACCESS Grand Prix · Internals',
  '🔥We''re going full throttle🔥' || char(10) ||
  '' || char(10) ||
  'Hi! I''m [insert name], [insert position], and I’m geared up and ready to hit the gas because ACCESS is going to accelerate in this race! 🏎💨' || char(10) ||
  'We’re fueling up for an unforgettable ride—where ideas accelerate, friendships shift into high gear, and every turn brings a new adventure! Whether you’re a rookie on the track or a seasoned racer, this GA is your pit stop for purpose and power! 🏁🚦' || char(10) ||
  '' || char(10) ||
  '📅 July 9, 2025' || char(10) ||
  '🕔 5:00 PM' || char(10) ||
  '📍 A1403' || char(10) ||
  '' || char(10) ||
  'Pre-register for this event with this link:' || char(10) ||
  'https://tinyurl.com/ACCESS-AY2425-T3-GA' || char(10) ||
  '' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '#FullThrottle' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Stanley Ng' || char(10) ||
  'As Per CSO-PNP Approved: OPA-08961',
  'archive','/dp-blast/images/frame5/internals.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('Full Throttle: ACCESS Grand Prix · Externals',
  '🔥We''re going full throttle🔥' || char(10) ||
  '' || char(10) ||
  'Hi! I''m [insert name], [insert position], and I’m geared up and ready to hit the gas because ACCESS is going to accelerate in this race! 🏎💨' || char(10) ||
  'We’re fueling up for an unforgettable ride—where ideas accelerate, friendships shift into high gear, and every turn brings a new adventure! Whether you’re a rookie on the track or a seasoned racer, this GA is your pit stop for purpose and power! 🏁🚦' || char(10) ||
  '' || char(10) ||
  '📅 July 9, 2025' || char(10) ||
  '🕔 5:00 PM' || char(10) ||
  '📍 A1403' || char(10) ||
  '' || char(10) ||
  'Pre-register for this event with this link:' || char(10) ||
  'https://tinyurl.com/ACCESS-AY2425-T3-GA' || char(10) ||
  '' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '#FullThrottle' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Stanley Ng' || char(10) ||
  'As Per CSO-PNP Approved: OPA-08961',
  'archive','/dp-blast/images/frame5/externals.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('Full Throttle: ACCESS Grand Prix · Logistics',
  '🔥We''re going full throttle🔥' || char(10) ||
  '' || char(10) ||
  'Hi! I''m [insert name], [insert position], and I’m geared up and ready to hit the gas because ACCESS is going to accelerate in this race! 🏎💨' || char(10) ||
  'We’re fueling up for an unforgettable ride—where ideas accelerate, friendships shift into high gear, and every turn brings a new adventure! Whether you’re a rookie on the track or a seasoned racer, this GA is your pit stop for purpose and power! 🏁🚦' || char(10) ||
  '' || char(10) ||
  '📅 July 9, 2025' || char(10) ||
  '🕔 5:00 PM' || char(10) ||
  '📍 A1403' || char(10) ||
  '' || char(10) ||
  'Pre-register for this event with this link:' || char(10) ||
  'https://tinyurl.com/ACCESS-AY2425-T3-GA' || char(10) ||
  '' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '#FullThrottle' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Stanley Ng' || char(10) ||
  'As Per CSO-PNP Approved: OPA-08961',
  'archive','/dp-blast/images/frame5/logistics.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('Full Throttle: ACCESS Grand Prix',
  '🔥We''re going full throttle🔥' || char(10) ||
  '' || char(10) ||
  'Hi! I''m [insert name], [insert position], and I’m geared up and ready to hit the gas because ACCESS is going to accelerate in this race! 🏎💨' || char(10) ||
  'We’re fueling up for an unforgettable ride—where ideas accelerate, friendships shift into high gear, and every turn brings a new adventure! Whether you’re a rookie on the track or a seasoned racer, this GA is your pit stop for purpose and power! 🏁🚦' || char(10) ||
  '' || char(10) ||
  '📅 July 9, 2025' || char(10) ||
  '🕔 5:00 PM' || char(10) ||
  '📍 A1403' || char(10) ||
  '' || char(10) ||
  'Pre-register for this event with this link:' || char(10) ||
  'https://tinyurl.com/ACCESS-AY2425-T3-GA' || char(10) ||
  '' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '#FullThrottle' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'Caption by: Stanley Ng' || char(10) ||
  'As Per CSO-PNP Approved: OPA-08961',
  'archive','/dp-blast/images/frame5/dp.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('BYTE: Beyond Your Technical Expertise 2025 · Internals',
  'Hi, I’m [Your Name], your [Position] from ACCESS 👋' || char(10) ||
  'BYTE 2025 isn’t your average tech seminar. 😎💻' || char(10) ||
  '' || char(10) ||
  'We''re not just talking tech; we''re unlocking career codes, debugging post-grad fears, and downloading the real stuff no syllabus ever taught us. This is where future engineers come to level up. Not just technically, but totally. 💥' || char(10) ||
  '' || char(10) ||
  '🗓️ August 2, 2025' || char(10) ||
  '📍 Zoom' || char(10) ||
  '🕒 1:00 PM – 4:00 PM' || char(10) ||
  '📃 Pre-Register Here: accessdlsu.com/BYTE-2025-PreReg' || char(10) ||
  '' || char(10) ||
  '#BYTE2025' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'As per CSO-PNP Approved: OPA-09990',
  'archive','/dp-blast/images/frame6/internals.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('BYTE: Beyond Your Technical Expertise 2025 · Externals',
  'Hi, I’m [Your Name], your [Position] from ACCESS 👋' || char(10) ||
  'BYTE 2025 isn’t your average tech seminar. 😎💻' || char(10) ||
  '' || char(10) ||
  'We''re not just talking tech; we''re unlocking career codes, debugging post-grad fears, and downloading the real stuff no syllabus ever taught us. This is where future engineers come to level up. Not just technically, but totally. 💥' || char(10) ||
  '' || char(10) ||
  '🗓️ August 2, 2025' || char(10) ||
  '📍 Zoom' || char(10) ||
  '🕒 1:00 PM – 4:00 PM' || char(10) ||
  '📃 Pre-Register Here: accessdlsu.com/BYTE-2025-PreReg' || char(10) ||
  '' || char(10) ||
  '#BYTE2025' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'As per CSO-PNP Approved: OPA-09990',
  'archive','/dp-blast/images/frame6/externals.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('BYTE: Beyond Your Technical Expertise 2025 · Operations',
  'Hi, I’m [Your Name], your [Position] from ACCESS 👋' || char(10) ||
  'BYTE 2025 isn’t your average tech seminar. 😎💻' || char(10) ||
  '' || char(10) ||
  'We''re not just talking tech; we''re unlocking career codes, debugging post-grad fears, and downloading the real stuff no syllabus ever taught us. This is where future engineers come to level up. Not just technically, but totally. 💥' || char(10) ||
  '' || char(10) ||
  '🗓️ August 2, 2025' || char(10) ||
  '📍 Zoom' || char(10) ||
  '🕒 1:00 PM – 4:00 PM' || char(10) ||
  '📃 Pre-Register Here: accessdlsu.com/BYTE-2025-PreReg' || char(10) ||
  '' || char(10) ||
  '#BYTE2025' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'As per CSO-PNP Approved: OPA-09990',
  'archive','/dp-blast/images/frame6/operations.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('BYTE: Beyond Your Technical Expertise 2025',
  'Hi, I’m [Your Name], your [Position] from ACCESS 👋' || char(10) ||
  'BYTE 2025 isn’t your average tech seminar. 😎💻' || char(10) ||
  '' || char(10) ||
  'We''re not just talking tech; we''re unlocking career codes, debugging post-grad fears, and downloading the real stuff no syllabus ever taught us. This is where future engineers come to level up. Not just technically, but totally. 💥' || char(10) ||
  '' || char(10) ||
  '🗓️ August 2, 2025' || char(10) ||
  '📍 Zoom' || char(10) ||
  '🕒 1:00 PM – 4:00 PM' || char(10) ||
  '📃 Pre-Register Here: accessdlsu.com/BYTE-2025-PreReg' || char(10) ||
  '' || char(10) ||
  '#BYTE2025' || char(10) ||
  '#ACCESS' || char(10) ||
  '#ACCESSCares' || char(10) ||
  '' || char(10) ||
  'Pub by: Ezekiel Inigo Santiago' || char(10) ||
  'As per CSO-PNP Approved: OPA-09990',
  'archive','/dp-blast/images/frame6/dp.png');
INSERT INTO dp_frames(title,caption,status,asset) VALUES ('Frosh Welcoming 2025',
  'Boss, Para po!!! 🛑' || char(10) ||
  '' || char(10) ||
  'Wow, I’m finally here! I’m (insert name), your personal jeep buddy and fellow commuter on this cool, amazing ride. 🚍💚' || char(10) ||
  '' || char(10) ||
  'So what’s the next stop? 🚏 Well, that’s a secret, but don’t you worry about it. 🤭' || char(10) ||
  '' || char(10) ||
  'Sit back 🪑, hold on tight and let’s enjoy every sakay, every bayad,  and para po moments together in this awesome journey ahead. The path is right ahead and I can’t wait to ride with all of you in this journey 🛄' || char(10) ||
  '' || char(10) ||
  '#FW2025' || char(10) ||
  '#SakayNa125' || char(10) ||
  '#LakbayLasalyano25' || char(10) ||
  '' || char(10) ||
  'Pub by: Xhane Batiller' || char(10) ||
  'Caption by: Johann Huang' || char(10) ||
  'As per FW-IMC Approved: FW25-0179',
  'archive','/dp-blast/images/frame7.png');
