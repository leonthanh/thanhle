// Luyện dạng đề Flyers, trọng tâm là nhớ từ vựng. Toàn bộ câu hỏi do đội dự án tự soạn,
// KHÔNG lấy từ sách/đề có bản quyền. CHƯA có giáo viên duyệt.
// Mô tả hình giống startersExamData.js / moversExamData.js.
import { MOVERS_PARTS } from "./moversExamData";
import { JOBS_AND_PLACES_SCENES } from "./flyersScenes";

const DEFINE_PART = { id: "define", title: "Reading · What is it?", instruction: "Read the sentence. Choose the word." };

export const FLYERS_PARTS = MOVERS_PARTS.flatMap((part) => (part.id === "odd" ? [DEFINE_PART, part] : [part]));

const pics = (...names) => names.map((img) => ({ img }));
const tick = (say, question, options, answer) => ({ say, question, options, answer });
const note = (say, question, picture, options, answer) => ({ say, question, picture, options, answer });
const yesno = (picture, text, answer) => ({ picture, text, answer });
const define = (text, options, answer) => ({ text, options, answer });
const odd = (options, answer, why) => ({ options: pics(...options), answer, why });
const spell = (word) => ({ word, picture: { img: word } });
const speak = (say, picture, model) => ({ say, picture, model });

export const FLYERS_TESTS = [
  {
    id: 1,
    title: "Test 1 · Jobs and places",
    art: JOBS_AND_PLACES_SCENES,
    words: ["pilot", "singer", "mechanic", "police officer", "painter", "cook", "airport", "circus", "factory", "museum", "castle", "post office"],
    tick: [
      tick("What does Robert want to be when he grows up? He wants to be a pilot.", "What does Robert want to be?", pics("cook", "pilot", "painter"), 1),
      tick("Our car stopped yesterday, so Dad called a mechanic.", "Who did Dad call?", pics("mechanic", "singer", "police officer"), 0),
      tick("Where did Emma go last Saturday? She saw some old things at the museum.", "Where did Emma go?", pics("factory", "circus", "museum"), 2),
      tick("Harry is going to send a parcel, so he is walking to the post office.", "Where is Harry going?", pics("airport", "post office", "castle"), 1),
      tick("Who helped the lost boy? A kind police officer helped him.", "Who helped the boy?", pics("police officer", "cook", "pilot"), 0),
    ],
    note: [
      note("The singer's name is Sophia. S, O, P, H, I, A.", "What is the singer's name?", { img: "singer" }, ["Sarah", "Sophia", "Sally", "Helen"], 1),
      note("The plane to London leaves the airport at quarter past nine.", "When does the plane leave?", { img: "airport" }, ["8:45", "9:15", "9:30", "9:45"], 1),
      note("The castle is five hundred years old.", "How old is the castle?", { img: "castle" }, ["50", "150", "500", "515"], 2),
      note("Our cook comes from Scotland.", "Where does the cook come from?", { img: "cook" }, ["England", "Scotland", "Spain", "France"], 1),
      note("Tickets for the circus cost twelve pounds.", "How much is a circus ticket?", { img: "circus" }, ["2", "12", "20", "22"], 1),
    ],
    yesno: [
      yesno({ img: "factory" }, "This is a castle.", false),
      yesno({ img: "painter" }, "The painter is painting a river.", true),
      yesno({ img: "pilot" }, "The pilot is working in a kitchen.", false),
      yesno({ img: "police officer" }, "The police officer is helping two children.", true),
      yesno({ img: "museum" }, "There is a dinosaur skeleton in the museum.", true),
    ],
    define: [
      define("This person flies a plane.", ["pilot", "mechanic", "waiter"], 0),
      define("This person repairs cars and machines.", ["painter", "mechanic", "singer"], 1),
      define("Planes take off and land at this place.", ["station", "factory", "airport"], 2),
      define("You can see very old and interesting things here.", ["museum", "office", "circus"], 0),
      define("Many people make things with machines here.", ["theatre", "factory", "castle"], 1),
    ],
    odd: [
      odd(["pilot", "cook", "painter", "castle"], 3, "A castle is not a job."),
      odd(["museum", "factory", "singer", "airport"], 2, "A singer is not a place."),
      odd(["police officer", "factory", "mechanic", "cook"], 1, "A factory is not a person."),
      odd(["pilot", "police officer", "mechanic", "circus"], 3, "A circus is not a person."),
      odd(["airport", "museum", "castle", "cook"], 3, "A cook is not a place."),
    ],
    spell: [spell("pilot"), spell("circus"), spell("museum"), spell("castle"), spell("factory")],
    speak: [
      speak("What does this person do?", { img: "cook" }, "A cook makes food."),
      speak("What would you like to be when you grow up? Why?", { img: "pilot" }, "I would like to be a pilot because I want to fly."),
      speak("Which museum or castle have you visited?", { img: "castle" }, "I visited an old castle with my family last summer."),
      speak("What can you see at a circus?", { img: "circus" }, "I can see clowns and people doing amazing things."),
    ],
  },
  {
    id: 2,
    title: "Test 2 · Nature and animals",
    words: ["desert", "planet", "storm", "ice", "volcano", "butterfly", "octopus", "swan", "insect", "dinosaur", "eagle", "camel"],
    tick: [
      tick("What did Oliver see in the garden? He saw a beautiful butterfly.", "What did Oliver see?", pics("swan", "butterfly", "eagle"), 1),
      tick("Which animal can carry people across the desert? A camel can.", "Which animal is it?", pics("camel", "dinosaur", "octopus"), 0),
      tick("What was the weather like last night? There was a big storm.", "What was the weather like?", pics("ice", "volcano", "storm"), 2),
      tick("Katy's project is not about animals. It is about a planet.", "What is Katy's project about?", pics("dinosaur", "planet", "insect"), 1),
      tick("How many swans were on the lake? There were four swans.", "How many swans were there?",
        [{ img: "swan", n: 4 }, { img: "swan", n: 3 }, { img: "swan", n: 2 }], 0),
    ],
    note: [
      note("The volcano is called Mount Kirk. K, I, R, K.", "What is the volcano's name?", { img: "volcano" }, ["Mount Park", "Mount Kirk", "Mount Kite", "Mount Bird"], 1),
      note("An octopus has got eight arms.", "How many arms has an octopus got?", { img: "octopus" }, ["6", "8", "10", "18"], 1),
      note("This dinosaur lived seventy million years ago.", "How many million years ago did it live?", { img: "dinosaur" }, ["17", "60", "70", "77"], 2),
      note("My camel is called Humphrey. H, U, M, P, H, R, E, Y.", "What is the camel's name?", { img: "camel" }, ["Harry", "Humphrey", "Henry", "Holly"], 1),
      note("It is very cold today. It is minus three, so there is ice.", "What is the temperature?", { img: "ice" }, ["3", "-3", "13", "-13"], 1),
    ],
    yesno: [
      yesno({ img: "eagle" }, "This is a swan.", false),
      yesno({ img: "desert" }, "It is usually very hot and dry in this place.", true),
      yesno({ img: "dinosaur", than: "insect" }, "The insect is bigger than the dinosaur.", false),
      yesno({ img: "butterfly", n: 3 }, "There are three butterflies.", true),
      yesno({ img: "octopus" }, "This animal lives in the sea.", true),
    ],
    define: [
      define("A very large, dry place with a lot of sand.", ["cave", "desert", "planet"], 1),
      define("A big bird with very good eyes. It hunts other animals.", ["eagle", "swan", "butterfly"], 0),
      define("The Earth is one of these.", ["star", "moon", "planet"], 2),
      define("A very big animal that lived a long, long time ago.", ["camel", "dinosaur", "octopus"], 1),
      define("Bad weather with strong wind and a lot of rain.", ["storm", "fog", "snow"], 0),
    ],
    odd: [
      odd(["swan", "eagle", "butterfly", "camel"], 3, "A camel cannot fly."),
      odd(["desert", "volcano", "planet", "spoon"], 3, "A spoon is not part of nature."),
      odd(["octopus", "storm", "dinosaur", "insect"], 1, "A storm is not an animal."),
      odd(["eagle", "swan", "camel", "ice"], 3, "Ice is not an animal."),
      odd(["butterfly", "insect", "eagle", "volcano"], 3, "A volcano is not alive."),
    ],
    spell: [spell("desert"), spell("planet"), spell("storm"), spell("camel"), spell("eagle")],
    speak: [
      speak("What is the weather like in this picture?", { img: "storm" }, "There is a storm with rain and lightning."),
      speak("Have you ever seen a swan? Where?", { img: "swan" }, "Yes, I have. I saw one on a lake."),
      speak("Which is more dangerous, a dinosaur or a butterfly?", { img: "dinosaur", than: "butterfly" }, "A dinosaur is more dangerous than a butterfly."),
      speak("What would you take to the desert?", { img: "desert" }, "I would take a lot of water and a hat."),
    ],
  },
  {
    id: 3,
    title: "Test 3 · Things for a trip",
    words: ["backpack", "suitcase", "tent", "umbrella", "glove", "key", "knife", "spoon", "scissors", "envelope", "newspaper", "map"],
    tick: [
      tick("What has Sarah forgotten? She has forgotten her umbrella.", "What has Sarah forgotten?", pics("glove", "umbrella", "backpack"), 1),
      tick("Where did the family sleep? They slept in a tent.", "Where did they sleep?", pics("tent", "castle", "factory"), 0),
      tick("George couldn't open the door because he had lost his key.", "What had George lost?", pics("knife", "map", "key"), 2),
      tick("What is Dad reading? He is reading the newspaper.", "What is Dad reading?", pics("envelope", "newspaper", "map"), 1),
      tick("Where is the backpack? It is under the chair.", "Where is the backpack?",
        [{ img: "backpack", place: "under" }, { img: "backpack", place: "on" }, { img: "backpack", place: "next" }], 0),
    ],
    note: [
      note("The suitcase belongs to Mr Brook. B, R, O, O, K.", "Whose suitcase is it?", { img: "suitcase" }, ["Mr Book", "Mr Brook", "Mr Black", "Mr Brown"], 1),
      note("We are going camping on the twenty-first of June.", "When are they going camping?", { img: "tent" }, ["1 June", "12 June", "21 June", "21 July"], 2),
      note("The key is for room thirty-four.", "What is the room number?", { img: "key" }, ["24", "34", "43", "44"], 1),
      note("My new backpack cost eighteen pounds.", "How much was the backpack?", { img: "backpack" }, ["8", "18", "80", "81"], 1),
      note("Send the letter to fifty Station Road.", "What is the house number?", { img: "envelope" }, ["15", "50", "55", "5"], 1),
    ],
    yesno: [
      yesno({ img: "suitcase" }, "This is a backpack.", false),
      yesno({ img: "scissors" }, "You can cut paper with these.", true),
      yesno({ img: "glove" }, "You wear this on your foot.", false),
      yesno({ img: "sister", holds: "umbrella" }, "The girl has got an umbrella.", true),
      yesno({ img: "spoon", place: "on" }, "The spoon is on the chair.", true),
    ],
    define: [
      define("You use this to open a locked door.", ["comb", "key", "glue"], 1),
      define("You put your clothes in this when you go on holiday.", ["suitcase", "envelope", "bowl"], 0),
      define("You put a letter inside this.", ["newspaper", "diary", "envelope"], 2),
      define("You can sleep in this when you go camping.", ["backpack", "tent", "umbrella"], 1),
      define("You eat soup with this.", ["spoon", "knife", "scissors"], 0),
    ],
    odd: [
      odd(["knife", "spoon", "scissors", "newspaper"], 3, "A newspaper is not made of metal."),
      odd(["backpack", "suitcase", "key", "envelope"], 2, "You cannot put things inside a key."),
      odd(["newspaper", "map", "envelope", "glove"], 3, "A glove is not made of paper."),
      odd(["umbrella", "glove", "scarf", "knife"], 3, "A knife does not keep you warm or dry."),
      odd(["tent", "castle", "spoon", "factory"], 2, "You cannot go inside a spoon."),
    ],
    spell: [spell("tent"), spell("knife"), spell("glove"), spell("umbrella"), spell("scissors")],
    speak: [
      speak("What do you use this for?", { img: "scissors" }, "I use scissors to cut paper."),
      speak("What do you put in your backpack?", { img: "backpack" }, "I put my books and my water bottle in it."),
      speak("Have you ever slept in a tent?", { img: "tent" }, "No, I haven't, but I would like to."),
      speak("When do you need an umbrella?", { img: "umbrella" }, "I need an umbrella when it is raining."),
    ],
  },
  {
    id: 4,
    title: "Test 4 · School, food and hobbies",
    words: ["calendar", "dictionary", "diary", "geography", "science", "butter", "honey", "salt", "cheese", "chess", "drum", "violin"],
    tick: [
      tick("Which instrument does Lucy play? She plays the violin.", "Which instrument does Lucy play?", pics("drum", "violin", "chess"), 1),
      tick("What did Michael put on his bread? He put some honey on it.", "What did Michael put on his bread?", pics("honey", "butter", "cheese"), 0),
      tick("What lesson did Holly have first? She had science.", "What lesson did Holly have first?", pics("geography", "drum", "science"), 2),
      tick("Richard didn't know a word, so he looked in his dictionary.", "Where did Richard look?", pics("diary", "dictionary", "calendar"), 1),
      tick("What did Betty play with Grandpa? They played chess.", "What did they play?", pics("chess", "drum", "violin"), 0),
    ],
    note: [
      note("Our science teacher is Miss Wyatt. W, Y, A, T, T.", "What is the teacher's name?", { img: "science" }, ["Miss White", "Miss Wyatt", "Miss Watt", "Miss Young"], 1),
      note("The geography lesson starts at half past ten.", "When does the lesson start?", { img: "geography" }, ["9:30", "10:00", "10:30", "11:30"], 2),
      note("Mark the calendar. The exam is on the thirteenth of May.", "What date is the exam?", { img: "calendar" }, ["3 May", "13 May", "30 May", "31 May"], 1),
      note("I write in my diary for fifteen minutes every evening.", "How many minutes?", { img: "diary" }, ["5", "15", "50", "55"], 1),
      note("William has been playing the drum for four years.", "How many years has William played the drum?", { img: "drum" }, ["2", "4", "5", "14"], 1),
    ],
    yesno: [
      yesno({ img: "butter" }, "This is cheese.", false),
      yesno({ img: "violin" }, "This is a musical instrument.", true),
      yesno({ img: "salt" }, "This food is very sweet.", false),
      yesno({ img: "honey" }, "Bees make this.", true),
      yesno({ img: "brother", holds: "drum" }, "The boy has got a drum.", true),
    ],
    define: [
      define("A book that tells you what words mean.", ["diary", "calendar", "dictionary"], 2),
      define("You write about your day in this.", ["diary", "timetable", "newspaper"], 0),
      define("You learn about countries, rivers and mountains in this lesson.", ["history", "geography", "science"], 1),
      define("You put this white thing on food. It is not sweet.", ["salt", "sugar", "flour"], 0),
      define("A game for two people with a king and a queen.", ["concert", "chess", "cartoon"], 1),
    ],
    odd: [
      odd(["butter", "honey", "cheese", "violin"], 3, "You cannot eat a violin."),
      odd(["drum", "violin", "salt", "guitar"], 2, "Salt is not a musical instrument."),
      odd(["diary", "dictionary", "honey", "newspaper"], 2, "You cannot read honey."),
      odd(["science", "geography", "dictionary", "tent"], 3, "A tent is not for school lessons."),
      odd(["butter", "cheese", "chess", "milk"], 2, "Chess is a game, not food."),
    ],
    spell: [spell("honey"), spell("butter"), spell("chess"), spell("violin"), spell("diary")],
    speak: [
      speak("What can you do with this?", { img: "dictionary" }, "I can find the meaning of new words."),
      speak("Which is your favourite school subject? Why?", { img: "science" }, "My favourite subject is science because it is interesting."),
      speak("Can you play a musical instrument?", { img: "violin" }, "No, I can't, but I want to learn the violin."),
      speak("What did you eat for breakfast this morning?", { img: "honey" }, "I ate some bread with butter and honey."),
    ],
  },
];
