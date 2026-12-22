// Tranh riêng cho từng câu của Grammar Builder Orange Ket.
import s1 from "./assets/ket-grammar/my-father-works-in-a-factory.webp";
import s2 from "./assets/ket-grammar/she-goes-to-school-by-bus.webp";
import s3 from "./assets/ket-grammar/we-have-lunch-at-twelve.webp";
import s4 from "./assets/ket-grammar/the-train-leaves-at-half-past-nine.webp";
import s5 from "./assets/ket-grammar/i-usually-get-up-at-seven.webp";
import s6 from "./assets/ket-grammar/he-never-eats-breakfast-at-home.webp";
import s7 from "./assets/ket-grammar/they-often-play-tennis-at-the-weekend.webp";
import s8 from "./assets/ket-grammar/do-you-like-fried-rice.webp";
import s9 from "./assets/ket-grammar/does-she-live-near-the-station.webp";
import s10 from "./assets/ket-grammar/he-does-not-drink-coffee-in-the-evening.webp";
import s11 from "./assets/ket-grammar/i-am-waiting-for-the-bus.webp";
import s12 from "./assets/ket-grammar/she-is-writing-an-email-to-her-manager.webp";
import s13 from "./assets/ket-grammar/they-are-watching-a-film-at-the-cinema.webp";
import s14 from "./assets/ket-grammar/it-is-raining-so-take-an-umbrella.webp";
import s15 from "./assets/ket-grammar/we-are-not-working-today.webp";
import s16 from "./assets/ket-grammar/is-he-cooking-dinner-now.webp";
import s17 from "./assets/ket-grammar/what-are-you-reading.webp";
import s18 from "./assets/ket-grammar/i-am-meeting-my-friends-on-saturday.webp";
import s19 from "./assets/ket-grammar/we-are-flying-to-london-next-week.webp";
import s20 from "./assets/ket-grammar/i-usually-walk-but-today-i-am-taking-the-bus.webp";
import s21 from "./assets/ket-grammar/i-visited-my-grandparents-last-weekend.webp";
import s22 from "./assets/ket-grammar/she-watched-a-film-with-her-friends.webp";
import s23 from "./assets/ket-grammar/we-went-to-the-beach-on-sunday.webp";
import s24 from "./assets/ket-grammar/he-bought-a-new-phone-yesterday.webp";
import s25 from "./assets/ket-grammar/they-ate-dinner-at-a-chinese-restaurant.webp";
import s26 from "./assets/ket-grammar/the-train-arrived-ten-minutes-late.webp";
import s27 from "./assets/ket-grammar/i-did-not-see-you-at-the-party.webp";
import s28 from "./assets/ket-grammar/she-did-not-know-the-answer.webp";
import s29 from "./assets/ket-grammar/did-you-finish-your-homework.webp";
import s30 from "./assets/ket-grammar/where-did-they-stay-in-paris.webp";
import s31 from "./assets/ket-grammar/my-sister-is-taller-than-me.webp";
import s32 from "./assets/ket-grammar/this-hotel-is-cheaper-than-that-one.webp";
import s33 from "./assets/ket-grammar/the-bus-is-slower-than-the-train.webp";
import s34 from "./assets/ket-grammar/travelling-by-plane-is-more-expensive-than-by-bus.webp";
import s35 from "./assets/ket-grammar/today-is-warmer-than-yesterday.webp";
import s36 from "./assets/ket-grammar/this-is-the-biggest-shop-in-town.webp";
import s37 from "./assets/ket-grammar/he-is-the-funniest-person-in-our-class.webp";
import s38 from "./assets/ket-grammar/that-was-the-most-exciting-game-of-the-year.webp";
import s39 from "./assets/ket-grammar/your-english-is-better-than-mine.webp";
import s40 from "./assets/ket-grammar/she-is-the-best-player-in-the-team.webp";
import s41 from "./assets/ket-grammar/i-am-going-to-study-medicine-at-university.webp";
import s42 from "./assets/ket-grammar/she-is-going-to-buy-a-new-bike.webp";
import s43 from "./assets/ket-grammar/we-are-going-to-visit-a-museum-tomorrow.webp";
import s44 from "./assets/ket-grammar/look-at-the-clouds-it-is-going-to-rain.webp";
import s45 from "./assets/ket-grammar/they-are-not-going-to-come-to-the-party.webp";
import s46 from "./assets/ket-grammar/what-are-you-going-to-do-this-summer.webp";
import s47 from "./assets/ket-grammar/i-think-it-will-be-sunny-tomorrow.webp";
import s48 from "./assets/ket-grammar/i-will-carry-your-bag-for-you.webp";

export const KET_SENTENCE_ART = {
  "My father works in a factory.": s1,
  "She goes to school by bus.": s2,
  "We have lunch at twelve.": s3,
  "The train leaves at half past nine.": s4,
  "I usually get up at seven.": s5,
  "He never eats breakfast at home.": s6,
  "They often play tennis at the weekend.": s7,
  "Do you like fried rice?": s8,
  "Does she live near the station?": s9,
  "He does not drink coffee in the evening.": s10,
  "I am waiting for the bus.": s11,
  "She is writing an email to her manager.": s12,
  "They are watching a film at the cinema.": s13,
  "It is raining, so take an umbrella.": s14,
  "We are not working today.": s15,
  "Is he cooking dinner now?": s16,
  "What are you reading?": s17,
  "I am meeting my friends on Saturday.": s18,
  "We are flying to London next week.": s19,
  "I usually walk, but today I am taking the bus.": s20,
  "I visited my grandparents last weekend.": s21,
  "She watched a film with her friends.": s22,
  "We went to the beach on Sunday.": s23,
  "He bought a new phone yesterday.": s24,
  "They ate dinner at a Chinese restaurant.": s25,
  "The train arrived ten minutes late.": s26,
  "I did not see you at the party.": s27,
  "She did not know the answer.": s28,
  "Did you finish your homework?": s29,
  "Where did they stay in Paris?": s30,
  "My sister is taller than me.": s31,
  "This hotel is cheaper than that one.": s32,
  "The bus is slower than the train.": s33,
  "Travelling by plane is more expensive than by bus.": s34,
  "Today is warmer than yesterday.": s35,
  "This is the biggest shop in town.": s36,
  "He is the funniest person in our class.": s37,
  "That was the most exciting game of the year.": s38,
  "Your English is better than mine.": s39,
  "She is the best player in the team.": s40,
  "I am going to study medicine at university.": s41,
  "She is going to buy a new bike.": s42,
  "We are going to visit a museum tomorrow.": s43,
  "Look at the clouds, it is going to rain.": s44,
  "They are not going to come to the party.": s45,
  "What are you going to do this summer?": s46,
  "I think it will be sunny tomorrow.": s47,
  "I will carry your bag for you.": s48,
};
