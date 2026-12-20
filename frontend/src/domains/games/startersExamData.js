// Luyện dạng đề Starters (Listening, Reading & Writing). Toàn bộ câu hỏi do đội dự án tự soạn,
// KHÔNG lấy từ sách/đề có bản quyền. CHƯA có giáo viên duyệt.
// Hình: xem examImages.js. `words` là danh sách từ được học trước khi làm đề.
// Mô tả hình: { img, n } (lặp n lần) | { img, place: "on" | "under" | "next" } (so với cái ghế)
// | { img, holds } (người cầm đồ vật).

export const EXAM_PARTS = [
  { id: "tick", title: "Listening · Listen and tick", instruction: "Listen. Tap the right picture." },
  { id: "note", title: "Listening · Name or number", instruction: "Listen. Choose the name or the number." },
  { id: "yesno", title: "Reading · Yes or No", instruction: "Look and read. Is it yes or no?" },
  { id: "spell", title: "Reading & Writing · Make the word", instruction: "Look at the picture. Put the letters in order." },
  { id: "speak", title: "Speaking · Say it", instruction: "Listen to the question. Answer out loud.", unscored: true },
];

const tick = (say, question, options, answer) => ({ say, question, options, answer });
const note = (say, question, picture, options, answer) => ({ say, question, picture, options, answer });
const yesno = (picture, text, answer) => ({ picture, text, answer });
const spell = (word) => ({ word, picture: { img: word } });
const speak = (say, picture, model) => ({ say, picture, model });

export const STARTERS_TESTS = [
  {
    id: 1,
    title: "Test 1",
    words: ["ball", "car", "chair", "book", "dog", "teddy bear", "bike", "baby", "dad", "mom", "brother", "sister"],
    tick: [
      tick("Where is the ball? The ball is under the chair.", "Where is the ball?",
        [{ img: "ball", place: "on" }, { img: "ball", place: "under" }, { img: "ball", place: "next" }], 1),
      tick("How many cars are there? There are three cars.", "How many cars are there?",
        [{ img: "car", n: 2 }, { img: "car", n: 3 }, { img: "car", n: 4 }], 1),
      tick("What has Anna got? Anna has got a teddy bear.", "What has Anna got?",
        [{ img: "teddy bear" }, { img: "book" }, { img: "bike" }], 0),
      tick("Which shape does Tom like? Tom likes the blue triangle.", "Which shape does Tom like?",
        [{ img: "square" }, { img: "circle" }, { img: "triangle" }], 2),
      tick("Who is Sam playing with? Sam is playing with the baby.", "Who is Sam playing with?",
        [{ img: "dad" }, { img: "baby" }, { img: "mom" }], 1),
    ],
    note: [
      note("Look at this boy. What is his name? His name is Ben. B, E, N.", "What is the boy's name?",
        { img: "brother" }, ["Bill", "Ben", "Tom", "Sam"], 1),
      note("How old is the girl? She is seven.", "How old is the girl?",
        { img: "sister" }, ["5", "6", "7", "8"], 2),
      note("What is the dog's name? Its name is Lucky. L, U, C, K, Y.", "What is the dog's name?",
        { img: "dog" }, ["Lucky", "Lucy", "Nick", "Kim"], 0),
      note("How many books has May got? She has got four books.", "How many books has May got?",
        { img: "book" }, ["2", "3", "4", "5"], 2),
      note("Where does Kim live? She lives at number twelve.", "What is Kim's house number?",
        { img: "mom" }, ["2", "10", "12", "20"], 2),
    ],
    yesno: [
      yesno({ img: "dog" }, "This is a dog.", true),
      yesno({ img: "pencil", n: 2 }, "There are three pencils.", false),
      yesno({ img: "book", place: "on" }, "The book is on the chair.", true),
      yesno({ img: "heart" }, "This shape is a square.", false),
      yesno({ img: "brother", holds: "ball" }, "The boy has got a ball.", true),
    ],
    spell: [spell("car"), spell("dog"), spell("book"), spell("ball"), spell("chair")],
    speak: [
      speak("What is this?", { img: "car" }, "It is a car."),
      speak("What colour is the car?", { img: "car" }, "It is red."),
      speak("Where is the ball?", { img: "ball", place: "under" }, "The ball is under the chair."),
      speak("Do you like dogs?", { img: "dog" }, "Yes, I do. I like dogs."),
    ],
  },
  {
    id: 2,
    title: "Test 2",
    words: ["ball", "dog", "bike", "truck", "car", "pencil", "book", "heart", "circle", "rectangle", "teddy bear", "baby"],
    tick: [
      tick("Where is the dog? The dog is next to the chair.", "Where is the dog?",
        [{ img: "dog", place: "next" }, { img: "dog", place: "on" }, { img: "dog", place: "under" }], 0),
      tick("How many balls are there? There are five balls.", "How many balls are there?",
        [{ img: "ball", n: 3 }, { img: "ball", n: 4 }, { img: "ball", n: 5 }], 2),
      tick("What is Nick riding? Nick is riding his bike.", "What is Nick riding?",
        [{ img: "truck" }, { img: "car" }, { img: "bike" }], 2),
      tick("Which shape is green? The rectangle is green. Find the rectangle.", "Which shape is green?",
        [{ img: "rectangle" }, { img: "heart" }, { img: "circle" }], 0),
      tick("Which picture is Sue's brother? Her brother has got a car.", "Which one is Sue's brother?",
        [{ img: "brother", holds: "book" }, { img: "brother", holds: "car" }, { img: "brother", holds: "dog" }], 1),
    ],
    note: [
      note("Who is this girl? Her name is Anna. A, N, N, A.", "What is the girl's name?",
        { img: "sister" }, ["Ann", "Alice", "Anna", "May"], 2),
      note("How old is the baby? The baby is one.", "How old is the baby?",
        { img: "baby" }, ["1", "2", "3", "4"], 0),
      note("What is the teddy bear's name? His name is Bill. B, I, L, L.", "What is the teddy bear's name?",
        { img: "teddy bear" }, ["Ben", "Bill", "Tom", "Alex"], 1),
      note("How many pencils has Alex got? Alex has got six pencils.", "How many pencils has Alex got?",
        { img: "pencil" }, ["4", "5", "6", "7"], 2),
      note("What is Dad's name? His name is Sam. S, A, M.", "What is Dad's name?",
        { img: "dad" }, ["Sam", "Tom", "Ben", "Nick"], 0),
    ],
    yesno: [
      yesno({ img: "truck" }, "This is a bike.", false),
      yesno({ img: "teddy bear", n: 2 }, "There are two teddy bears.", true),
      yesno({ img: "car", place: "under" }, "The car is on the chair.", false),
      yesno({ img: "circle" }, "This shape is a circle.", true),
      yesno({ img: "sister", holds: "book" }, "The girl has got a pencil.", false),
    ],
    spell: [spell("bike"), spell("pencil"), spell("truck"), spell("baby"), spell("heart")],
    speak: [
      speak("How many balls can you see?", { img: "ball", n: 3 }, "I can see three balls."),
      speak("What has the boy got?", { img: "brother", holds: "book" }, "He has got a book."),
      speak("Where is the teddy bear?", { img: "teddy bear", place: "on" }, "The teddy bear is on the chair."),
      speak("Can you ride a bike?", { img: "bike" }, "Yes, I can. I can ride a bike."),
    ],
  },
  {
    id: 3,
    title: "Test 3 · Animals",
    words: ["cat", "monkey", "elephant", "giraffe", "tiger", "zebra", "frog", "duck", "horse", "spider", "fish", "bird"],
    tick: [
      tick("What is Lucy's favourite animal? Her favourite animal is the elephant.", "What is Lucy's favourite animal?",
        [{ img: "giraffe" }, { img: "elephant" }, { img: "horse" }], 1),
      tick("Where is the cat? The cat is under the chair.", "Where is the cat?",
        [{ img: "cat", place: "under" }, { img: "cat", place: "on" }, { img: "cat", place: "next" }], 0),
      tick("How many ducks can Ben see? He can see four ducks.", "How many ducks can Ben see?",
        [{ img: "duck", n: 2 }, { img: "duck", n: 3 }, { img: "duck", n: 4 }], 2),
      tick("Which animal is green? The frog is green.", "Which animal is green?",
        [{ img: "frog" }, { img: "tiger" }, { img: "sheep" }], 0),
      tick("What can Nick ride? Nick can ride a horse.", "What can Nick ride?",
        [{ img: "cow" }, { img: "spider" }, { img: "horse" }], 2),
    ],
    note: [
      note("This is my cat. Her name is Kim. K, I, M.", "What is the cat's name?",
        { img: "cat" }, ["Kim", "Ken", "May", "Sue"], 0),
      note("How many fish has Tom got? Tom has got five fish.", "How many fish has Tom got?",
        { img: "fish" }, ["3", "4", "5", "6"], 2),
      note("Look at my monkey. His name is Alex. A, L, E, X.", "What is the monkey's name?",
        { img: "monkey" }, ["Alex", "Alice", "Anna", "Ann"], 0),
      note("How old is the horse? The horse is nine.", "How old is the horse?",
        { img: "horse" }, ["7", "8", "9", "10"], 2),
      note("The bird's name is Sue. S, U, E.", "What is the bird's name?",
        { img: "bird" }, ["Sam", "Sue", "Tom", "Kim"], 1),
    ],
    yesno: [
      yesno({ img: "zebra" }, "This is a tiger.", false),
      yesno({ img: "giraffe" }, "This animal has got a long neck.", true),
      yesno({ img: "spider", n: 2 }, "There are two spiders.", true),
      yesno({ img: "frog", place: "on" }, "The frog is under the chair.", false),
      yesno({ img: "sister", holds: "cat" }, "The girl has got a cat.", true),
    ],
    spell: [spell("cat"), spell("frog"), spell("duck"), spell("zebra"), spell("monkey")],
    speak: [
      speak("What animal is this?", { img: "elephant" }, "It is an elephant."),
      speak("Is the elephant big or small?", { img: "elephant" }, "It is big."),
      speak("Where is the monkey?", { img: "monkey", place: "next" }, "The monkey is next to the chair."),
      speak("What is your favourite animal?", { img: "tiger" }, "My favourite animal is the tiger."),
    ],
  },
  {
    id: 4,
    title: "Test 4 · Food and clothes",
    words: ["apple", "banana", "bread", "cake", "egg", "rice", "milk", "watermelon", "dress", "shirt", "shoe", "socks"],
    tick: [
      tick("What does May want for lunch? She wants rice.", "What does May want for lunch?",
        [{ img: "bread" }, { img: "rice" }, { img: "egg" }], 1),
      tick("What is Sam drinking? Sam is drinking milk.", "What is Sam drinking?",
        [{ img: "milk" }, { img: "watermelon" }, { img: "cake" }], 0),
      tick("How many apples are there? There are three apples.", "How many apples are there?",
        [{ img: "apple", n: 5 }, { img: "apple", n: 4 }, { img: "apple", n: 3 }], 2),
      tick("What is Anna wearing today? Anna is wearing a dress.", "What is Anna wearing?",
        [{ img: "dress" }, { img: "jeans" }, { img: "coat" }], 0),
      tick("Where are Dad's shoes? His shoes are under the chair.", "Where are Dad's shoes?",
        [{ img: "shoe", place: "on" }, { img: "shoe", place: "next" }, { img: "shoe", place: "under" }], 2),
    ],
    note: [
      note("How many eggs does Mum want? She wants six eggs.", "How many eggs does Mum want?",
        { img: "egg" }, ["4", "5", "6", "7"], 2),
      note("How old is Tom today? Tom is eight.", "How old is Tom?",
        { img: "brother" }, ["6", "7", "8", "9"], 2),
      note("Look at the boy with the hat. His name is Nick. N, I, C, K.", "What is the boy's name?",
        { img: "brother", holds: "hat" }, ["Nick", "Bill", "Ben", "Sam"], 0),
      note("How many bananas has the monkey got? It has got two bananas.", "How many bananas has the monkey got?",
        { img: "monkey", holds: "banana" }, ["1", "2", "3", "4"], 1),
      note("My friend likes ice cream. Her name is Alice. A, L, I, C, E.", "What is her name?",
        { img: "sister", holds: "ice cream" }, ["Anna", "Alice", "Lucy", "May"], 1),
    ],
    yesno: [
      yesno({ img: "banana" }, "This is a banana.", true),
      yesno({ img: "grapes" }, "These are tomatoes.", false),
      yesno({ img: "socks" }, "These are socks.", true),
      yesno({ img: "shirt" }, "This is a coat.", false),
      yesno({ img: "brother", holds: "watermelon" }, "The boy has got a watermelon.", true),
    ],
    spell: [spell("apple"), spell("egg"), spell("cake"), spell("shoe"), spell("dress")],
    speak: [
      speak("What is this?", { img: "watermelon" }, "It is a watermelon."),
      speak("Do you like bananas?", { img: "banana" }, "Yes, I do. I like bananas."),
      speak("What is your favourite food?", { img: "bread" }, "My favourite food is bread."),
      speak("What are you wearing today?", { img: "shirt" }, "I am wearing a T-shirt."),
    ],
  },
];

// Câu hỏi của một đề theo đúng thứ tự: 4 phần có chấm điểm rồi tới Speaking.
export const examQuestions = (test, parts = EXAM_PARTS) =>
  parts.flatMap((part) => test[part.id].map((item) => ({ ...item, part })));
