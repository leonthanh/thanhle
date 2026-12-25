// Tranh cho game từ vựng Prepare 4 (tạo bằng AI, 3D hoạt hình; từ trùng level trước dùng lại tranh level trước).
import w1 from "./assets/prepare4-words/get-married.webp";
import w2 from "./assets/prepare4-words/start-school.webp";
import w3 from "./assets/prepare4-words/athletics.webp";
import w4 from "./assets/prepare4-words/coach.webp";
import w5 from "./assets/prepare4-words/bus-stop.webp";
import w6 from "./assets/prepare4-words/look-after.webp";
import w7 from "./assets/prepare4-words/passport.webp";
import w8 from "./assets/prepare4-words/get-back.webp";
import w9 from "./assets/prepare4-words/pick-up.webp";
import w10 from "./assets/prepare4-words/change.webp";
import w11 from "./assets/prepare4-words/price.webp";
import w12 from "./assets/prepare4-words/receipt.webp";
import w13 from "./assets/prepare4-words/horrible.webp";
import w14 from "./assets/prepare4-words/ankle.webp";
import w15 from "./assets/prepare4-words/toothache.webp";
import w16 from "./assets/prepare4-words/stomach-ache.webp";
import w17 from "./assets/prepare4-words/broken.webp";
import w18 from "./assets/prepare4-words/bat.webp";
import w19 from "./assets/prepare4-words/donkey.webp";
import w20 from "./assets/prepare4-words/probably.webp";
import w21 from "./assets/prepare4-words/embarrassed.webp";
import w22 from "./assets/prepare4-words/bored.webp";
import w23 from "./assets/prepare4-words/comedy.webp";
import w24 from "./assets/prepare4-words/horror-film.webp";
import w25 from "./assets/prepare4-words/look-up.webp";
import w26 from "./assets/prepare4-words/boil.webp";
import w27 from "./assets/prepare4-words/tie.webp";
import w28 from "./assets/prepare4-words/audience.webp";
import w29 from "./assets/prepare4-words/studio.webp";
import w30 from "./assets/prepare4-words/colourful.webp";
import w31 from "./assets/prepare4-words/peaceful.webp";
import w32 from "./assets/prepare4-words/firefighter.webp";
import w33 from "./assets/prepare4-words/journalist.webp";
import w34 from "./assets/prepare4-words/receptionist.webp";
import w35 from "./assets/prepare4-words/article.webp";
import w36 from "./assets/prepare4-words/poster.webp";
import w37 from "./assets/prepare4-words/see.webp";
import w38 from "./assets/prepare4-words/watch.webp";
import w39 from "./assets/prepare4-words/attractive.webp";
import w40 from "./assets/prepare4-words/bald.webp";
import w41 from "./assets/prepare4-words/blonde.webp";
import w42 from "./assets/prepare4-words/confident.webp";
import w43 from "./assets/prepare4-words/curly.webp";
import w44 from "./assets/prepare4-words/elderly.webp";
import w45 from "./assets/prepare4-words/handsome.webp";
import w46 from "./assets/prepare4-words/miserable.webp";
import w47 from "./assets/prepare4-words/rude.webp";
import w48 from "./assets/prepare4-words/serious.webp";
import w49 from "./assets/prepare4-words/impatient.webp";
import w50 from "./assets/prepare4-words/untidy.webp";
import w51 from "./assets/prepare4-words/skinny.webp";
import w52 from "./assets/prepare4-words/smart.webp";
import w53 from "./assets/prepare4-words/trendy.webp";
import w54 from "./assets/prepare4-words/uncomfortable.webp";
import w55 from "./assets/prepare4-words/unfashionable.webp";
import w56 from "./assets/prepare4-words/amazingly.webp";
import w57 from "./assets/prepare4-words/carefully.webp";
import w58 from "./assets/prepare4-words/healthily.webp";
import w59 from "./assets/prepare4-words/heavily.webp";
import w60 from "./assets/prepare4-words/lazily.webp";
import w61 from "./assets/prepare4-words/luckily.webp";
import w62 from "./assets/prepare4-words/politely.webp";
import w63 from "./assets/prepare4-words/go-to-university.webp";
import w64 from "./assets/prepare4-words/have-children.webp";
import w65 from "./assets/prepare4-words/leave-home.webp";
import w66 from "./assets/prepare4-words/leave-school.webp";
import w67 from "./assets/prepare4-words/move-home.webp";
import w68 from "./assets/prepare4-words/retire.webp";
import w69 from "./assets/prepare4-words/vote.webp";
import w70 from "./assets/prepare4-words/childhood.webp";
import w71 from "./assets/prepare4-words/adult.webp";
import w72 from "./assets/prepare4-words/generation.webp";
import w73 from "./assets/prepare4-words/boxing.webp";
import w74 from "./assets/prepare4-words/gymnastics.webp";
import w75 from "./assets/prepare4-words/rugby.webp";
import w76 from "./assets/prepare4-words/squash.webp";
import w77 from "./assets/prepare4-words/surfing.webp";
import w78 from "./assets/prepare4-words/volleyball.webp";
import w79 from "./assets/prepare4-words/windsurfing.webp";
import w80 from "./assets/prepare4-words/fit.webp";
import w81 from "./assets/prepare4-words/match.webp";
import w82 from "./assets/prepare4-words/trainer.webp";
import w83 from "./assets/prepare4-words/burglar.webp";
import w84 from "./assets/prepare4-words/burglary.webp";
import w85 from "./assets/prepare4-words/hacker.webp";
import w86 from "./assets/prepare4-words/pickpocket.webp";
import w87 from "./assets/prepare4-words/rob.webp";
import w88 from "./assets/prepare4-words/shoplifter.webp";
import w89 from "./assets/prepare4-words/steal.webp";
import w90 from "./assets/prepare4-words/theft.webp";
import w91 from "./assets/prepare4-words/thief.webp";
import w92 from "./assets/prepare4-words/vandal.webp";
import w93 from "./assets/prepare4-words/vandalism.webp";
import w94 from "./assets/prepare4-words/hacking.webp";
import w95 from "./assets/prepare4-words/crowds.webp";
import w96 from "./assets/prepare4-words/graffiti.webp";
import w97 from "./assets/prepare4-words/pollution.webp";
import w98 from "./assets/prepare4-words/rubbish.webp";
import w99 from "./assets/prepare4-words/power-cut.webp";
import w100 from "./assets/prepare4-words/public-transport.webp";
import w101 from "./assets/prepare4-words/rush-hour.webp";
import w102 from "./assets/prepare4-words/traffic-jam.webp";
import w103 from "./assets/prepare4-words/road-sign.webp";
import w104 from "./assets/prepare4-words/speed-limit.webp";
import w105 from "./assets/prepare4-words/recycling-bin.webp";
import w106 from "./assets/prepare4-words/be-annoyed.webp";
import w107 from "./assets/prepare4-words/be-wrong.webp";
import w108 from "./assets/prepare4-words/make-friends.webp";
import w109 from "./assets/prepare4-words/have-in-common.webp";
import w110 from "./assets/prepare4-words/do-a-favour.webp";
import w111 from "./assets/prepare4-words/make-angry.webp";
import w112 from "./assets/prepare4-words/come-round.webp";
import w113 from "./assets/prepare4-words/fall-out.webp";
import w114 from "./assets/prepare4-words/get-together.webp";
import w115 from "./assets/prepare4-words/hang-out.webp";
import w116 from "./assets/prepare4-words/split-up.webp";
import w117 from "./assets/prepare4-words/baggage.webp";
import w118 from "./assets/prepare4-words/boarding-pass.webp";
import w119 from "./assets/prepare4-words/customs.webp";
import w120 from "./assets/prepare4-words/security-check.webp";
import w121 from "./assets/prepare4-words/check-in.webp";
import w122 from "./assets/prepare4-words/go-away.webp";
import w123 from "./assets/prepare4-words/look-around.webp";
import w124 from "./assets/prepare4-words/set-off.webp";
import w125 from "./assets/prepare4-words/take-off.webp";
import w126 from "./assets/prepare4-words/bank-account.webp";
import w127 from "./assets/prepare4-words/checkout.webp";
import w128 from "./assets/prepare4-words/give-away.webp";
import w129 from "./assets/prepare4-words/save-up.webp";
import w130 from "./assets/prepare4-words/special-offer.webp";
import w131 from "./assets/prepare4-words/take-back.webp";
import w132 from "./assets/prepare4-words/cost.webp";
import w133 from "./assets/prepare4-words/pay.webp";
import w134 from "./assets/prepare4-words/charge.webp";
import w135 from "./assets/prepare4-words/bitter.webp";
import w136 from "./assets/prepare4-words/delicious.webp";
import w137 from "./assets/prepare4-words/disgusting.webp";
import w138 from "./assets/prepare4-words/frozen.webp";
import w139 from "./assets/prepare4-words/juicy.webp";
import w140 from "./assets/prepare4-words/sour.webp";
import w141 from "./assets/prepare4-words/spicy.webp";
import w142 from "./assets/prepare4-words/sweet.webp";
import w143 from "./assets/prepare4-words/tasty.webp";
import w144 from "./assets/prepare4-words/smell.webp";
import w145 from "./assets/prepare4-words/taste.webp";
import w146 from "./assets/prepare4-words/elbow.webp";
import w147 from "./assets/prepare4-words/shoulder.webp";
import w148 from "./assets/prepare4-words/throat.webp";
import w149 from "./assets/prepare4-words/cough.webp";
import w150 from "./assets/prepare4-words/fever.webp";
import w151 from "./assets/prepare4-words/flu.webp";
import w152 from "./assets/prepare4-words/injure.webp";
import w153 from "./assets/prepare4-words/get-better.webp";
import w154 from "./assets/prepare4-words/ant.webp";
import w155 from "./assets/prepare4-words/butterfly.webp";
import w156 from "./assets/prepare4-words/deer.webp";
import w157 from "./assets/prepare4-words/eagle.webp";
import w158 from "./assets/prepare4-words/fox.webp";
import w159 from "./assets/prepare4-words/mosquito.webp";
import w160 from "./assets/prepare4-words/wolf.webp";
import w161 from "./assets/prepare4-words/definitely.webp";
import w162 from "./assets/prepare4-words/perhaps.webp";
import w163 from "./assets/prepare4-words/amazed.webp";
import w164 from "./assets/prepare4-words/confused.webp";
import w165 from "./assets/prepare4-words/disappointed.webp";
import w166 from "./assets/prepare4-words/exhausted.webp";
import w167 from "./assets/prepare4-words/proud.webp";
import w168 from "./assets/prepare4-words/scared.webp";
import w169 from "./assets/prepare4-words/stressed.webp";
import w170 from "./assets/prepare4-words/annoying.webp";
import w171 from "./assets/prepare4-words/relaxing.webp";
import w172 from "./assets/prepare4-words/tiring.webp";
import w173 from "./assets/prepare4-words/animation.webp";
import w174 from "./assets/prepare4-words/chat-show.webp";
import w175 from "./assets/prepare4-words/documentary.webp";
import w176 from "./assets/prepare4-words/reality-show.webp";
import w177 from "./assets/prepare4-words/science-fiction.webp";
import w178 from "./assets/prepare4-words/soap-opera.webp";
import w179 from "./assets/prepare4-words/character.webp";
import w180 from "./assets/prepare4-words/plot.webp";
import w181 from "./assets/prepare4-words/soundtrack.webp";
import w182 from "./assets/prepare4-words/trailer.webp";
import w183 from "./assets/prepare4-words/delete-a-file.webp";
import w184 from "./assets/prepare4-words/do-a-search.webp";
import w185 from "./assets/prepare4-words/have-a-virus.webp";
import w186 from "./assets/prepare4-words/install-an-app.webp";
import w187 from "./assets/prepare4-words/share-links.webp";
import w188 from "./assets/prepare4-words/upload-photos.webp";
import w189 from "./assets/prepare4-words/shut-down.webp";
import w190 from "./assets/prepare4-words/switch-on.webp";
import w191 from "./assets/prepare4-words/switch-off.webp";
import w192 from "./assets/prepare4-words/turn-down.webp";
import w193 from "./assets/prepare4-words/turn-up.webp";
import w194 from "./assets/prepare4-words/add-up.webp";
import w195 from "./assets/prepare4-words/blow-up.webp";
import w196 from "./assets/prepare4-words/carry-out.webp";
import w197 from "./assets/prepare4-words/cut-up.webp";
import w198 from "./assets/prepare4-words/take-away.webp";
import w199 from "./assets/prepare4-words/work-out.webp";
import w200 from "./assets/prepare4-words/cover.webp";
import w201 from "./assets/prepare4-words/pour.webp";
import w202 from "./assets/prepare4-words/stir.webp";
import w203 from "./assets/prepare4-words/wrap.webp";
import w204 from "./assets/prepare4-words/biography.webp";
import w205 from "./assets/prepare4-words/director.webp";
import w206 from "./assets/prepare4-words/gallery.webp";
import w207 from "./assets/prepare4-words/novel.webp";
import w208 from "./assets/prepare4-words/painting.webp";
import w209 from "./assets/prepare4-words/poet.webp";
import w210 from "./assets/prepare4-words/sculpture.webp";
import w211 from "./assets/prepare4-words/successful.webp";
import w212 from "./assets/prepare4-words/architect.webp";
import w213 from "./assets/prepare4-words/babysitter.webp";
import w214 from "./assets/prepare4-words/builder.webp";
import w215 from "./assets/prepare4-words/hairdresser.webp";
import w216 from "./assets/prepare4-words/pharmacist.webp";
import w217 from "./assets/prepare4-words/vet.webp";
import w218 from "./assets/prepare4-words/scientist.webp";
import w219 from "./assets/prepare4-words/politician.webp";
import w220 from "./assets/prepare4-words/guitarist.webp";
import w221 from "./assets/prepare4-words/advert.webp";
import w222 from "./assets/prepare4-words/brochure.webp";
import w223 from "./assets/prepare4-words/e-book.webp";
import w224 from "./assets/prepare4-words/graphic-novel.webp";
import w225 from "./assets/prepare4-words/notice.webp";
import w226 from "./assets/prepare4-words/sticker.webp";
import w227 from "./assets/prepare4-words/say.webp";
import w228 from "./assets/prepare4-words/speak.webp";
import w229 from "./assets/prepare4-words/talk.webp";
import w230 from "./assets/prepare4-words/tell.webp";
import w231 from "./assets/prepare4-words/cross-your-mind.webp";
import w232 from "./assets/prepare4-words/have-a-thought.webp";
import w233 from "./assets/prepare4-words/have-second-thoughts.webp";
import w234 from "./assets/prepare4-words/make-up-your-mind.webp";
import w235 from "./assets/prepare4-words/use-your-imagination.webp";
import w236 from "./assets/prepare4-words/look-at.webp";
import w237 from "./assets/prepare4-words/illusion.webp";
import w238 from "./assets/prepare4-words/reliable.webp";
import w239 from "./assets/prepare4-words/evidence.webp";
import w240 from "./assets/prepare4-words/believe.webp";

export const PREPARE4_ART = {
  "get married": w1,
  "start school": w2,
  "athletics": w3,
  "coach": w4,
  "bus stop": w5,
  "look after": w6,
  "passport": w7,
  "get back": w8,
  "pick up": w9,
  "change": w10,
  "price": w11,
  "receipt": w12,
  "horrible": w13,
  "ankle": w14,
  "toothache": w15,
  "stomach ache": w16,
  "broken": w17,
  "bat": w18,
  "donkey": w19,
  "probably": w20,
  "embarrassed": w21,
  "bored": w22,
  "comedy": w23,
  "horror film": w24,
  "look up": w25,
  "boil": w26,
  "tie": w27,
  "audience": w28,
  "studio": w29,
  "colourful": w30,
  "peaceful": w31,
  "firefighter": w32,
  "journalist": w33,
  "receptionist": w34,
  "article": w35,
  "poster": w36,
  "see": w37,
  "watch": w38,
  "attractive": w39,
  "bald": w40,
  "blonde": w41,
  "confident": w42,
  "curly": w43,
  "elderly": w44,
  "handsome": w45,
  "miserable": w46,
  "rude": w47,
  "serious": w48,
  "impatient": w49,
  "untidy": w50,
  "skinny": w51,
  "smart": w52,
  "trendy": w53,
  "uncomfortable": w54,
  "unfashionable": w55,
  "amazingly": w56,
  "carefully": w57,
  "healthily": w58,
  "heavily": w59,
  "lazily": w60,
  "luckily": w61,
  "politely": w62,
  "go to university": w63,
  "have children": w64,
  "leave home": w65,
  "leave school": w66,
  "move home": w67,
  "retire": w68,
  "vote": w69,
  "childhood": w70,
  "adult": w71,
  "generation": w72,
  "boxing": w73,
  "gymnastics": w74,
  "rugby": w75,
  "squash": w76,
  "surfing": w77,
  "volleyball": w78,
  "windsurfing": w79,
  "fit": w80,
  "match": w81,
  "trainer": w82,
  "burglar": w83,
  "burglary": w84,
  "hacker": w85,
  "pickpocket": w86,
  "rob": w87,
  "shoplifter": w88,
  "steal": w89,
  "theft": w90,
  "thief": w91,
  "vandal": w92,
  "vandalism": w93,
  "hacking": w94,
  "crowds": w95,
  "graffiti": w96,
  "pollution": w97,
  "rubbish": w98,
  "power cut": w99,
  "public transport": w100,
  "rush hour": w101,
  "traffic jam": w102,
  "road sign": w103,
  "speed limit": w104,
  "recycling bin": w105,
  "be annoyed": w106,
  "be wrong": w107,
  "make friends": w108,
  "have in common": w109,
  "do a favour": w110,
  "make angry": w111,
  "come round": w112,
  "fall out": w113,
  "get together": w114,
  "hang out": w115,
  "split up": w116,
  "baggage": w117,
  "boarding pass": w118,
  "customs": w119,
  "security check": w120,
  "check in": w121,
  "go away": w122,
  "look around": w123,
  "set off": w124,
  "take off": w125,
  "bank account": w126,
  "checkout": w127,
  "give away": w128,
  "save up": w129,
  "special offer": w130,
  "take back": w131,
  "cost": w132,
  "pay": w133,
  "charge": w134,
  "bitter": w135,
  "delicious": w136,
  "disgusting": w137,
  "frozen": w138,
  "juicy": w139,
  "sour": w140,
  "spicy": w141,
  "sweet": w142,
  "tasty": w143,
  "smell": w144,
  "taste": w145,
  "elbow": w146,
  "shoulder": w147,
  "throat": w148,
  "cough": w149,
  "fever": w150,
  "flu": w151,
  "injure": w152,
  "get better": w153,
  "ant": w154,
  "butterfly": w155,
  "deer": w156,
  "eagle": w157,
  "fox": w158,
  "mosquito": w159,
  "wolf": w160,
  "definitely": w161,
  "perhaps": w162,
  "amazed": w163,
  "confused": w164,
  "disappointed": w165,
  "exhausted": w166,
  "proud": w167,
  "scared": w168,
  "stressed": w169,
  "annoying": w170,
  "relaxing": w171,
  "tiring": w172,
  "animation": w173,
  "chat show": w174,
  "documentary": w175,
  "reality show": w176,
  "science fiction": w177,
  "soap opera": w178,
  "character": w179,
  "plot": w180,
  "soundtrack": w181,
  "trailer": w182,
  "delete a file": w183,
  "do a search": w184,
  "have a virus": w185,
  "install an app": w186,
  "share links": w187,
  "upload photos": w188,
  "shut down": w189,
  "switch on": w190,
  "switch off": w191,
  "turn down": w192,
  "turn up": w193,
  "add up": w194,
  "blow up": w195,
  "carry out": w196,
  "cut up": w197,
  "take away": w198,
  "work out": w199,
  "cover": w200,
  "pour": w201,
  "stir": w202,
  "wrap": w203,
  "biography": w204,
  "director": w205,
  "gallery": w206,
  "novel": w207,
  "painting": w208,
  "poet": w209,
  "sculpture": w210,
  "successful": w211,
  "architect": w212,
  "babysitter": w213,
  "builder": w214,
  "hairdresser": w215,
  "pharmacist": w216,
  "vet": w217,
  "scientist": w218,
  "politician": w219,
  "guitarist": w220,
  "advert": w221,
  "brochure": w222,
  "e-book": w223,
  "graphic novel": w224,
  "notice": w225,
  "sticker": w226,
  "say": w227,
  "speak": w228,
  "talk": w229,
  "tell": w230,
  "cross your mind": w231,
  "have a thought": w232,
  "have second thoughts": w233,
  "make up your mind": w234,
  "use your imagination": w235,
  "look at": w236,
  "illusion": w237,
  "reliable": w238,
  "evidence": w239,
  "believe": w240,
};
