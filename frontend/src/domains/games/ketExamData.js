// Luyện dạng đề KET (A2 Key), trọng tâm là nhớ từ vựng. Toàn bộ câu hỏi do đội dự án tự soạn,
// KHÔNG lấy từ sách/đề có bản quyền. CHƯA có giáo viên duyệt.
// Tranh cảnh không ghép được số lượng hay vị trí, nên mọi hình chỉ gọi { img }.
import { MOVERS_PARTS } from "./moversExamData";

const GAP_PART = { id: "gap", title: "Reading · Complete the sentence", instruction: "Read. Choose the best word." };
const DEFINE_PART = { id: "define", title: "Reading · What is it?", instruction: "Read the sentence. Choose the word." };

export const KET_PARTS = MOVERS_PARTS.flatMap((part) => (part.id === "odd" ? [GAP_PART, DEFINE_PART, part] : [part]));

const pics = (...names) => names.map((img) => ({ img }));
const tick = (say, question, options, answer) => ({ say, question, options, answer });
const note = (say, question, img, options, answer) => ({ say, question, picture: { img }, options, answer });
const yesno = (img, text, answer) => ({ picture: { img }, text, answer });
const choose = (text, options, answer) => ({ text, options, answer });
const odd = (options, answer, why) => ({ options: pics(...options), answer, why });
const spell = (word) => ({ word, picture: { img: word } });
const speak = (say, img, model) => ({ say, picture: { img }, model });

export const KET_TESTS = [
  {
    id: 1,
    title: "Test 1 · Travel and transport",
    words: ["platform", "passport", "luggage", "suitcase", "tram", "underground", "petrol station", "motorway", "roundabout", "crossroads", "garage", "journey"],
    tick: [
      tick("I didn't come by bus today. The bus was late, so I took the tram.", "How did the speaker travel today?", pics("underground", "tram", "journey"), 1),
      tick("Don't forget to show this at the airport. You can't fly to another country without your passport.", "What must you show?", pics("passport", "suitcase", "luggage"), 0),
      tick("We need to stop soon. The car has almost no petrol. Look, there's a petrol station.", "Where are they going to stop?", pics("garage", "motorway", "petrol station"), 2),
      tick("Dad isn't in the kitchen. He is cleaning the car in the garage.", "Where is Dad?", pics("platform", "garage", "petrol station"), 1),
      tick("Drive to the roundabout, go round it and take the second road.", "Where should the driver go first?", pics("roundabout", "crossroads", "motorway"), 0),
    ],
    note: [
      note("The train to Oxford leaves from platform fourteen.", "Which platform does the train leave from?", "platform", ["4", "14", "40", "41"], 1),
      note("My new suitcase was thirty-five pounds in the sale.", "How much was the suitcase?", "suitcase", ["25", "35", "53", "55"], 1),
      note("Take tram number sixty-two to the museum.", "Which tram goes to the museum?", "tram", ["26", "52", "60", "62"], 3),
      note("Our journey to the mountains took three and a half hours.", "How long did the journey take?", "journey", ["3 hours", "3 hours 30 minutes", "4 hours", "4 hours 30 minutes"], 1),
      note("Meet me at Bridge Road underground station. Bridge: B, R, I, D, G, E.", "Which station?", "underground", ["Brick Road", "Bridge Road", "British Road", "Bright Road"], 1),
    ],
    yesno: [
      yesno("underground", "This train usually travels under the city.", true),
      yesno("motorway", "This is a small quiet street for walking.", false),
      yesno("passport", "You need this to travel to another country.", true),
      yesno("tram", "This vehicle can fly.", false),
      yesno("luggage", "There is only one small bag here.", false),
    ],
    gap: [
      choose("The train is waiting at ___ three.", ["platform", "garage", "passport"], 0),
      choose("We ___ the bus to school every day.", ["drive", "catch", "ride"], 1),
      choose("The ___ from London to Paris was very comfortable.", ["travel", "way", "journey"], 2),
      choose("Please ___ left at the crossroads.", ["turn", "make", "go on"], 0),
      choose("I have never ___ by plane.", ["travel", "travelled", "travelling"], 1),
    ],
    define: [
      choose("A small book with your photo that you show when you go abroad.", ["ticket", "passport", "map"], 1),
      choose("A train that goes under the streets of a city.", ["underground", "tram", "coach"], 0),
      choose("All the bags and suitcases you take on a trip.", ["furniture", "rubbish", "luggage"], 2),
      choose("A very wide road for fast traffic.", ["path", "motorway", "bridge"], 1),
      choose("The place where two roads go across each other.", ["crossroads", "corner", "platform"], 0),
    ],
    odd: [
      odd(["tram", "underground", "journey", "passport"], 3, "A passport is not about moving from place to place."),
      odd(["luggage", "suitcase", "passport", "motorway"], 3, "You cannot carry a motorway."),
      odd(["roundabout", "crossroads", "motorway", "suitcase"], 3, "A suitcase is not a road."),
      odd(["garage", "petrol station", "platform", "luggage"], 3, "Luggage is not a place."),
      odd(["tram", "underground", "suitcase", "platform"], 2, "A suitcase does not belong to trains or trams."),
    ],
    spell: [spell("platform"), spell("passport"), spell("luggage"), spell("motorway"), spell("journey")],
    speak: [
      speak("How do you usually get to school?", "tram", "I usually go to school by bus."),
      speak("What do you pack in your suitcase for a holiday?", "suitcase", "I pack clothes, shoes and a book."),
      speak("Tell me about a journey you enjoyed.", "journey", "I enjoyed driving to the mountains with my family."),
      speak("Is it better to travel by underground or by car? Why?", "underground", "The underground is better because it is faster."),
    ],
  },
  {
    id: 2,
    title: "Test 2 · Work and shopping",
    words: ["hairdresser", "journalist", "mechanic", "receptionist", "shop assistant", "engineer", "explorer", "guide", "customer", "purse", "wallet", "pharmacy"],
    tick: [
      tick("My sister doesn't want to be a doctor. She wants to cut people's hair. She's going to be a hairdresser.", "What does the sister want to be?", pics("journalist", "hairdresser", "receptionist"), 1),
      tick("My motorbike is making a strange noise, so I'm taking it to a mechanic.", "Who is going to check the motorbike?", pics("mechanic", "engineer", "guide"), 0),
      tick("I can't find my money. It isn't in my wallet. Oh, I left my purse in the car!", "What did the speaker leave in the car?", pics("wallet", "customer", "purse"), 2),
      tick("I've got a bad cold. Can you go to the pharmacy and get me something?", "Where should the friend go?", pics("explorer", "pharmacy", "hairdresser"), 1),
      tick("Ask the woman at the front desk. The receptionist will give you your key.", "Who has the key?", pics("receptionist", "shop assistant", "journalist"), 0),
    ],
    note: [
      note("The guide's name is Peter Walsh. W, A, L, S, H.", "What is the guide's surname?", "guide", ["Welsh", "Walsh", "Wash", "Walls"], 1),
      note("The hairdresser can see you at quarter to five on Friday.", "What time is the appointment?", "hairdresser", ["4:15", "4:45", "5:15", "5:45"], 1),
      note("The shop assistant says the jacket is now only nineteen pounds fifty.", "How much is the jacket?", "shop assistant", ["9.50", "19.15", "19.50", "90.50"], 2),
      note("This explorer spent eighty days in the jungle.", "How many days was the explorer in the jungle?", "explorer", ["8", "18", "80", "88"], 2),
      note("The pharmacy is open until half past eight in the evening.", "When does the pharmacy close?", "pharmacy", ["8:00", "8:30", "9:30", "18:30"], 1),
    ],
    yesno: [
      yesno("journalist", "This person usually cuts people's hair.", false),
      yesno("mechanic", "This person repairs machines.", true),
      yesno("wallet", "People keep money in this.", true),
      yesno("pharmacy", "You can buy medicine here.", true),
      yesno("customer", "This person is repairing a car.", false),
    ],
    gap: [
      choose("How much does this T-shirt ___?", ["pay", "cost", "spend"], 1),
      choose("She works ___ a receptionist in a big hotel.", ["as", "like", "for"], 0),
      choose("Can I pay ___ cash?", ["with the", "on", "in"], 2),
      choose("The shop is having a ___, so everything is cheaper.", ["sale", "bill", "size"], 0),
      choose("I'm trying to ___ money for a new phone.", ["earn up", "save", "keep on"], 1),
    ],
    define: [
      choose("A person who buys things in a shop.", ["manager", "customer", "shop assistant"], 1),
      choose("A person who writes news stories.", ["journalist", "secretary", "guide"], 0),
      choose("A person who shows visitors around a place.", ["explorer", "customer", "guide"], 2),
      choose("A shop where you can get medicine.", ["library", "pharmacy", "garage"], 1),
      choose("A person who designs machines, roads or bridges.", ["engineer", "waiter", "dentist"], 0),
    ],
    odd: [
      odd(["hairdresser", "mechanic", "engineer", "wallet"], 3, "A wallet is not a job."),
      odd(["purse", "wallet", "pharmacy", "explorer"], 3, "An explorer is not a thing or a shop."),
      odd(["receptionist", "journalist", "guide", "purse"], 3, "A purse is not a person."),
      odd(["shop assistant", "customer", "pharmacy", "explorer"], 3, "An explorer does not belong in a shop."),
      odd(["mechanic", "engineer", "hairdresser", "pharmacy"], 3, "A pharmacy is a place, not a person."),
    ],
    spell: [spell("engineer"), spell("customer"), spell("wallet"), spell("pharmacy"), spell("explorer")],
    speak: [
      speak("What does this person do at work?", "receptionist", "A receptionist welcomes visitors and answers the phone."),
      speak("What job would you like to do? Why?", "engineer", "I would like to be an engineer because I like building things."),
      speak("Where do you usually go shopping?", "shop assistant", "I usually go shopping at the market near my house."),
      speak("Do you prefer to save money or spend it?", "wallet", "I prefer to save it because I want a new bike."),
    ],
  },
  {
    id: 3,
    title: "Test 3 · Home and food",
    words: ["cupboard", "curtains", "drawer", "mirror", "roof", "hairdryer", "shampoo", "omelette", "onion", "steak", "roast", "grill"],
    tick: [
      tick("Where are the plates? They aren't in the drawer. Look in the cupboard.", "Where are the plates?", pics("drawer", "cupboard", "mirror"), 1),
      tick("It's too bright in here. Could you close the curtains, please?", "What should be closed?", pics("curtains", "cupboard", "drawer"), 0),
      tick("My hair is still wet. Can I borrow your hairdryer?", "What does the speaker need?", pics("shampoo", "mirror", "hairdryer"), 2),
      tick("I don't want meat tonight. I'll just make an omelette with two eggs.", "What will the speaker cook?", pics("steak", "omelette", "roast"), 1),
      tick("Cutting this always makes me cry. It's an onion!", "What is the speaker cutting?", pics("onion", "steak", "omelette"), 0),
    ],
    note: [
      note("The steak costs sixteen pounds.", "How much is the steak?", "steak", ["6", "16", "60", "66"], 1),
      note("Put the roast in the oven for ninety minutes.", "How long does it cook?", "roast", ["19 minutes", "30 minutes", "90 minutes", "99 minutes"], 2),
      note("The shampoo is called Sunny. S, U, N, N, Y.", "What is the name of the shampoo?", "shampoo", ["Sandy", "Sunny", "Sonny", "Sally"], 1),
      note("The new roof was finished on the twelfth of April.", "When was the roof finished?", "roof", ["2 April", "12 April", "20 April", "22 April"], 1),
      note("The spoons are in the third drawer.", "Which drawer are the spoons in?", "drawer", ["first", "second", "third", "fourth"], 2),
    ],
    yesno: [
      yesno("mirror", "You can see your face in this.", true),
      yesno("roof", "This is the top of a house.", true),
      yesno("omelette", "This food is made mainly from eggs.", true),
      yesno("shampoo", "You drink this.", false),
      yesno("onion", "This is a kind of sweet fruit.", false),
    ],
    gap: [
      choose("Dinner is ___! Come and sit down.", ["ready", "already", "done with"], 0),
      choose("Would you like your steak ___ or fried?", ["grill", "grilled", "grilling"], 1),
      choose("My bedroom is ___, so I go up to bed.", ["downstairs", "outside", "upstairs"], 2),
      choose("There isn't ___ milk in the fridge.", ["many", "any", "some"], 1),
      choose("It's cold. Can you turn ___ the heating?", ["on", "in", "up to"], 0),
    ],
    define: [
      choose("You pull this open to get small things out of a desk.", ["cupboard", "drawer", "shelf"], 1),
      choose("You wash your hair with this.", ["shampoo", "soap", "toothpaste"], 0),
      choose("You look in this to see yourself.", ["window", "picture", "mirror"], 2),
      choose("A round yellow dish made with eggs.", ["pancake", "omelette", "sandwich"], 1),
      choose("They cover a window at night.", ["curtains", "sheets", "blankets"], 0),
    ],
    odd: [
      odd(["omelette", "steak", "roast", "mirror"], 3, "You cannot eat a mirror."),
      odd(["cupboard", "drawer", "mirror", "onion"], 3, "An onion is not furniture."),
      odd(["shampoo", "hairdryer", "mirror", "steak"], 3, "A steak is not used in the bathroom."),
      odd(["curtains", "roof", "cupboard", "omelette"], 3, "An omelette is not part of a house."),
      odd(["onion", "steak", "omelette", "hairdryer"], 3, "A hairdryer is not food."),
    ],
    spell: [spell("cupboard"), spell("curtains"), spell("mirror"), spell("onion"), spell("shampoo")],
    speak: [
      speak("What do you keep in your cupboard?", "cupboard", "I keep my clothes and some books in it."),
      speak("What is your favourite meal? Why?", "roast", "My favourite meal is roast chicken because it is delicious."),
      speak("Can you cook? What can you make?", "omelette", "Yes, I can. I can make an omelette."),
      speak("Describe your bedroom.", "curtains", "My bedroom is small and comfortable, with blue curtains."),
    ],
  },
  {
    id: 4,
    title: "Test 4 · Sport and free time",
    words: ["concert", "exhibition", "golf", "hockey", "ice skating", "racket", "skateboard", "ski", "snowboard", "stadium", "surfboard", "windsurfing"],
    tick: [
      tick("I didn't go to the football match. I went to a concert and heard my favourite band.", "Where did the speaker go?", pics("stadium", "concert", "exhibition"), 1),
      tick("To play tennis with me, you only need to bring a racket.", "What should the friend bring?", pics("racket", "skateboard", "surfboard"), 0),
      tick("There's no snow and no ice here, but the sea is windy. Let's try windsurfing.", "What are they going to try?", pics("ski", "ice skating", "windsurfing"), 2),
      tick("We saw some wonderful paintings at the exhibition.", "Where did they see the paintings?", pics("concert", "exhibition", "stadium"), 1),
      tick("Grandpa walks a lot when he plays golf.", "What does Grandpa play?", pics("golf", "hockey", "skateboard"), 0),
    ],
    note: [
      note("The concert starts at quarter past seven.", "What time does the concert start?", "concert", ["6:45", "7:15", "7:45", "8:15"], 1),
      note("The stadium has seats for fifty thousand people.", "How many people can sit in the stadium?", "stadium", ["5,000", "15,000", "50,000", "55,000"], 2),
      note("The hockey team is called the Hawks. H, A, W, K, S.", "What is the team's name?", "hockey", ["Hooks", "Hawks", "Hacks", "Harks"], 1),
      note("You can rent a snowboard for eight pounds a day.", "How much is it for one day?", "snowboard", ["8", "18", "80", "88"], 0),
      note("Ice skating lessons are on Thursdays.", "Which day are the lessons?", "ice skating", ["Tuesday", "Thursday", "Saturday", "Sunday"], 1),
    ],
    yesno: [
      yesno("ski", "People usually do this sport on snow.", true),
      yesno("surfboard", "You use this on a mountain road.", false),
      yesno("golf", "Players hit a small ball in this sport.", true),
      yesno("exhibition", "People are swimming here.", false),
      yesno("skateboard", "This has wheels.", true),
    ],
    gap: [
      choose("I'm very interested ___ photography.", ["on", "in", "at"], 1),
      choose("My friends ___ hockey every Saturday.", ["play", "do", "go"], 0),
      choose("We usually go ___ in the winter.", ["ski", "to ski", "skiing"], 2),
      choose("The tickets for the concert are sold ___.", ["off", "out", "up"], 1),
      choose("Skiing is ___ exciting than walking.", ["more", "most", "much"], 0),
    ],
    define: [
      choose("A very large place where people watch sports.", ["gallery", "stadium", "theatre"], 1),
      choose("You hit the ball with this in tennis.", ["racket", "stick", "bat"], 0),
      choose("A show where you can look at paintings or photos.", ["concert", "competition", "exhibition"], 2),
      choose("A long board you stand on to ride the waves.", ["skateboard", "surfboard", "snowboard"], 1),
      choose("A sport where you stand on a board with a sail.", ["windsurfing", "swimming", "sailing"], 0),
    ],
    odd: [
      odd(["ski", "snowboard", "ice skating", "windsurfing"], 3, "Windsurfing is not a sport for snow or ice."),
      odd(["golf", "hockey", "racket", "concert"], 3, "A concert is not about hitting a ball."),
      odd(["surfboard", "skateboard", "snowboard", "stadium"], 3, "You cannot ride a stadium."),
      odd(["concert", "exhibition", "stadium", "racket"], 3, "A racket is not a place or an event."),
      odd(["windsurfing", "golf", "hockey", "exhibition"], 3, "An exhibition is not a sport."),
    ],
    spell: [spell("concert"), spell("stadium"), spell("hockey"), spell("racket"), spell("snowboard")],
    speak: [
      speak("What do you like doing in your free time?", "skateboard", "I like skateboarding with my friends."),
      speak("Have you ever been to a concert?", "concert", "Yes, I have. I went to one last year."),
      speak("Which sport would you like to try? Why?", "windsurfing", "I would like to try windsurfing because it looks exciting."),
      speak("Is it better to watch sport at home or at a stadium?", "stadium", "I think a stadium is better because it is exciting."),
    ],
  },
];
