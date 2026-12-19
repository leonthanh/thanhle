// Luyện dạng đề PET (B1 Preliminary), trọng tâm là nhớ từ vựng. Toàn bộ câu hỏi do đội dự án tự soạn,
// KHÔNG lấy từ sách/đề có bản quyền. CHƯA có giáo viên duyệt.
// Tranh cảnh không ghép được số lượng hay vị trí, nên mọi hình chỉ gọi { img }.
import { KET_PARTS } from "./ketExamData";

export const PET_PARTS = KET_PARTS;

const pics = (...names) => names.map((img) => ({ img }));
const tick = (say, question, options, answer) => ({ say, question, options, answer });
const note = (say, question, img, options, answer) => ({ say, question, picture: { img }, options, answer });
const yesno = (img, text, answer) => ({ picture: { img }, text, answer });
const choose = (text, options, answer) => ({ text, options, answer });
const odd = (options, answer, why) => ({ options: pics(...options), answer, why });
const spell = (word) => ({ word, picture: { img: word } });
const speak = (say, img, model) => ({ say, picture: { img }, model });

export const PET_TESTS = [
  {
    id: 1,
    title: "Test 1 · Clothes and accessories",
    words: ["blouse", "bracelet", "button", "cotton", "earring", "jewellery", "necklace", "pocket", "raincoat", "scarf", "sweater", "umbrella"],
    tick: [
      tick("I was going to wear a T-shirt, but it's cold today, so I've put on a sweater.", "What is the speaker wearing?", pics("blouse", "sweater", "raincoat"), 1),
      tick("I can't find my ticket anywhere. Oh, wait, it was in my pocket all the time!", "Where was the ticket?", pics("pocket", "jewellery", "umbrella"), 0),
      tick("Take your raincoat. An umbrella is no use when it's as windy as this.", "What should the friend take?", pics("umbrella", "scarf", "raincoat"), 2),
      tick("Gran wanted to give me a necklace, but in the end she chose a bracelet.", "What did Gran give?", pics("necklace", "bracelet", "earring"), 1),
      tick("My shirt looked fine until one of the buttons came off.", "What came off?", pics("button", "pocket", "bracelet"), 0),
    ],
    note: [
      note("This silk blouse was forty-five pounds, but I got it for half price, twenty-two fifty.", "How much did the speaker pay for the blouse?", "blouse", ["£45.00", "£22.50", "£22.15", "£25.20"], 1),
      note("The jewellery shop on Harvey Street closes at quarter to six.", "When does the shop close?", "jewellery", ["5:15", "5:45", "6:15", "6:45"], 1),
      note("Look for the cotton shirts on the third floor, next to the shoes.", "Which floor are the cotton shirts on?", "cotton", ["first", "second", "third", "fourth"], 2),
      note("I lost an earring at Mrs Doyle's party. That's D, O, Y, L, E.", "Whose party was it?", "earring", ["Mrs Dale's", "Mrs Doyle's", "Mrs Dolly's", "Mrs Boyle's"], 1),
      note("The scarf took my aunt nearly three weeks to make.", "How long did it take to make the scarf?", "scarf", ["3 days", "about 2 weeks", "nearly 3 weeks", "over 3 months"], 2),
    ],
    yesno: [
      yesno("umbrella", "This can protect you from the rain.", true),
      yesno("bracelet", "People usually wear this round their neck.", false),
      yesno("sweater", "You would probably wear this in cold weather.", true),
      yesno("button", "This is used for cutting material.", false),
      yesno("cotton", "This is a plant that can be made into clothes.", true),
    ],
    gap: [
      choose("That colour really ___ you. You should buy it.", ["fits", "suits", "matches"], 1),
      choose("Can I ___ these jeans on, please?", ["try", "put", "wear"], 0),
      choose("The bracelet is made ___ silver.", ["from in", "by", "of"], 2),
      choose("I'd rather ___ something comfortable tonight.", ["to wear", "wear", "wearing"], 1),
      choose("This sweater is too small. Have you got it in a larger ___?", ["size", "number", "measure"], 0),
    ],
    define: [
      choose("A coat that keeps you dry in wet weather.", ["sweater", "raincoat", "blouse"], 1),
      choose("A piece of jewellery that you wear round your wrist.", ["bracelet", "necklace", "earring"], 0),
      choose("A small bag sewn into your clothes for carrying things.", ["button", "purse", "pocket"], 2),
      choose("A shirt for women.", ["scarf", "blouse", "belt"], 1),
      choose("Rings, necklaces and bracelets are all examples of this.", ["jewellery", "clothing", "cotton"], 0),
    ],
    odd: [
      odd(["bracelet", "necklace", "earring", "raincoat"], 3, "A raincoat is not jewellery."),
      odd(["blouse", "sweater", "raincoat", "necklace"], 3, "A necklace is not a piece of clothing."),
      odd(["button", "pocket", "blouse", "umbrella"], 3, "An umbrella is not part of a shirt."),
      odd(["scarf", "sweater", "raincoat", "earring"], 3, "An earring does not keep you warm or dry."),
      odd(["jewellery", "bracelet", "necklace", "cotton"], 3, "Cotton is a material, not jewellery."),
    ],
    spell: [spell("blouse"), spell("bracelet"), spell("necklace"), spell("raincoat"), spell("jewellery")],
    speak: [
      speak("What do you usually wear at the weekend? Why?", "sweater", "I usually wear jeans and a sweater because they are comfortable."),
      speak("Do you like wearing jewellery?", "jewellery", "Not much, but I sometimes wear a bracelet that my friend gave me."),
      speak("What do you wear when it rains?", "raincoat", "When it rains, I wear a raincoat and waterproof shoes."),
      speak("Is it better to buy clothes online or in a shop?", "blouse", "I think a shop is better because you can try things on."),
    ],
  },
  {
    id: 2,
    title: "Test 2 · Technology and school",
    words: ["calculator", "keyboard", "laptop", "mouse", "printer", "screen", "webcam", "password", "laboratory", "diploma", "biology", "chemistry"],
    tick: [
      tick("I wanted to take my desktop computer, but it's far too heavy, so I've packed my laptop.", "What has the speaker packed?", pics("keyboard", "laptop", "screen"), 1),
      tick("You can't see me because my webcam isn't working.", "What is not working?", pics("webcam", "printer", "mouse"), 0),
      tick("I've finished my essay, but I can't print it. The printer has run out of paper.", "What has run out of paper?", pics("calculator", "screen", "printer"), 2),
      tick("Don't work it out on paper. It's much quicker with a calculator.", "What should the friend use?", pics("keyboard", "calculator", "mouse"), 1),
      tick("Our first lesson after lunch is chemistry, and we're going to mix some liquids.", "Which lesson is after lunch?", pics("chemistry", "biology", "diploma"), 0),
    ],
    note: [
      note("Your password is BLUE47. That's B, L, U, E, and then forty-seven.", "What is the password?", "password", ["BLUE74", "BLUE47", "BLEW47", "GLUE47"], 1),
      note("The new laptop costs three hundred and fifteen pounds.", "How much is the laptop?", "laptop", ["£305", "£315", "£350", "£515"], 1),
      note("The science laboratory is in Room 208, on the second floor.", "Which room is the laboratory?", "laboratory", ["28", "118", "208", "280"], 2),
      note("The biology exam is on the twenty-third of June.", "When is the biology exam?", "biology", ["3 June", "23 June", "23 July", "30 June"], 1),
      note("My sister received her diploma after eighteen months of study.", "How long did she study?", "diploma", ["8 months", "18 months", "80 months", "8 years"], 1),
    ],
    yesno: [
      yesno("keyboard", "You use this to type words.", true),
      yesno("mouse", "You wear this on your head.", false),
      yesno("screen", "This shows pictures and words from a computer.", true),
      yesno("laboratory", "This is a place where people usually do experiments.", true),
      yesno("diploma", "This is a machine for printing documents.", false),
    ],
    gap: [
      choose("Can you ___ me how this program works?", ["say", "show", "speak"], 1),
      choose("I've been ___ English for six years.", ["studying", "study", "studied"], 0),
      choose("Don't forget to ___ your work before you close the file.", ["keep on", "hold", "save"], 2),
      choose("If I ___ more time, I would learn to write computer programs.", ["have", "had", "will have"], 1),
      choose("She passed the exam ___ she had been ill.", ["although", "despite", "because of"], 0),
    ],
    define: [
      choose("A computer that is small enough to carry with you.", ["printer", "laptop", "screen"], 1),
      choose("A secret word that lets you use a computer or a website.", ["password", "nickname", "message"], 0),
      choose("A room where scientists do tests and experiments.", ["library", "studio", "laboratory"], 2),
      choose("The study of living things.", ["chemistry", "biology", "physics"], 1),
      choose("A small camera used to send video over the internet.", ["webcam", "scanner", "projector"], 0),
    ],
    odd: [
      odd(["keyboard", "mouse", "webcam", "diploma"], 3, "A diploma is not part of a computer."),
      odd(["biology", "chemistry", "laboratory", "printer"], 3, "A printer is not about science lessons."),
      odd(["laptop", "calculator", "printer", "biology"], 3, "Biology is not a machine."),
      odd(["keyboard", "screen", "laptop", "chemistry"], 3, "Chemistry is a school subject, not equipment."),
      odd(["password", "webcam", "mouse", "diploma"], 3, "You do not need a diploma to use a computer."),
    ],
    spell: [spell("keyboard"), spell("printer"), spell("password"), spell("diploma"), spell("chemistry")],
    speak: [
      speak("What do you use your computer for?", "laptop", "I use it to do my homework and to talk to my friends."),
      speak("Which school subject do you find most difficult? Why?", "chemistry", "I find chemistry difficult because there is a lot to remember."),
      speak("Do you prefer to type or to write by hand?", "keyboard", "I prefer to type because it is faster."),
      speak("How can you keep your information safe online?", "password", "You should use a strong password and never share it."),
    ],
  },
  {
    id: 3,
    title: "Test 3 · Food and travel",
    words: ["ingredients", "bake", "boil", "dessert", "menu", "recipe", "salmon", "sauce", "boarding pass", "cabin", "passenger", "brochure"],
    tick: [
      tick("I was going to order the steak, but the salmon looked so good that I had that instead.", "What did the speaker eat?", pics("sauce", "salmon", "dessert"), 1),
      tick("I'm full, but there's always room for a dessert.", "What is the speaker going to have?", pics("dessert", "salmon", "ingredients"), 0),
      tick("Could we see the menu, please? We haven't decided what to order.", "What do they ask for?", pics("recipe", "brochure", "menu"), 2),
      tick("Please have this ready at the gate. You can't get on the plane without your boarding pass.", "What must you have ready?", pics("brochure", "boarding pass", "menu"), 1),
      tick("Don't put it in the oven. You have to boil it in water for ten minutes.", "What should the friend do?", pics("boil", "bake", "sauce"), 0),
    ],
    note: [
      note("Bake the cake for thirty-five minutes.", "How long should you bake it?", "bake", ["25 minutes", "35 minutes", "53 minutes", "55 minutes"], 1),
      note("The recipe is from a book by Anna Reeves. R, E, E, V, E, S.", "Who wrote the book?", "recipe", ["Anna Reaves", "Anna Reeves", "Anna Rivers", "Anna Reed"], 1),
      note("Passengers for flight 614 should go to gate seventeen.", "Which gate should they go to?", "passenger", ["7", "16", "17", "70"], 2),
      note("Your cabin is number 130, on the right-hand side.", "What is the cabin number?", "cabin", ["113", "130", "133", "310"], 1),
      note("This brochure shows holidays from two hundred and ninety pounds.", "What is the cheapest price?", "brochure", ["£219", "£290", "£299", "£920"], 1),
    ],
    yesno: [
      yesno("ingredients", "These are things used to make food.", true),
      yesno("salmon", "This is a kind of fish.", true),
      yesno("menu", "This tells you how to fly a plane.", false),
      yesno("cabin", "This is the inside of a kitchen.", false),
      yesno("boil", "The water here is very hot.", true),
    ],
    gap: [
      choose("This soup ___ delicious.", ["tastes", "flavours", "eats"], 0),
      choose("Would you like to ___ a table for tonight?", ["keep", "book", "take"], 1),
      choose("We were told to ___ at the airport two hours early.", ["arrive", "reach", "get"], 0),
      choose("I've never tried Japanese food, ___ I?", ["haven't", "did", "have"], 2),
      choose("The meal was ___ expensive that we couldn't pay for it.", ["such", "so", "too"], 1),
    ],
    define: [
      choose("Instructions that tell you how to cook a dish.", ["menu", "recipe", "bill"], 1),
      choose("A liquid that you pour over food to give it more taste.", ["sauce", "soup", "juice"], 0),
      choose("A small magazine with pictures of holidays or products.", ["dictionary", "diary", "brochure"], 2),
      choose("A person who is travelling on a bus, train or plane.", ["pilot", "passenger", "waiter"], 1),
      choose("To cook food such as bread or cakes in an oven.", ["bake", "boil", "fry"], 0),
    ],
    odd: [
      odd(["salmon", "sauce", "dessert", "cabin"], 3, "You cannot eat a cabin."),
      odd(["bake", "boil", "recipe", "passenger"], 3, "A passenger is not about cooking."),
      odd(["boarding pass", "cabin", "passenger", "sauce"], 3, "Sauce is not about travelling."),
      odd(["menu", "recipe", "brochure", "salmon"], 3, "You cannot read a salmon."),
      odd(["ingredients", "dessert", "salmon", "boarding pass"], 3, "A boarding pass is not food."),
    ],
    spell: [spell("recipe"), spell("salmon"), spell("dessert"), spell("passenger"), spell("brochure")],
    speak: [
      speak("What is your favourite dessert?", "dessert", "My favourite dessert is chocolate cake."),
      speak("Can you cook? Which recipe do you know?", "recipe", "Yes, I know how to make fried rice with eggs."),
      speak("How do you like to travel on holiday? Why?", "passenger", "I like travelling by train because I can look at the view."),
      speak("What do you look for on a restaurant menu?", "menu", "I usually look for seafood and a good price."),
    ],
  },
  {
    id: 4,
    title: "Test 4 · Health and sport",
    words: ["ambulance", "ankle", "bandage", "fever", "tablet", "stress", "athlete", "champion", "court", "goalkeeper", "helmet", "volleyball"],
    tick: [
      tick("I didn't hurt my knee. It's my ankle that hurts when I walk.", "What hurts?", pics("fever", "ankle", "stress"), 1),
      tick("Don't try to move him. I'm calling an ambulance now.", "What is the speaker calling for?", pics("ambulance", "helmet", "tablet"), 0),
      tick("You can ride my bike, but not unless you wear a helmet.", "What must the friend wear?", pics("bandage", "ankle", "helmet"), 2),
      tick("I used to play football, but these days I prefer volleyball.", "Which sport does the speaker prefer now?", pics("goalkeeper", "volleyball", "court"), 1),
      tick("My forehead is hot and I feel terrible. I think I've got a fever.", "What is wrong with the speaker?", pics("fever", "ankle", "stress"), 0),
    ],
    note: [
      note("Take one tablet every six hours.", "How often should you take a tablet?", "tablet", ["every 4 hours", "every 6 hours", "every 8 hours", "6 times a day"], 1),
      note("The goalkeeper wears number twenty-one.", "What number does the goalkeeper wear?", "goalkeeper", ["12", "20", "21", "31"], 2),
      note("The new champion is called Maria Novak. N, O, V, A, K.", "What is the champion's surname?", "champion", ["Novik", "Novak", "Nowak", "Novac"], 1),
      note("Court number three is free from half past four.", "When is the court free?", "court", ["3:30", "4:30", "5:30", "4:13"], 1),
      note("This athlete trains for twenty-five hours a week.", "How many hours a week does the athlete train?", "athlete", ["15", "25", "35", "52"], 1),
    ],
    yesno: [
      yesno("ambulance", "This takes people to hospital.", true),
      yesno("helmet", "You wear this on your foot.", false),
      yesno("bandage", "This can be put around an injury.", true),
      yesno("goalkeeper", "This player tries to stop the ball going into the goal.", true),
      yesno("stress", "This person looks very relaxed.", false),
    ],
    gap: [
      choose("You ___ see a doctor if the pain doesn't stop.", ["should", "would", "might to"], 0),
      choose("She has ___ up running to keep fit.", ["made", "taken", "given in"], 1),
      choose("Our team ___ the match by two goals.", ["gained", "beat", "won"], 2),
      choose("I hurt my back ___ I was lifting a box.", ["during", "while", "for"], 1),
      choose("He is the ___ athlete in our school.", ["fastest", "faster", "more fast"], 0),
    ],
    define: [
      choose("A vehicle that carries sick or injured people to hospital.", ["taxi", "ambulance", "lorry"], 1),
      choose("The part of your body between your foot and your leg.", ["ankle", "wrist", "elbow"], 0),
      choose("A high body temperature when you are ill.", ["cough", "stress", "fever"], 2),
      choose("A person who has won a competition.", ["coach", "champion", "referee"], 1),
      choose("A hard hat that protects your head.", ["helmet", "cap", "hood"], 0),
    ],
    odd: [
      odd(["ambulance", "bandage", "tablet", "volleyball"], 3, "Volleyball is not about health care."),
      odd(["athlete", "champion", "goalkeeper", "ambulance"], 3, "An ambulance is not a person."),
      odd(["court", "volleyball", "athlete", "fever"], 3, "A fever is not about sport."),
      odd(["fever", "stress", "ankle", "helmet"], 3, "A helmet is not a health problem or a part of the body."),
      odd(["helmet", "bandage", "tablet", "champion"], 3, "A champion is not a thing."),
    ],
    spell: [spell("ankle"), spell("bandage"), spell("fever"), spell("athlete"), spell("helmet")],
    speak: [
      speak("What do you do to stay healthy?", "athlete", "I eat vegetables and I play sport twice a week."),
      speak("Which sport do you enjoy playing?", "volleyball", "I enjoy volleyball because it is a team sport."),
      speak("What do you do when you feel stressed?", "stress", "I listen to music or I go for a walk."),
      speak("Have you ever had an accident? What happened?", "ankle", "Yes, I fell off my bike and hurt my ankle."),
    ],
  },
];
