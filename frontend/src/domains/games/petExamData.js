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
];
