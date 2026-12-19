// Luyện dạng đề Movers, trọng tâm là nhớ từ vựng. Toàn bộ câu hỏi do đội dự án tự soạn,
// KHÔNG lấy từ sách/đề có bản quyền. CHƯA có giáo viên duyệt.
// Mô tả hình giống startersExamData.js, thêm { img, than } (vật to đứng cạnh vật nhỏ).
import { EXAM_PARTS } from "./startersExamData";

const ODD_PART = { id: "odd", title: "Words · Odd one out", instruction: "Three go together. Tap the different one." };

export const MOVERS_PARTS = EXAM_PARTS.flatMap((part) => (part.id === "spell" ? [ODD_PART, part] : [part]));

const pics = (...names) => names.map((img) => ({ img }));
const tick = (say, question, options, answer) => ({ say, question, options, answer });
const note = (say, question, picture, options, answer) => ({ say, question, picture, options, answer });
const yesno = (picture, text, answer) => ({ picture, text, answer });
const odd = (options, answer, why) => ({ options: pics(...options), answer, why });
const spell = (word) => ({ word, picture: { img: word } });
const speak = (say, picture, model) => ({ say, picture, model });

export const MOVERS_TESTS = [
  {
    id: 1,
    title: "Test 1 · Animals",
    words: ["dolphin", "whale", "shark", "parrot", "panda", "kangaroo", "rabbit", "lion", "bear", "monkey", "elephant", "frog"],
    tick: [
      tick("Which animal did Lily see at the sea? She saw a dolphin.", "Which animal did Lily see?", pics("shark", "dolphin", "whale"), 1),
      tick("Which animal can talk? Jim's parrot can say hello.", "Which animal can talk?", pics("parrot", "rabbit", "frog"), 0),
      tick("Which animal jumps and carries its baby in a pocket? It is the kangaroo.", "Which animal is it?", pics("panda", "bear", "kangaroo"), 2),
      tick("Where is the rabbit? The rabbit is under the chair.", "Where is the rabbit?",
        [{ img: "rabbit", place: "next" }, { img: "rabbit", place: "under" }, { img: "rabbit", place: "on" }], 1),
      tick("How many pandas were at the zoo? There were three pandas.", "How many pandas were there?",
        [{ img: "panda", n: 3 }, { img: "panda", n: 2 }, { img: "panda", n: 4 }], 0),
    ],
    note: [
      note("My rabbit is called Daisy. D, A, I, S, Y.", "What is the rabbit's name?", { img: "rabbit" }, ["Daisy", "Lily", "Sally", "Vicky"], 0),
      note("The parrot's name is Charlie. C, H, A, R, L, I, E.", "What is the parrot's name?", { img: "parrot" }, ["Fred", "Charlie", "Jack", "Paul"], 1),
      note("How old is the lion? The lion is fifteen.", "How old is the lion?", { img: "lion" }, ["5", "13", "15", "50"], 2),
      note("How many sharks did Peter see? He saw two sharks.", "How many sharks did Peter see?", { img: "shark" }, ["1", "2", "3", "4"], 1),
      note("The bear eats a lot. It eats twelve fish a day.", "How many fish does the bear eat?", { img: "bear" }, ["2", "12", "20", "22"], 1),
    ],
    yesno: [
      yesno({ img: "whale", than: "frog" }, "The whale is bigger than the frog.", true),
      yesno({ img: "elephant", than: "rabbit" }, "The rabbit is bigger than the elephant.", false),
      yesno({ img: "panda" }, "This is a kangaroo.", false),
      yesno({ img: "monkey", holds: "banana" }, "The monkey has got a banana.", true),
      yesno({ img: "parrot", n: 2 }, "There are two parrots.", true),
    ],
    odd: [
      odd(["dolphin", "whale", "shark", "lion"], 3, "The lion does not live in the sea."),
      odd(["rabbit", "apple", "panda", "bear"], 1, "An apple is not an animal."),
      odd(["parrot", "bird", "duck", "frog"], 3, "A frog has not got wings."),
      odd(["banana", "cake", "kangaroo", "bread"], 2, "A kangaroo is not food."),
      odd(["elephant", "bike", "car", "truck"], 0, "You cannot drive an elephant. The others have got wheels."),
    ],
    spell: [spell("whale"), spell("shark"), spell("panda"), spell("lion"), spell("dolphin")],
    speak: [
      speak("What is this animal?", { img: "dolphin" }, "It is a dolphin."),
      speak("Where does a whale live?", { img: "whale" }, "A whale lives in the sea."),
      speak("Which is bigger, the bear or the rabbit?", { img: "bear", than: "rabbit" }, "The bear is bigger than the rabbit."),
      speak("Which animal do you like best? Why?", { img: "panda" }, "I like pandas best because they are funny."),
    ],
  },
  {
    id: 2,
    title: "Test 2 · Town and nature",
    words: ["bank", "hospital", "school", "station", "supermarket", "rainbow", "mountain", "island", "rock", "leaf", "map", "kite"],
    tick: [
      tick("Where did Sally go yesterday? She went to the hospital.", "Where did Sally go?", pics("bank", "hospital", "school"), 1),
      tick("Where can we buy milk? Let's go to the supermarket.", "Where are they going?", pics("supermarket", "station", "bank"), 0),
      tick("What did Fred see in the sky? He saw a rainbow.", "What did Fred see?", pics("kite", "balloon", "rainbow"), 2),
      tick("Where did Jane go on holiday? She went to a small island.", "Where did Jane go?", pics("mountain", "island", "school"), 1),
      tick("Where is the map? The map is on the chair.", "Where is the map?",
        [{ img: "map", place: "on" }, { img: "map", place: "under" }, { img: "map", place: "next" }], 0),
    ],
    note: [
      note("I go to Green Street School. Green, G, R, E, E, N.", "What is the name of the school?", { img: "school" }, ["Grey", "Green", "Great", "Grass"], 1),
      note("The train leaves the station at eleven o'clock.", "What time does the train leave?", { img: "station" }, ["7", "9", "11", "12"], 2),
      note("The mountain is called Black Rock. Black, B, L, A, C, K.", "What is the mountain's name?", { img: "mountain" }, ["Black Rock", "Blue Rock", "Big Rock", "Bear Rock"], 0),
      note("There are twenty trees on the island.", "How many trees are on the island?", { img: "island" }, ["2", "12", "20", "22"], 2),
      note("Mary's mum works at a bank. It is number thirty.", "What is the number of the bank?", { img: "bank" }, ["13", "30", "33", "3"], 1),
    ],
    yesno: [
      yesno({ img: "bank" }, "This is a hospital.", false),
      yesno({ img: "leaf", n: 3 }, "There are three leaves.", true),
      yesno({ img: "mountain", than: "rock" }, "The mountain is bigger than the rock.", true),
      yesno({ img: "sister", holds: "kite" }, "The girl has got a balloon.", false),
      yesno({ img: "rainbow" }, "This is a rainbow.", true),
    ],
    odd: [
      odd(["bank", "hospital", "school", "leaf"], 3, "A leaf is not a building."),
      odd(["mountain", "rock", "bike", "island"], 2, "A bike is not part of nature."),
      odd(["car", "truck", "bike", "supermarket"], 3, "You cannot drive a supermarket."),
      odd(["rainbow", "book", "map", "ticket"], 0, "A rainbow is not made of paper."),
      odd(["kite", "balloon", "bird", "rock"], 3, "A rock cannot fly."),
    ],
    spell: [spell("bank"), spell("school"), spell("rock"), spell("leaf"), spell("island")],
    speak: [
      speak("What can you see in the sky?", { img: "rainbow" }, "I can see a rainbow."),
      speak("What do people do at a hospital?", { img: "hospital" }, "Doctors help sick people there."),
      speak("Where can you catch a train?", { img: "station" }, "I can catch a train at the station."),
      speak("Where did you go last weekend?", { img: "supermarket" }, "I went to the supermarket with my mum."),
    ],
  },
  {
    id: 3,
    title: "Test 3 · Food",
    words: ["soup", "pasta", "salad", "sandwich", "cheese", "coffee", "bowl", "bread", "egg", "tomato", "grapes", "watermelon"],
    tick: [
      tick("What did Jack have for lunch? He had a sandwich.", "What did Jack have for lunch?", pics("pasta", "sandwich", "soup"), 1),
      tick("What does Mum drink in the morning? She drinks coffee.", "What does Mum drink?", pics("coffee", "milk", "soup"), 0),
      tick("What did Vicky not like? She didn't like the salad.", "What did Vicky not like?", pics("cheese", "bread", "salad"), 2),
      tick("What is Paul eating? He is eating pasta.", "What is Paul eating?", pics("rice", "pasta", "egg"), 1),
      tick("How many tomatoes do we need? We need four tomatoes.", "How many tomatoes do we need?",
        [{ img: "tomato", n: 4 }, { img: "tomato", n: 3 }, { img: "tomato", n: 5 }], 0),
    ],
    note: [
      note("The soup is for Peter. P, E, T, E, R.", "Who is the soup for?", { img: "soup" }, ["Paul", "Peter", "Pat", "Penny"], 1),
      note("This cheese sandwich costs five pounds.", "How much is the sandwich?", { img: "sandwich" }, ["4", "5", "9", "15"], 1),
      note("My aunt's café is called Lemon. L, E, M, O, N.", "What is the café called?", { img: "coffee" }, ["Melon", "Lemon", "Apple", "Mango"], 1),
      note("We bought eighteen eggs at the market.", "How many eggs did they buy?", { img: "egg" }, ["8", "18", "80", "81"], 1),
      note("Sally's favourite food is grapes. She ate thirty!", "How many grapes did Sally eat?", { img: "grapes" }, ["13", "20", "30", "33"], 2),
    ],
    yesno: [
      yesno({ img: "cheese" }, "This is bread.", false),
      yesno({ img: "watermelon", than: "egg" }, "The watermelon is bigger than the egg.", true),
      yesno({ img: "brother", holds: "bowl" }, "The boy has got a bowl.", true),
      yesno({ img: "sandwich", place: "under" }, "The sandwich is on the chair.", false),
      yesno({ img: "salad" }, "This is a salad.", true),
    ],
    odd: [
      odd(["soup", "coffee", "milk", "bread"], 3, "You do not drink bread."),
      odd(["apple", "grapes", "cheese", "banana"], 2, "Cheese is not a fruit."),
      odd(["bowl", "pasta", "salad", "sandwich"], 0, "You cannot eat a bowl."),
      odd(["egg", "cheese", "milk", "tomato"], 3, "A tomato does not come from an animal."),
      odd(["cake", "lion", "pasta", "soup"], 1, "A lion is not food."),
    ],
    spell: [spell("soup"), spell("pasta"), spell("salad"), spell("cheese"), spell("bowl")],
    speak: [
      speak("What is in the bowl?", { img: "soup" }, "There is soup in the bowl."),
      speak("What did you have for breakfast?", { img: "bread" }, "I had bread and an egg."),
      speak("Do you like salad? Why?", { img: "salad" }, "Yes, I do, because it is fresh."),
      speak("What must you do before you eat?", { img: "sandwich" }, "I must wash my hands."),
    ],
  },
  {
    id: 4,
    title: "Test 4 · Health and fun",
    words: ["headache", "temperature", "cough", "tooth", "present", "ticket", "scarf", "balloon", "kite", "treasure", "map", "shirt"],
    tick: [
      tick("What's the matter with Tom? He has got a headache.", "What's the matter with Tom?", pics("cough", "headache", "tooth"), 1),
      tick("What's the matter with Anna? She has got a temperature.", "What's the matter with Anna?", pics("temperature", "headache", "cough"), 0),
      tick("What did Grandma give Lucy? She gave her a scarf.", "What did Grandma give Lucy?", pics("shirt", "hat", "scarf"), 2),
      tick("What did the pirates find? They found some treasure.", "What did the pirates find?", pics("map", "treasure", "ticket"), 1),
      tick("How many balloons were at the party? There were five balloons.", "How many balloons were there?",
        [{ img: "balloon", n: 5 }, { img: "balloon", n: 4 }, { img: "balloon", n: 3 }], 0),
    ],
    note: [
      note("The doctor's name is Doctor Hill. H, I, L, L.", "What is the doctor's name?", { img: "temperature" }, ["Bill", "Hill", "Mill", "Ball"], 1),
      note("Jim's cinema ticket is for seat sixteen.", "What is Jim's seat number?", { img: "ticket" }, ["6", "16", "60", "61"], 1),
      note("The present is from Uncle Fred. F, R, E, D.", "Who is the present from?", { img: "present" }, ["Frank", "Ted", "Fred", "Ben"], 2),
      note("Jane has had a cough for three days.", "How many days has Jane had a cough?", { img: "cough" }, ["2", "3", "4", "7"], 1),
      note("The treasure has got one hundred gold coins.", "How many coins are there?", { img: "treasure" }, ["10", "90", "100", "1000"], 2),
    ],
    yesno: [
      yesno({ img: "tooth" }, "This is a tooth.", true),
      yesno({ img: "scarf" }, "This is a sweater.", false),
      yesno({ img: "sister", holds: "present" }, "The girl has got a present.", true),
      yesno({ img: "kite", place: "next" }, "The kite is under the chair.", false),
      yesno({ img: "balloon", n: 2 }, "There are two balloons.", true),
    ],
    odd: [
      odd(["headache", "cough", "balloon", "temperature"], 2, "A balloon does not make you ill."),
      odd(["scarf", "shirt", "hat", "ticket"], 3, "You cannot wear a ticket."),
      odd(["kite", "balloon", "tooth", "present"], 2, "A tooth is part of your body."),
      odd(["map", "book", "ticket", "shoe"], 3, "A shoe is not made of paper."),
      odd(["treasure", "cough", "map", "island"], 1, "A cough is not in a pirate story."),
    ],
    spell: [spell("kite"), spell("scarf"), spell("tooth"), spell("map"), spell("ticket")],
    speak: [
      speak("What's the matter with this person?", { img: "headache" }, "He has got a headache."),
      speak("What do you do when you have a cough?", { img: "cough" }, "I drink water and I stay at home."),
      speak("What would you like for your birthday?", { img: "present" }, "I would like a new bike."),
      speak("When do you wear a scarf?", { img: "scarf" }, "I wear a scarf when it is cold."),
    ],
  },
];
