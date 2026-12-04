// Kick It Healthy 3D: the quiz content.
// This is the file to edit when you want to change questions, answers or the jobs.
//
// Since the client meeting on 4 Dec 2026 the game is about real jobs at a football club
// ("the team behind the team"). Every question is a 50/50: one answer on the LEFT of the goal,
// one on the RIGHT. Kick (or tap) the side you think is right.
//
// Three age bands, picked on the start screen (Ben: visitors range from primary school to the elderly):
//   primary    under 11
//   secondary  11 to 16
//   adult      16+ and grown-ups (college, NEET groups, older visitors)
//
// Each question:
//   r    which round (job) it belongs to, counting from 0. See KIH_ROUNDS below.
//   q    the question
//   a    the two answers. PUT THE RIGHT ANSWER FIRST. The game swaps sides at random,
//        so the right answer is not always on the left.
//   why  the explanation shown after the shot

window.KIH_QUESTIONS = {
  primary: [
    {r:0, q:"What does a groundsperson look after?", a:["The pitch","The players' shirts"], why:"Groundspeople mow, water and repair the grass so it's perfect for every match."},
    {r:0, q:"How do groundspeople make stripes on the pitch?", a:["Mowing in different directions","Painting it with green paint"], why:"The grass bends one way or the other when it's mowed, so it looks light or dark."},
    {r:0, q:"After a match the grass has holes in it. What happens?", a:["The groundsperson fixes them","They stay there all season"], why:"Groundspeople fill the holes (called divots) and help new grass grow."},
    {r:1, q:"A player gets hurt. Who runs on to help?", a:["The physio","The referee's dog"], why:"The physio checks the player and helps them get better."},
    {r:1, q:"Why do players warm up before a match?", a:["To help stop injuries","To get a suntan"], why:"A warm-up gets muscles ready, so players are less likely to get hurt."},
    {r:1, q:"How does a player get better after an injury?", a:["Exercises a little bit at a time","Playing a whole match straight away"], why:"The physio gives small exercises that get harder each week until the player is ready."},
    {r:2, q:"What's the best drink when you're playing football?", a:["Water","Fizzy pop"], why:"Water is best. Fizzy drinks are full of sugar."},
    {r:2, q:"Which food gives players energy for the whole match?", a:["Pasta or rice","Sweets"], why:"Pasta and rice give energy slowly, so it lasts the whole game."},
    {r:2, q:"Why do players eat lots of fruit and veg?", a:["Vitamins keep them healthy","To make them taller overnight"], why:"Fruit and veg are full of vitamins. Aim for at least 5 a day, just like the players!"},
    {r:3, q:"What does a kit manager look after?", a:["Shirts, boots and kit","The ticket office"], why:"The kit manager makes sure every player has the right kit for every match."},
    {r:3, q:"Where does the kit manager hang the shirts on matchday?", a:["In the dressing room","In the car park"], why:"Each player's shirt is hung up on their peg before they arrive."},
    {r:3, q:"Why does the kit manager bring spare shirts?", a:["In case one gets torn or muddy","Because shirts shrink every match"], why:"If a shirt rips or gets covered in blood or mud, it's swapped quickly."}
  ],
  secondary: [
    {r:0, q:"Many top pitches are 'hybrid'. What does that mean?", a:["Real grass with plastic fibres woven in","All plastic grass"], why:"Hybrid pitches are mostly real grass, with plastic fibres that hold the roots together so the pitch lasts longer."},
    {r:0, q:"Why do stadiums wheel big lamps onto the pitch?", a:["To grow grass where the stands block the sun","To light up night matches"], why:"Grow lights give the grass the light it misses when big stands throw shade over it."},
    {r:0, q:"Roughly how long is the grass on a top football pitch?", a:["About 2 to 3 cm","About 10 cm"], why:"Short grass lets the ball roll fast and smooth. Groundspeople check it every day."},
    {r:1, q:"In RICE injury treatment, what does the I stand for?", a:["Ice","Injury"], why:"RICE is Rest, Ice, Compression, Elevation. Ice helps reduce swelling."},
    {r:1, q:"Your hamstrings are muscles in which part of your body?", a:["The back of your thigh","The front of your shin"], why:"Hamstring strains are one of the most common injuries physios treat in football."},
    {r:1, q:"Do physios only work in football?", a:["No, most work in the NHS","Yes, only in sport"], why:"Most physios work in hospitals and the NHS. Sport is just one place they can work."},
    {r:2, q:"What's protein's main job after training?", a:["Repairing muscles","Giving instant energy"], why:"Protein helps muscles repair and grow after exercise."},
    {r:2, q:"Why aren't energy drinks recommended for under-16s?", a:["Too much caffeine and sugar","Too much protein"], why:"They're high in caffeine and sugar, which can affect sleep, mood and heart rate."},
    {r:2, q:"Which of these foods is mainly carbohydrate?", a:["Pasta","Chicken"], why:"Pasta is a carbohydrate (energy). Chicken is mainly protein (repair)."},
    {r:3, q:"Why does a kit manager pack different studs?", a:["For different weather and pitches","Because players lose them on purpose"], why:"Wet, soft pitches need longer studs for grip. Hard pitches need shorter ones."},
    {r:3, q:"What happens to the kit straight after a match?", a:["Washed and checked for the next game","Thrown away"], why:"Everything is washed, dried, checked and repaired, often by the next morning."},
    {r:3, q:"Why does the kit manager travel to away games?", a:["To set up the away dressing room","To sell shirts to fans"], why:"They get there early so the away dressing room is ready before the players arrive."}
  ],
  adult: [
    {r:0, q:"Undersoil heating under a pitch mainly stops what?", a:["The pitch freezing","The grass growing too fast"], why:"Pipes or cables under the surface keep it from freezing, so winter matches can go ahead."},
    {r:0, q:"Which knowledge matters most to a groundsperson?", a:["Soil and plant science","Accounting"], why:"Groundspeople manage soil, grass health, drainage, pests and feeding. It's a science job outdoors."},
    {r:0, q:"A common way into groundsmanship is...", a:["A sports turf apprenticeship","A law degree"], why:"Many start as apprentices or assistants and train on the job, with college qualifications in sports turf."},
    {r:1, q:"To work as a physiotherapist in the UK you must register with...", a:["The HCPC","The FA"], why:"Physiotherapist is a protected title. You must be registered with the Health and Care Professions Council (HCPC)."},
    {r:1, q:"What is 'return to play'?", a:["A step-by-step plan back to matches","A replay of the match"], why:"Physios use graded stages, with tests at each one, before an injured player is cleared to play."},
    {r:1, q:"A physiotherapy degree apprenticeship lets you...", a:["Earn a wage while you study","Skip the degree"], why:"Degree apprentices work for an employer, such as an NHS trust, and study for the same degree."},
    {r:2, q:"Why do clubs weigh players before and after training?", a:["To see how much fluid they lost","To pick the team"], why:"Weight lost in a session is mostly sweat. Nutritionists use it to plan how much each player should drink."},
    {r:2, q:"Which job title is protected by law in the UK?", a:["Dietitian","Nutritionist"], why:"Only HCPC-registered professionals can call themselves a dietitian. 'Nutritionist' isn't protected, so look for a register such as SENr."},
    {r:2, q:"The NHS says adults should have no more than how much free sugar a day?", a:["30g","90g"], why:"30g is about 7 sugar cubes. One can of cola has about 35g."},
    {r:3, q:"As well as kit, kit managers often handle...", a:["Stock, orders and budgets","Player transfers"], why:"Kit managers order and track thousands of items a season and work with the club's kit supplier."},
    {r:3, q:"Names and numbers on match shirts must follow...", a:["League and competition rules","The kit manager's own choice"], why:"Each competition sets rules on lettering, numbers and badges, and the kit manager makes sure every shirt meets them."},
    {r:3, q:"Which skill matters most for a kit manager?", a:["Organisation and attention to detail","Public speaking"], why:"One missing sock or wrong shirt number can stop a player going on, so planning and checking is everything."}
  ]
};

// The real job behind each round. Shown on a card at the end of the round.
// quote / quoteBy: PLACEHOLDERS. Ben (Foundation of Light) is sending contacts for club staff in these roles.
// When we have a real quote, paste it in. The game only shows the quote when it isn't empty.
window.KIH_ROUNDS = [
  {name:"The pitch", host:"Groundsperson",
   job:"Groundspeople keep the pitch perfect all year: mowing, watering, repairing, marking lines and keeping it playable in all weather.",
   route:"Route in: sports turf apprenticeship or college course, then up from assistant groundsperson.",
   quote:"", quoteBy:"" /* PLACEHOLDER: quote from a club groundsperson */},
  {name:"Fit to play", host:"Physiotherapist",
   job:"Physiotherapists help players avoid injuries and get back on the pitch when they're hurt.",
   route:"Route in: physiotherapy degree or degree apprenticeship, then register with the HCPC.",
   quote:"", quoteBy:"" /* PLACEHOLDER: quote from a club physio */},
  {name:"Fuel up", host:"Performance nutritionist",
   job:"Performance nutritionists plan what players eat and drink so they have the energy to train, play and recover.",
   route:"Route in: degree in nutrition or sport science, then join a register such as SENr.",
   quote:"", quoteBy:"" /* PLACEHOLDER: quote from a club nutritionist or chef */},
  {name:"Matchday ready", host:"Kit manager",
   job:"Kit managers make sure every player has the right kit, boots and equipment for every training session and match, home and away.",
   route:"Route in: often starts as a kit assistant or volunteer. Organisation and a driving licence help.",
   quote:"", quoteBy:"" /* PLACEHOLDER: quote from the club kit manager */}
];

// Where the two answer boards sit inside the goal, in metres.
// x: 0 is the middle of the goal, the posts are at -3.66 and +3.66.
// y: 0 is the grass, the crossbar is at 2.44.
// Big boards, one per half of the goal, so a foam ball only has to go the right way.
window.KIH_TARGETS = { w:3.0, h:1.5, spots:[ {x:-1.85, y:1.2}, {x:1.85, y:1.2} ] };

// Age bands for the start screen.
window.KIH_AGES = [
  {id:"primary",   label:"Primary",   sub:"Under 11"},
  {id:"secondary", label:"Secondary", sub:"11 to 16"},
  {id:"adult",     label:"16+",       sub:"College and grown-ups"}
];
