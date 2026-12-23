// Tranh cho game từ vựng Prepare 3 (tạo bằng AI, 3D hoạt hình; từ trùng level trước dùng lại tranh level trước).
import w1 from "./assets/prepare3-words/friendly.webp";
import w2 from "./assets/prepare3-words/popular.webp";
import w3 from "./assets/prepare3-words/forest.webp";
import w4 from "./assets/prepare3-words/elephant.webp";
import w5 from "./assets/prepare3-words/giraffe.webp";
import w6 from "./assets/prepare3-words/unusual.webp";
import w7 from "./assets/prepare3-words/geography.webp";
import w8 from "./assets/prepare3-words/history.webp";
import w9 from "./assets/prepare3-words/maths.webp";
import w10 from "./assets/prepare3-words/science.webp";
import w11 from "./assets/prepare3-words/drama.webp";
import w12 from "./assets/prepare3-words/leather.webp";
import w13 from "./assets/prepare3-words/wool.webp";
import w14 from "./assets/prepare3-words/heavy.webp";
import w15 from "./assets/prepare3-words/tent.webp";
import w16 from "./assets/prepare3-words/bookcase.webp";
import w17 from "./assets/prepare3-words/stairs.webp";
import w18 from "./assets/prepare3-words/badminton.webp";
import w19 from "./assets/prepare3-words/download.webp";
import w20 from "./assets/prepare3-words/palace.webp";
import w21 from "./assets/prepare3-words/statue.webp";
import w22 from "./assets/prepare3-words/because.webp";
import w23 from "./assets/prepare3-words/supermarket.webp";
import w24 from "./assets/prepare3-words/dancing.webp";
import w25 from "./assets/prepare3-words/article.webp";
import w26 from "./assets/prepare3-words/angry.webp";
import w27 from "./assets/prepare3-words/surprised.webp";
import w28 from "./assets/prepare3-words/worried.webp";
import w29 from "./assets/prepare3-words/pick-up.webp";
import w30 from "./assets/prepare3-words/travel.webp";
import w31 from "./assets/prepare3-words/active.webp";
import w32 from "./assets/prepare3-words/creative.webp";
import w33 from "./assets/prepare3-words/funny.webp";
import w34 from "./assets/prepare3-words/helpful.webp";
import w35 from "./assets/prepare3-words/kind.webp";
import w36 from "./assets/prepare3-words/lazy.webp";
import w37 from "./assets/prepare3-words/polite.webp";
import w38 from "./assets/prepare3-words/quiet.webp";
import w39 from "./assets/prepare3-words/surname.webp";
import w40 from "./assets/prepare3-words/address.webp";
import w41 from "./assets/prepare3-words/desert.webp";
import w42 from "./assets/prepare3-words/hill.webp";
import w43 from "./assets/prepare3-words/lake.webp";
import w44 from "./assets/prepare3-words/mountain.webp";
import w45 from "./assets/prepare3-words/valley.webp";
import w46 from "./assets/prepare3-words/volcano.webp";
import w47 from "./assets/prepare3-words/dolphin.webp";
import w48 from "./assets/prepare3-words/penguin.webp";
import w49 from "./assets/prepare3-words/whale.webp";
import w50 from "./assets/prepare3-words/guest.webp";
import w51 from "./assets/prepare3-words/guidebook.webp";
import w52 from "./assets/prepare3-words/luggage.webp";
import w53 from "./assets/prepare3-words/map.webp";
import w54 from "./assets/prepare3-words/receptionist.webp";
import w55 from "./assets/prepare3-words/suitcase.webp";
import w56 from "./assets/prepare3-words/tourist.webp";
import w57 from "./assets/prepare3-words/visitor.webp";
import w58 from "./assets/prepare3-words/by-coach.webp";
import w59 from "./assets/prepare3-words/by-tram.webp";
import w60 from "./assets/prepare3-words/by-underground.webp";
import w61 from "./assets/prepare3-words/on-foot.webp";
import w62 from "./assets/prepare3-words/balcony.webp";
import w63 from "./assets/prepare3-words/ceiling.webp";
import w64 from "./assets/prepare3-words/cooker.webp";
import w65 from "./assets/prepare3-words/cupboard.webp";
import w66 from "./assets/prepare3-words/entrance.webp";
import w67 from "./assets/prepare3-words/ground-floor.webp";
import w68 from "./assets/prepare3-words/sink.webp";
import w69 from "./assets/prepare3-words/cosy.webp";
import w70 from "./assets/prepare3-words/peaceful.webp";
import w71 from "./assets/prepare3-words/tiny.webp";
import w72 from "./assets/prepare3-words/comfortable.webp";
import w73 from "./assets/prepare3-words/biology.webp";
import w74 from "./assets/prepare3-words/chemistry.webp";
import w75 from "./assets/prepare3-words/physics.webp";
import w76 from "./assets/prepare3-words/foreign-languages.webp";
import w77 from "./assets/prepare3-words/design-and-technology.webp";
import w78 from "./assets/prepare3-words/ict.webp";
import w79 from "./assets/prepare3-words/pe.webp";
import w80 from "./assets/prepare3-words/cotton.webp";
import w81 from "./assets/prepare3-words/metal.webp";
import w82 from "./assets/prepare3-words/plastic.webp";
import w83 from "./assets/prepare3-words/silver.webp";
import w84 from "./assets/prepare3-words/colourful.webp";
import w85 from "./assets/prepare3-words/round.webp";
import w86 from "./assets/prepare3-words/smooth.webp";
import w87 from "./assets/prepare3-words/soft.webp";
import w88 from "./assets/prepare3-words/wooden.webp";
import w89 from "./assets/prepare3-words/camping.webp";
import w90 from "./assets/prepare3-words/hiking.webp";
import w91 from "./assets/prepare3-words/sailing.webp";
import w92 from "./assets/prepare3-words/waterskiing.webp";
import w93 from "./assets/prepare3-words/backpack.webp";
import w94 from "./assets/prepare3-words/sleeping-bag.webp";
import w95 from "./assets/prepare3-words/sun-cream.webp";
import w96 from "./assets/prepare3-words/torch.webp";
import w97 from "./assets/prepare3-words/trainers.webp";
import w98 from "./assets/prepare3-words/get-lost.webp";
import w99 from "./assets/prepare3-words/get-back.webp";
import w100 from "./assets/prepare3-words/air-conditioning.webp";
import w101 from "./assets/prepare3-words/barbecue.webp";
import w102 from "./assets/prepare3-words/bin.webp";
import w103 from "./assets/prepare3-words/drawer.webp";
import w104 from "./assets/prepare3-words/fridge.webp";
import w105 from "./assets/prepare3-words/heating.webp";
import w106 from "./assets/prepare3-words/roof.webp";
import w107 from "./assets/prepare3-words/washing-machine.webp";
import w108 from "./assets/prepare3-words/letter.webp";
import w109 from "./assets/prepare3-words/ring.webp";
import w110 from "./assets/prepare3-words/card-game.webp";
import w111 from "./assets/prepare3-words/climbing.webp";
import w112 from "./assets/prepare3-words/karate.webp";
import w113 from "./assets/prepare3-words/puzzle.webp";
import w114 from "./assets/prepare3-words/champion.webp";
import w115 from "./assets/prepare3-words/prize.webp";
import w116 from "./assets/prepare3-words/tournament.webp";
import w117 from "./assets/prepare3-words/take-part.webp";
import w118 from "./assets/prepare3-words/professional.webp";
import w119 from "./assets/prepare3-words/cleaner.webp";
import w120 from "./assets/prepare3-words/photographer.webp";
import w121 from "./assets/prepare3-words/classmate.webp";
import w122 from "./assets/prepare3-words/member.webp";
import w123 from "./assets/prepare3-words/neighbour.webp";
import w124 from "./assets/prepare3-words/penfriend.webp";
import w125 from "./assets/prepare3-words/relative.webp";
import w126 from "./assets/prepare3-words/best-friend.webp";
import w127 from "./assets/prepare3-words/blog.webp";
import w128 from "./assets/prepare3-words/upload.webp";
import w129 from "./assets/prepare3-words/message-board.webp";
import w130 from "./assets/prepare3-words/search.webp";
import w131 from "./assets/prepare3-words/save.webp";
import w132 from "./assets/prepare3-words/art-gallery.webp";
import w133 from "./assets/prepare3-words/cathedral.webp";
import w134 from "./assets/prepare3-words/fountain.webp";
import w135 from "./assets/prepare3-words/mosque.webp";
import w136 from "./assets/prepare3-words/skyscraper.webp";
import w137 from "./assets/prepare3-words/stadium.webp";
import w138 from "./assets/prepare3-words/temple.webp";
import w139 from "./assets/prepare3-words/electricity.webp";
import w140 from "./assets/prepare3-words/furniture.webp";
import w141 from "./assets/prepare3-words/traffic.webp";
import w142 from "./assets/prepare3-words/comedy.webp";
import w143 from "./assets/prepare3-words/thriller.webp";
import w144 from "./assets/prepare3-words/musical.webp";
import w145 from "./assets/prepare3-words/horror-film.webp";
import w146 from "./assets/prepare3-words/action-film.webp";
import w147 from "./assets/prepare3-words/adventure-film.webp";
import w148 from "./assets/prepare3-words/animated-film.webp";
import w149 from "./assets/prepare3-words/while.webp";
import w150 from "./assets/prepare3-words/where.webp";
import w151 from "./assets/prepare3-words/but.webp";
import w152 from "./assets/prepare3-words/if.webp";
import w153 from "./assets/prepare3-words/explore-a-cave.webp";
import w154 from "./assets/prepare3-words/climb-a-tree.webp";
import w155 from "./assets/prepare3-words/look-for-fossils.webp";
import w156 from "./assets/prepare3-words/pick-wild-fruit.webp";
import w157 from "./assets/prepare3-words/track-wild-animals.webp";
import w158 from "./assets/prepare3-words/record-birdsong.webp";
import w159 from "./assets/prepare3-words/broken.webp";
import w160 from "./assets/prepare3-words/eaten.webp";
import w161 from "./assets/prepare3-words/flown.webp";
import w162 from "./assets/prepare3-words/ridden.webp";
import w163 from "./assets/prepare3-words/swum.webp";
import w164 from "./assets/prepare3-words/slept.webp";
import w165 from "./assets/prepare3-words/bakery.webp";
import w166 from "./assets/prepare3-words/bookshop.webp";
import w167 from "./assets/prepare3-words/department-store.webp";
import w168 from "./assets/prepare3-words/market.webp";
import w169 from "./assets/prepare3-words/sweet-shop.webp";
import w170 from "./assets/prepare3-words/clothes-shop.webp";
import w171 from "./assets/prepare3-words/a-pair-of.webp";
import w172 from "./assets/prepare3-words/a-slice-of.webp";
import w173 from "./assets/prepare3-words/a-set-of.webp";
import w174 from "./assets/prepare3-words/litres.webp";
import w175 from "./assets/prepare3-words/metres.webp";
import w176 from "./assets/prepare3-words/chatting.webp";
import w177 from "./assets/prepare3-words/cooking.webp";
import w178 from "./assets/prepare3-words/photography.webp";
import w179 from "./assets/prepare3-words/singing.webp";
import w180 from "./assets/prepare3-words/collecting-things.webp";
import w181 from "./assets/prepare3-words/playing-sport.webp";
import w182 from "./assets/prepare3-words/reading-books.webp";
import w183 from "./assets/prepare3-words/have-a-laugh.webp";
import w184 from "./assets/prepare3-words/enjoy-yourself.webp";
import w185 from "./assets/prepare3-words/have-fun.webp";
import w186 from "./assets/prepare3-words/a-fun-day-out.webp";
import w187 from "./assets/prepare3-words/exercise.webp";
import w188 from "./assets/prepare3-words/guess.webp";
import w189 from "./assets/prepare3-words/list.webp";
import w190 from "./assets/prepare3-words/look-up.webp";
import w191 from "./assets/prepare3-words/meaning.webp";
import w192 from "./assets/prepare3-words/mistake.webp";
import w193 from "./assets/prepare3-words/spell.webp";
import w194 from "./assets/prepare3-words/topic.webp";
import w195 from "./assets/prepare3-words/translate.webp";
import w196 from "./assets/prepare3-words/billion.webp";
import w197 from "./assets/prepare3-words/million.webp";
import w198 from "./assets/prepare3-words/ankle.webp";
import w199 from "./assets/prepare3-words/blood.webp";
import w200 from "./assets/prepare3-words/brain.webp";
import w201 from "./assets/prepare3-words/finger.webp";
import w202 from "./assets/prepare3-words/stomach.webp";
import w203 from "./assets/prepare3-words/thumb.webp";
import w204 from "./assets/prepare3-words/tongue.webp";
import w205 from "./assets/prepare3-words/embarrassed.webp";
import w206 from "./assets/prepare3-words/lonely.webp";
import w207 from "./assets/prepare3-words/bring-back.webp";
import w208 from "./assets/prepare3-words/find-out.webp";
import w209 from "./assets/prepare3-words/give-back.webp";
import w210 from "./assets/prepare3-words/put-down.webp";
import w211 from "./assets/prepare3-words/take-out.webp";
import w212 from "./assets/prepare3-words/author.webp";
import w213 from "./assets/prepare3-words/chapter.webp";
import w214 from "./assets/prepare3-words/opinion.webp";
import w215 from "./assets/prepare3-words/shelf.webp";
import w216 from "./assets/prepare3-words/title.webp";
import w217 from "./assets/prepare3-words/pages.webp";
import w218 from "./assets/prepare3-words/add.webp";
import w219 from "./assets/prepare3-words/bake.webp";
import w220 from "./assets/prepare3-words/boil.webp";
import w221 from "./assets/prepare3-words/mix.webp";
import w222 from "./assets/prepare3-words/prepare.webp";
import w223 from "./assets/prepare3-words/fried.webp";
import w224 from "./assets/prepare3-words/grilled.webp";
import w225 from "./assets/prepare3-words/roast.webp";
import w226 from "./assets/prepare3-words/beans.webp";
import w227 from "./assets/prepare3-words/garlic.webp";
import w228 from "./assets/prepare3-words/steak.webp";
import w229 from "./assets/prepare3-words/make-the-bed.webp";
import w230 from "./assets/prepare3-words/be-born.webp";
import w231 from "./assets/prepare3-words/become-a-teenager.webp";
import w232 from "./assets/prepare3-words/get-married.webp";
import w233 from "./assets/prepare3-words/go-to-high-school.webp";
import w234 from "./assets/prepare3-words/move-house.webp";
import w235 from "./assets/prepare3-words/start-school.webp";
import w236 from "./assets/prepare3-words/start-working.webp";
import w237 from "./assets/prepare3-words/change-schools.webp";
import w238 from "./assets/prepare3-words/take-exams.webp";
import w239 from "./assets/prepare3-words/learn-to-walk.webp";
import w240 from "./assets/prepare3-words/change.webp";

export const PREPARE3_ART = {
  "friendly": w1,
  "popular": w2,
  "forest": w3,
  "elephant": w4,
  "giraffe": w5,
  "unusual": w6,
  "geography": w7,
  "history": w8,
  "maths": w9,
  "science": w10,
  "drama": w11,
  "leather": w12,
  "wool": w13,
  "heavy": w14,
  "tent": w15,
  "bookcase": w16,
  "stairs": w17,
  "badminton": w18,
  "download": w19,
  "palace": w20,
  "statue": w21,
  "because": w22,
  "supermarket": w23,
  "dancing": w24,
  "article": w25,
  "angry": w26,
  "surprised": w27,
  "worried": w28,
  "pick up": w29,
  "travel": w30,
  "active": w31,
  "creative": w32,
  "funny": w33,
  "helpful": w34,
  "kind": w35,
  "lazy": w36,
  "polite": w37,
  "quiet": w38,
  "surname": w39,
  "address": w40,
  "desert": w41,
  "hill": w42,
  "lake": w43,
  "mountain": w44,
  "valley": w45,
  "volcano": w46,
  "dolphin": w47,
  "penguin": w48,
  "whale": w49,
  "guest": w50,
  "guidebook": w51,
  "luggage": w52,
  "map": w53,
  "receptionist": w54,
  "suitcase": w55,
  "tourist": w56,
  "visitor": w57,
  "by coach": w58,
  "by tram": w59,
  "by underground": w60,
  "on foot": w61,
  "balcony": w62,
  "ceiling": w63,
  "cooker": w64,
  "cupboard": w65,
  "entrance": w66,
  "ground floor": w67,
  "sink": w68,
  "cosy": w69,
  "peaceful": w70,
  "tiny": w71,
  "comfortable": w72,
  "biology": w73,
  "chemistry": w74,
  "physics": w75,
  "foreign languages": w76,
  "design and technology": w77,
  "ICT": w78,
  "PE": w79,
  "cotton": w80,
  "metal": w81,
  "plastic": w82,
  "silver": w83,
  "colourful": w84,
  "round": w85,
  "smooth": w86,
  "soft": w87,
  "wooden": w88,
  "camping": w89,
  "hiking": w90,
  "sailing": w91,
  "waterskiing": w92,
  "backpack": w93,
  "sleeping bag": w94,
  "sun cream": w95,
  "torch": w96,
  "trainers": w97,
  "get lost": w98,
  "get back": w99,
  "air conditioning": w100,
  "barbecue": w101,
  "bin": w102,
  "drawer": w103,
  "fridge": w104,
  "heating": w105,
  "roof": w106,
  "washing machine": w107,
  "letter": w108,
  "ring": w109,
  "card game": w110,
  "climbing": w111,
  "karate": w112,
  "puzzle": w113,
  "champion": w114,
  "prize": w115,
  "tournament": w116,
  "take part": w117,
  "professional": w118,
  "cleaner": w119,
  "photographer": w120,
  "classmate": w121,
  "member": w122,
  "neighbour": w123,
  "penfriend": w124,
  "relative": w125,
  "best friend": w126,
  "blog": w127,
  "upload": w128,
  "message board": w129,
  "search": w130,
  "save": w131,
  "art gallery": w132,
  "cathedral": w133,
  "fountain": w134,
  "mosque": w135,
  "skyscraper": w136,
  "stadium": w137,
  "temple": w138,
  "electricity": w139,
  "furniture": w140,
  "traffic": w141,
  "comedy": w142,
  "thriller": w143,
  "musical": w144,
  "horror film": w145,
  "action film": w146,
  "adventure film": w147,
  "animated film": w148,
  "while": w149,
  "where": w150,
  "but": w151,
  "if": w152,
  "explore a cave": w153,
  "climb a tree": w154,
  "look for fossils": w155,
  "pick wild fruit": w156,
  "track wild animals": w157,
  "record birdsong": w158,
  "broken": w159,
  "eaten": w160,
  "flown": w161,
  "ridden": w162,
  "swum": w163,
  "slept": w164,
  "bakery": w165,
  "bookshop": w166,
  "department store": w167,
  "market": w168,
  "sweet shop": w169,
  "clothes shop": w170,
  "a pair of": w171,
  "a slice of": w172,
  "a set of": w173,
  "litres": w174,
  "metres": w175,
  "chatting": w176,
  "cooking": w177,
  "photography": w178,
  "singing": w179,
  "collecting things": w180,
  "playing sport": w181,
  "reading books": w182,
  "have a laugh": w183,
  "enjoy yourself": w184,
  "have fun": w185,
  "a fun day out": w186,
  "exercise": w187,
  "guess": w188,
  "list": w189,
  "look up": w190,
  "meaning": w191,
  "mistake": w192,
  "spell": w193,
  "topic": w194,
  "translate": w195,
  "billion": w196,
  "million": w197,
  "ankle": w198,
  "blood": w199,
  "brain": w200,
  "finger": w201,
  "stomach": w202,
  "thumb": w203,
  "tongue": w204,
  "embarrassed": w205,
  "lonely": w206,
  "bring back": w207,
  "find out": w208,
  "give back": w209,
  "put down": w210,
  "take out": w211,
  "author": w212,
  "chapter": w213,
  "opinion": w214,
  "shelf": w215,
  "title": w216,
  "pages": w217,
  "add": w218,
  "bake": w219,
  "boil": w220,
  "mix": w221,
  "prepare": w222,
  "fried": w223,
  "grilled": w224,
  "roast": w225,
  "beans": w226,
  "garlic": w227,
  "steak": w228,
  "make the bed": w229,
  "be born": w230,
  "become a teenager": w231,
  "get married": w232,
  "go to high school": w233,
  "move house": w234,
  "start school": w235,
  "start working": w236,
  "change schools": w237,
  "take exams": w238,
  "learn to walk": w239,
  "change": w240,
};
