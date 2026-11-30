// Kick It Healthy 3D: the quiz content.
// This is the file to edit when you want to change questions, answers or the jobs.
// It is a copy of the content in game/index.html, so the 2D and 3D games ask the same things.
//
// Each question:
//   r    which round it belongs to (0 = Fuel up, 1 = Fit to play, 2 = Mind games)
//   q    the question
//   a    the answers. Young squad has 3, teen squad has 6 (one per target in the goal)
//   c    which answer is right, counting from 0 (so c:1 means the second answer)
//   why  the explanation shown after the shot

window.KIH_QUESTIONS = {
  young: [
    {r:0, q:"How many portions of fruit and veg should you eat every day?", a:["1","At least 5","20"], c:1, why:"Aim for at least 5 portions of fruit and veg every day."},
    {r:0, q:"What's the best drink when you're playing football?", a:["Water","Fizzy drink","Energy drink"], c:0, why:"Water is best. Fizzy and energy drinks are full of sugar."},
    {r:0, q:"Which food gives you energy for the whole match?", a:["Sweets","Crisps","Pasta"], c:2, why:"Pasta gives you energy slowly, so it lasts the whole game."},
    {r:1, q:"What should you do before you play?", a:["Sit still","Warm up","Eat a big meal"], c:1, why:"A warm-up gets your body ready and stops you getting hurt."},
    {r:1, q:"How long should you be active every day?", a:["60 minutes","5 minutes","No time at all"], c:0, why:"Try to be active for about an hour every day. Football counts!"},
    {r:1, q:"You hurt your ankle. What should you do?", a:["Keep playing","Run it off","Stop and tell an adult"], c:2, why:"Stop, rest it and tell an adult. Playing on can make it worse."},
    {r:2, q:"How much sleep do kids your age need?", a:["4 hours","9 to 12 hours","20 hours"], c:1, why:"Kids need about 9 to 12 hours of sleep to grow and feel great."},
    {r:2, q:"You feel nervous before a match. What helps?", a:["Big deep breaths","Shouting","Skipping breakfast"], c:0, why:"Slow, deep breaths help you feel calm. Footballers do it too!"},
    {r:2, q:"What helps you sleep well?", a:["Gaming late","Fizzy drink","Screens off early"], c:2, why:"Turning screens off before bed helps your brain get ready to sleep."}
  ],
  teen: [
    {r:0, q:"What's the most free sugar people aged 11+ should have a day?", a:["10g","120g","30g","200g","60g","90g"], c:2, why:"The NHS says no more than 30g of free sugar a day for 11+, about 7 sugar cubes. One can of cola has about 35g."},
    {r:0, q:"What's protein's main job after training?", a:["Instant energy","Repair muscles","Hydrate you","Burn fat","Store vitamins","Better eyesight"], c:1, why:"Protein helps your muscles repair and grow after exercise."},
    {r:0, q:"Why aren't energy drinks recommended for under-16s?", a:["Too much protein","Too cold","Too many vitamins","Too much caffeine","Not fizzy enough","Too salty"], c:3, why:"They're high in caffeine and sugar, which can affect sleep, mood and heart rate."},
    {r:1, q:"What does the E in RICE injury treatment stand for?", a:["Exercise","Energy","Effort","Ease","Elevation","Extension"], c:4, why:"RICE is Rest, Ice, Compression, Elevation. Raising the injury helps reduce swelling."},
    {r:1, q:"Which of these is a dynamic warm-up?", a:["Leg swings","Sitting stretch","Lying down","Holding a stretch","Standing still","A nap"], c:0, why:"Dynamic warm-ups use movement, like leg swings and high knees, to get muscles ready."},
    {r:1, q:"UK guidance: young people should average at least how much activity a day?", a:["10 minutes","20 minutes","30 minutes","45 minutes","5 minutes","60 minutes"], c:5, why:"The UK Chief Medical Officers say 5 to 18 year olds should average at least 60 minutes a day."},
    {r:2, q:"How many hours of sleep do teenagers need?", a:["4 to 5","5 to 6","6 to 7","8 to 10","12 to 14","15+"], c:3, why:"Teenagers need about 8 to 10 hours to recover, learn and stay focused."},
    {r:2, q:"Screen light at night reduces which sleep hormone?", a:["Adrenaline","Insulin","Melatonin","Oestrogen","Thyroxine","Glucagon"], c:2, why:"Blue light from screens reduces melatonin, the hormone that makes you sleepy."},
    {r:2, q:"In box breathing, how many seconds is each step?", a:["1","2","10","20","4","30"], c:4, why:"Box breathing: in for 4, hold for 4, out for 4, hold for 4. It calms nerves before big moments."}
  ]
};

// The real job behind each round. Shown on a card at the end of the round.
window.KIH_ROUNDS = [
  {name:"Fuel up", host:"Sports nutritionist", job:"Sports nutritionists plan what players eat and drink so they have the energy to train, play and recover.", route:"Route in: college course in sport or science, then a nutrition degree or apprenticeship."},
  {name:"Fit to play", host:"Physiotherapist", job:"Physiotherapists help players avoid injuries and get back on the pitch when they're hurt.", route:"Route in: college course in sport or science, then a physiotherapy degree or degree apprenticeship."},
  {name:"Mind games", host:"Sports psychologist", job:"Sports psychologists help players stay calm, confident and focused under pressure.", route:"Route in: college course, then a psychology degree and further training."}
];

// Where the answer targets sit inside the goal, in metres.
// x: 0 is the middle of the goal, the posts are at -3.66 and +3.66.
// y: 0 is the grass, the crossbar is at 2.44.
// The order matches the answers above (first answer goes in the first spot).
window.KIH_TARGETS = {
  young: { w:1.7, h:0.78, spots:[ {x:-2.45, y:0.95}, {x:0, y:2.0}, {x:2.45, y:0.95} ] },
  teen:  { w:1.3, h:0.62, spots:[ {x:-2.6, y:1.85}, {x:-1.05, y:1.95}, {x:-2.6, y:0.75}, {x:2.6, y:1.85}, {x:1.05, y:1.95}, {x:2.6, y:0.75} ] }
};
