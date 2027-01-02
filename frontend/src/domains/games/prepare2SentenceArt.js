// Tranh riêng cho từng câu của Grammar Builder Prepare 2 (tạo bằng AI, 3D hoạt hình).
import s1 from "./assets/prepare2-grammar/i-always-play-badminton-on-saturdays.webp";
import s2 from "./assets/prepare2-grammar/she-usually-walks-to-the-sports-centre.webp";
import s3 from "./assets/prepare2-grammar/we-sometimes-go-skating-after-school.webp";
import s4 from "./assets/prepare2-grammar/he-never-plays-hockey-in-the-summer.webp";
import s5 from "./assets/prepare2-grammar/my-dad-often-watches-football-on-television.webp";
import s6 from "./assets/prepare2-grammar/they-are-always-happy-after-a-game.webp";
import s7 from "./assets/prepare2-grammar/i-am-never-late-for-training.webp";
import s8 from "./assets/prepare2-grammar/how-often-do-you-go-swimming.webp";
import s9 from "./assets/prepare2-grammar/our-team-usually-wins-at-home.webp";
import s10 from "./assets/prepare2-grammar/do-you-always-wear-a-helmet.webp";
import s11 from "./assets/prepare2-grammar/i-get-up-at-six-every-morning.webp";
import s12 from "./assets/prepare2-grammar/my-mum-is-making-breakfast-now.webp";
import s13 from "./assets/prepare2-grammar/she-eats-bread-and-honey-every-day.webp";
import s14 from "./assets/prepare2-grammar/we-are-having-lunch-at-the-moment.webp";
import s15 from "./assets/prepare2-grammar/he-does-not-drink-coffee-at-night.webp";
import s16 from "./assets/prepare2-grammar/what-are-you-eating-right-now.webp";
import s17 from "./assets/prepare2-grammar/do-you-tidy-your-room-every-week.webp";
import s18 from "./assets/prepare2-grammar/the-baby-is-sleeping-in-the-bedroom-now.webp";
import s19 from "./assets/prepare2-grammar/my-brother-has-a-shower-before-school.webp";
import s20 from "./assets/prepare2-grammar/i-am-not-watching-television-now.webp";
import s21 from "./assets/prepare2-grammar/i-like-listening-to-pop-music.webp";
import s22 from "./assets/prepare2-grammar/she-loves-playing-the-violin.webp";
import s23 from "./assets/prepare2-grammar/we-hate-waiting-in-long-queues.webp";
import s24 from "./assets/prepare2-grammar/he-does-not-like-singing-in-public.webp";
import s25 from "./assets/prepare2-grammar/do-you-like-dancing-to-rap-music.webp";
import s26 from "./assets/prepare2-grammar/my-parents-love-going-to-concerts.webp";
import s27 from "./assets/prepare2-grammar/i-enjoy-learning-new-songs.webp";
import s28 from "./assets/prepare2-grammar/they-like-making-their-own-videos.webp";
import s29 from "./assets/prepare2-grammar/what-kind-of-music-do-you-like.webp";
import s30 from "./assets/prepare2-grammar/my-sister-hates-practising-the-piano.webp";
import s31 from "./assets/prepare2-grammar/the-concert-was-really-awesome.webp";
import s32 from "./assets/prepare2-grammar/we-were-very-tired-after-the-trip.webp";
import s33 from "./assets/prepare2-grammar/i-was-not-at-home-yesterday.webp";
import s34 from "./assets/prepare2-grammar/were-you-nervous-before-the-show.webp";
import s35 from "./assets/prepare2-grammar/the-tickets-were-not-expensive.webp";
import s36 from "./assets/prepare2-grammar/was-the-weather-good-last-weekend.webp";
import s37 from "./assets/prepare2-grammar/my-friends-were-happy-with-the-games.webp";
import s38 from "./assets/prepare2-grammar/there-was-a-long-queue-at-the-gate.webp";
import s39 from "./assets/prepare2-grammar/there-were-many-children-in-the-park.webp";
import s40 from "./assets/prepare2-grammar/where-were-you-on-sunday-morning.webp";
import s41 from "./assets/prepare2-grammar/the-great-fire-started-in-september.webp";
import s42 from "./assets/prepare2-grammar/my-mum-was-born-on-the-fifth-of-may.webp";
import s43 from "./assets/prepare2-grammar/they-opened-the-museum-in.webp";
import s44 from "./assets/prepare2-grammar/the-woman-climbed-the-mountain-in.webp";
import s45 from "./assets/prepare2-grammar/she-received-a-prize-for-her-work.webp";
import s46 from "./assets/prepare2-grammar/he-travelled-around-the-world-by-ship.webp";
import s47 from "./assets/prepare2-grammar/we-visited-an-old-castle-on-monday.webp";
import s48 from "./assets/prepare2-grammar/the-writer-published-her-book-in-june.webp";
import s49 from "./assets/prepare2-grammar/the-fire-destroyed-hundreds-of-houses.webp";
import s50 from "./assets/prepare2-grammar/the-king-lived-in-this-palace.webp";

export const PREPARE2_SENTENCE_ART = {
  "I always play badminton on Saturdays.": s1,
  "She usually walks to the sports centre.": s2,
  "We sometimes go skating after school.": s3,
  "He never plays hockey in the summer.": s4,
  "My dad often watches football on television.": s5,
  "They are always happy after a game.": s6,
  "I am never late for training.": s7,
  "How often do you go swimming?": s8,
  "Our team usually wins at home.": s9,
  "Do you always wear a helmet?": s10,
  "I get up at six every morning.": s11,
  "My mum is making breakfast now.": s12,
  "She eats bread and honey every day.": s13,
  "We are having lunch at the moment.": s14,
  "He does not drink coffee at night.": s15,
  "What are you eating right now?": s16,
  "Do you tidy your room every week?": s17,
  "The baby is sleeping in the bedroom now.": s18,
  "My brother has a shower before school.": s19,
  "I am not watching television now.": s20,
  "I like listening to pop music.": s21,
  "She loves playing the violin.": s22,
  "We hate waiting in long queues.": s23,
  "He does not like singing in public.": s24,
  "Do you like dancing to rap music?": s25,
  "My parents love going to concerts.": s26,
  "I enjoy learning new songs.": s27,
  "They like making their own videos.": s28,
  "What kind of music do you like?": s29,
  "My sister hates practising the piano.": s30,
  "The concert was really awesome.": s31,
  "We were very tired after the trip.": s32,
  "I was not at home yesterday.": s33,
  "Were you nervous before the show?": s34,
  "The tickets were not expensive.": s35,
  "Was the weather good last weekend?": s36,
  "My friends were happy with the games.": s37,
  "There was a long queue at the gate.": s38,
  "There were many children in the park.": s39,
  "Where were you on Sunday morning?": s40,
  "The great fire started in September.": s41,
  "My mum was born on the fifth of May.": s42,
  "They opened the museum in 1990.": s43,
  "The woman climbed the mountain in 1975.": s44,
  "She received a prize for her work.": s45,
  "He travelled around the world by ship.": s46,
  "We visited an old castle on Monday.": s47,
  "The writer published her book in June.": s48,
  "The fire destroyed hundreds of houses.": s49,
  "The king lived in this palace.": s50,
};
