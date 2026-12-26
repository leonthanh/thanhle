// Tranh cho game từ vựng Prepare 5 (tạo bằng AI, 3D hoạt hình; từ trùng level trước dùng lại tranh level trước).
import w1 from "./assets/prepare5-words/charge.webp";
import w2 from "./assets/prepare5-words/discount.webp";
import w3 from "./assets/prepare5-words/receipt.webp";
import w4 from "./assets/prepare5-words/annoying.webp";
import w5 from "./assets/prepare5-words/reliable.webp";
import w6 from "./assets/prepare5-words/footballer.webp";
import w7 from "./assets/prepare5-words/winner.webp";
import w8 from "./assets/prepare5-words/pour.webp";
import w9 from "./assets/prepare5-words/cough.webp";
import w10 from "./assets/prepare5-words/injure.webp";
import w11 from "./assets/prepare5-words/guitarist.webp";
import w12 from "./assets/prepare5-words/studio.webp";
import w13 from "./assets/prepare5-words/cosy.webp";
import w14 from "./assets/prepare5-words/unusual.webp";
import w15 from "./assets/prepare5-words/screen.webp";
import w16 from "./assets/prepare5-words/check-in.webp";
import w17 from "./assets/prepare5-words/go-away.webp";
import w18 from "./assets/prepare5-words/sail.webp";
import w19 from "./assets/prepare5-words/set-off.webp";
import w20 from "./assets/prepare5-words/on-foot.webp";
import w21 from "./assets/prepare5-words/bake.webp";
import w22 from "./assets/prepare5-words/barbecue.webp";
import w23 from "./assets/prepare5-words/boil.webp";
import w24 from "./assets/prepare5-words/roast.webp";
import w25 from "./assets/prepare5-words/stir.webp";
import w26 from "./assets/prepare5-words/taste.webp";
import w27 from "./assets/prepare5-words/air-conditioning.webp";
import w28 from "./assets/prepare5-words/pollution.webp";
import w29 from "./assets/prepare5-words/valley.webp";
import w30 from "./assets/prepare5-words/director.webp";
import w31 from "./assets/prepare5-words/musical.webp";
import w32 from "./assets/prepare5-words/soundtrack.webp";
import w33 from "./assets/prepare5-words/quite.webp";
import w34 from "./assets/prepare5-words/lonely.webp";
import w35 from "./assets/prepare5-words/rude.webp";
import w36 from "./assets/prepare5-words/work-out.webp";
import w37 from "./assets/prepare5-words/charges.webp";
import w38 from "./assets/prepare5-words/exchange.webp";
import w39 from "./assets/prepare5-words/online-shopping.webp";
import w40 from "./assets/prepare5-words/refunds.webp";
import w41 from "./assets/prepare5-words/send-back.webp";
import w42 from "./assets/prepare5-words/serve.webp";
import w43 from "./assets/prepare5-words/service.webp";
import w44 from "./assets/prepare5-words/shop.webp";
import w45 from "./assets/prepare5-words/spend.webp";
import w46 from "./assets/prepare5-words/anxious.webp";
import w47 from "./assets/prepare5-words/easygoing.webp";
import w48 from "./assets/prepare5-words/jealous.webp";
import w49 from "./assets/prepare5-words/loyal.webp";
import w50 from "./assets/prepare5-words/sensible.webp";
import w51 from "./assets/prepare5-words/sociable.webp";
import w52 from "./assets/prepare5-words/thoughtful.webp";
import w53 from "./assets/prepare5-words/talented.webp";
import w54 from "./assets/prepare5-words/unkind.webp";
import w55 from "./assets/prepare5-words/unlucky.webp";
import w56 from "./assets/prepare5-words/join-a-club.webp";
import w57 from "./assets/prepare5-words/score-a-goal.webp";
import w58 from "./assets/prepare5-words/win-a-prize.webp";
import w59 from "./assets/prepare5-words/competitor.webp";
import w60 from "./assets/prepare5-words/climber.webp";
import w61 from "./assets/prepare5-words/runner.webp";
import w62 from "./assets/prepare5-words/sailor.webp";
import w63 from "./assets/prepare5-words/spectator.webp";
import w64 from "./assets/prepare5-words/surfer.webp";
import w65 from "./assets/prepare5-words/swimmer.webp";
import w66 from "./assets/prepare5-words/earthquake.webp";
import w67 from "./assets/prepare5-words/flood.webp";
import w68 from "./assets/prepare5-words/flow.webp";
import w69 from "./assets/prepare5-words/lightning.webp";
import w70 from "./assets/prepare5-words/rise.webp";
import w71 from "./assets/prepare5-words/shake.webp";
import w72 from "./assets/prepare5-words/snowstorm.webp";
import w73 from "./assets/prepare5-words/tornado.webp";
import w74 from "./assets/prepare5-words/clear-up.webp";
import w75 from "./assets/prepare5-words/put-out.webp";
import w76 from "./assets/prepare5-words/burn-down.webp";
import w77 from "./assets/prepare5-words/create.webp";
import w78 from "./assets/prepare5-words/customise.webp";
import w79 from "./assets/prepare5-words/decorate.webp";
import w80 from "./assets/prepare5-words/design.webp";
import w81 from "./assets/prepare5-words/fix.webp";
import w82 from "./assets/prepare5-words/mend.webp";
import w83 from "./assets/prepare5-words/rebuild.webp";
import w84 from "./assets/prepare5-words/recycle.webp";
import w85 from "./assets/prepare5-words/sew.webp";
import w86 from "./assets/prepare5-words/recently.webp";
import w87 from "./assets/prepare5-words/nowadays.webp";
import w88 from "./assets/prepare5-words/lately.webp";
import w89 from "./assets/prepare5-words/ache.webp";
import w90 from "./assets/prepare5-words/beat.webp";
import w91 from "./assets/prepare5-words/bleed.webp";
import w92 from "./assets/prepare5-words/blink.webp";
import w93 from "./assets/prepare5-words/blow-your-nose.webp";
import w94 from "./assets/prepare5-words/breathe.webp";
import w95 from "./assets/prepare5-words/cut.webp";
import w96 from "./assets/prepare5-words/recover.webp";
import w97 from "./assets/prepare5-words/yawn.webp";
import w98 from "./assets/prepare5-words/sneeze.webp";
import w99 from "./assets/prepare5-words/celebrity.webp";
import w100 from "./assets/prepare5-words/clip.webp";
import w101 from "./assets/prepare5-words/concert-hall.webp";
import w102 from "./assets/prepare5-words/dj.webp";
import w103 from "./assets/prepare5-words/festival.webp";
import w104 from "./assets/prepare5-words/gig.webp";
import w105 from "./assets/prepare5-words/lyrics.webp";
import w106 from "./assets/prepare5-words/music-channel.webp";
import w107 from "./assets/prepare5-words/music-video.webp";
import w108 from "./assets/prepare5-words/sound-technician.webp";
import w109 from "./assets/prepare5-words/classic.webp";
import w110 from "./assets/prepare5-words/historic.webp";
import w111 from "./assets/prepare5-words/modern.webp";
import w112 from "./assets/prepare5-words/traditional.webp";
import w113 from "./assets/prepare5-words/ancient.webp";
import w114 from "./assets/prepare5-words/enormous.webp";
import w115 from "./assets/prepare5-words/spectacular.webp";
import w116 from "./assets/prepare5-words/brand-new.webp";
import w117 from "./assets/prepare5-words/freezing.webp";
import w118 from "./assets/prepare5-words/terrible.webp";
import w119 from "./assets/prepare5-words/connection.webp";
import w120 from "./assets/prepare5-words/display.webp";
import w121 from "./assets/prepare5-words/experiments.webp";
import w122 from "./assets/prepare5-words/fuel.webp";
import w123 from "./assets/prepare5-words/invention.webp";
import w124 from "./assets/prepare5-words/plug-in.webp";
import w125 from "./assets/prepare5-words/power.webp";
import w126 from "./assets/prepare5-words/pump.webp";
import w127 from "./assets/prepare5-words/satellite.webp";
import w128 from "./assets/prepare5-words/battery.webp";
import w129 from "./assets/prepare5-words/charger.webp";
import w130 from "./assets/prepare5-words/creature.webp";
import w131 from "./assets/prepare5-words/crop.webp";
import w132 from "./assets/prepare5-words/endangered.webp";
import w133 from "./assets/prepare5-words/environment.webp";
import w134 from "./assets/prepare5-words/habitat.webp";
import w135 from "./assets/prepare5-words/hunting.webp";
import w136 from "./assets/prepare5-words/jungle.webp";
import w137 from "./assets/prepare5-words/landscape.webp";
import w138 from "./assets/prepare5-words/population.webp";
import w139 from "./assets/prepare5-words/rainforest.webp";
import w140 from "./assets/prepare5-words/at-risk.webp";
import w141 from "./assets/prepare5-words/at-first.webp";
import w142 from "./assets/prepare5-words/attend.webp";
import w143 from "./assets/prepare5-words/boarding-school.webp";
import w144 from "./assets/prepare5-words/degree.webp";
import w145 from "./assets/prepare5-words/education.webp";
import w146 from "./assets/prepare5-words/primary.webp";
import w147 from "./assets/prepare5-words/qualifications.webp";
import w148 from "./assets/prepare5-words/secondary.webp";
import w149 from "./assets/prepare5-words/undergraduate.webp";
import w150 from "./assets/prepare5-words/classroom.webp";
import w151 from "./assets/prepare5-words/blackboard.webp";
import w152 from "./assets/prepare5-words/homework.webp";
import w153 from "./assets/prepare5-words/timetable.webp";
import w154 from "./assets/prepare5-words/abroad.webp";
import w155 from "./assets/prepare5-words/be-held-up.webp";
import w156 from "./assets/prepare5-words/land.webp";
import w157 from "./assets/prepare5-words/reach.webp";
import w158 from "./assets/prepare5-words/tour.webp";
import w159 from "./assets/prepare5-words/unpack.webp";
import w160 from "./assets/prepare5-words/on-board.webp";
import w161 from "./assets/prepare5-words/block.webp";
import w162 from "./assets/prepare5-words/comment.webp";
import w163 from "./assets/prepare5-words/follow.webp";
import w164 from "./assets/prepare5-words/post.webp";
import w165 from "./assets/prepare5-words/share.webp";
import w166 from "./assets/prepare5-words/tag.webp";
import w167 from "./assets/prepare5-words/take-down.webp";
import w168 from "./assets/prepare5-words/in-advance.webp";
import w169 from "./assets/prepare5-words/in-detail.webp";
import w170 from "./assets/prepare5-words/in-fact.webp";
import w171 from "./assets/prepare5-words/in-general.webp";
import w172 from "./assets/prepare5-words/in-the-end.webp";
import w173 from "./assets/prepare5-words/bite.webp";
import w174 from "./assets/prepare5-words/burn.webp";
import w175 from "./assets/prepare5-words/freeze.webp";
import w176 from "./assets/prepare5-words/fry.webp";
import w177 from "./assets/prepare5-words/grill.webp";
import w178 from "./assets/prepare5-words/steam.webp";
import w179 from "./assets/prepare5-words/bug.webp";
import w180 from "./assets/prepare5-words/facilities.webp";
import w181 from "./assets/prepare5-words/health-centre.webp";
import w182 from "./assets/prepare5-words/ruins.webp";
import w183 from "./assets/prepare5-words/street-light.webp";
import w184 from "./assets/prepare5-words/wildlife.webp";
import w185 from "./assets/prepare5-words/move-out.webp";
import w186 from "./assets/prepare5-words/stay-in.webp";
import w187 from "./assets/prepare5-words/end-up.webp";
import w188 from "./assets/prepare5-words/animated.webp";
import w189 from "./assets/prepare5-words/performance.webp";
import w190 from "./assets/prepare5-words/recording.webp";
import w191 from "./assets/prepare5-words/role.webp";
import w192 from "./assets/prepare5-words/announce.webp";
import w193 from "./assets/prepare5-words/demand.webp";
import w194 from "./assets/prepare5-words/explain.webp";
import w195 from "./assets/prepare5-words/insist.webp";
import w196 from "./assets/prepare5-words/suggest.webp";
import w197 from "./assets/prepare5-words/apologise.webp";
import w198 from "./assets/prepare5-words/complain.webp";
import w199 from "./assets/prepare5-words/disagree.webp";
import w200 from "./assets/prepare5-words/joke.webp";
import w201 from "./assets/prepare5-words/promise.webp";
import w202 from "./assets/prepare5-words/remind.webp";
import w203 from "./assets/prepare5-words/warn.webp";
import w204 from "./assets/prepare5-words/wonder.webp";
import w205 from "./assets/prepare5-words/fairly.webp";
import w206 from "./assets/prepare5-words/pretty.webp";
import w207 from "./assets/prepare5-words/reasonably.webp";
import w208 from "./assets/prepare5-words/annoyed.webp";
import w209 from "./assets/prepare5-words/charming.webp";
import w210 from "./assets/prepare5-words/curious.webp";
import w211 from "./assets/prepare5-words/delighted.webp";
import w212 from "./assets/prepare5-words/nasty.webp";
import w213 from "./assets/prepare5-words/shy.webp";
import w214 from "./assets/prepare5-words/unexpected.webp";
import w215 from "./assets/prepare5-words/despite.webp";
import w216 from "./assets/prepare5-words/instead-of.webp";
import w217 from "./assets/prepare5-words/unless.webp";
import w218 from "./assets/prepare5-words/arrange.webp";
import w219 from "./assets/prepare5-words/calculate.webp";
import w220 from "./assets/prepare5-words/deal-with.webp";
import w221 from "./assets/prepare5-words/deliver.webp";
import w222 from "./assets/prepare5-words/develop.webp";
import w223 from "./assets/prepare5-words/handle.webp";
import w224 from "./assets/prepare5-words/install.webp";
import w225 from "./assets/prepare5-words/manage.webp";
import w226 from "./assets/prepare5-words/organise.webp";
import w227 from "./assets/prepare5-words/produce.webp";
import w228 from "./assets/prepare5-words/run.webp";
import w229 from "./assets/prepare5-words/update.webp";
import w230 from "./assets/prepare5-words/achieve.webp";
import w231 from "./assets/prepare5-words/admire.webp";
import w232 from "./assets/prepare5-words/aim.webp";
import w233 from "./assets/prepare5-words/dream.webp";
import w234 from "./assets/prepare5-words/encourage.webp";
import w235 from "./assets/prepare5-words/imagine.webp";
import w236 from "./assets/prepare5-words/try-your-best.webp";
import w237 from "./assets/prepare5-words/believe-in.webp";
import w238 from "./assets/prepare5-words/depend-on.webp";
import w239 from "./assets/prepare5-words/go-for.webp";
import w240 from "./assets/prepare5-words/keep-on.webp";

export const PREPARE5_ART = {
  "charge": w1,
  "discount": w2,
  "receipt": w3,
  "annoying": w4,
  "reliable": w5,
  "footballer": w6,
  "winner": w7,
  "pour": w8,
  "cough": w9,
  "injure": w10,
  "guitarist": w11,
  "studio": w12,
  "cosy": w13,
  "unusual": w14,
  "screen": w15,
  "check in": w16,
  "go away": w17,
  "sail": w18,
  "set off": w19,
  "on foot": w20,
  "bake": w21,
  "barbecue": w22,
  "boil": w23,
  "roast": w24,
  "stir": w25,
  "taste": w26,
  "air conditioning": w27,
  "pollution": w28,
  "valley": w29,
  "director": w30,
  "musical": w31,
  "soundtrack": w32,
  "quite": w33,
  "lonely": w34,
  "rude": w35,
  "work out": w36,
  "charges": w37,
  "exchange": w38,
  "online shopping": w39,
  "refunds": w40,
  "send back": w41,
  "serve": w42,
  "service": w43,
  "shop": w44,
  "spend": w45,
  "anxious": w46,
  "easygoing": w47,
  "jealous": w48,
  "loyal": w49,
  "sensible": w50,
  "sociable": w51,
  "thoughtful": w52,
  "talented": w53,
  "unkind": w54,
  "unlucky": w55,
  "join a club": w56,
  "score a goal": w57,
  "win a prize": w58,
  "competitor": w59,
  "climber": w60,
  "runner": w61,
  "sailor": w62,
  "spectator": w63,
  "surfer": w64,
  "swimmer": w65,
  "earthquake": w66,
  "flood": w67,
  "flow": w68,
  "lightning": w69,
  "rise": w70,
  "shake": w71,
  "snowstorm": w72,
  "tornado": w73,
  "clear up": w74,
  "put out": w75,
  "burn down": w76,
  "create": w77,
  "customise": w78,
  "decorate": w79,
  "design": w80,
  "fix": w81,
  "mend": w82,
  "rebuild": w83,
  "recycle": w84,
  "sew": w85,
  "recently": w86,
  "nowadays": w87,
  "lately": w88,
  "ache": w89,
  "beat": w90,
  "bleed": w91,
  "blink": w92,
  "blow your nose": w93,
  "breathe": w94,
  "cut": w95,
  "recover": w96,
  "yawn": w97,
  "sneeze": w98,
  "celebrity": w99,
  "clip": w100,
  "concert hall": w101,
  "DJ": w102,
  "festival": w103,
  "gig": w104,
  "lyrics": w105,
  "music channel": w106,
  "music video": w107,
  "sound technician": w108,
  "classic": w109,
  "historic": w110,
  "modern": w111,
  "traditional": w112,
  "ancient": w113,
  "enormous": w114,
  "spectacular": w115,
  "brand new": w116,
  "freezing": w117,
  "terrible": w118,
  "connection": w119,
  "display": w120,
  "experiments": w121,
  "fuel": w122,
  "invention": w123,
  "plug in": w124,
  "power": w125,
  "pump": w126,
  "satellite": w127,
  "battery": w128,
  "charger": w129,
  "creature": w130,
  "crop": w131,
  "endangered": w132,
  "environment": w133,
  "habitat": w134,
  "hunting": w135,
  "jungle": w136,
  "landscape": w137,
  "population": w138,
  "rainforest": w139,
  "at risk": w140,
  "at first": w141,
  "attend": w142,
  "boarding school": w143,
  "degree": w144,
  "education": w145,
  "primary": w146,
  "qualifications": w147,
  "secondary": w148,
  "undergraduate": w149,
  "classroom": w150,
  "blackboard": w151,
  "homework": w152,
  "timetable": w153,
  "abroad": w154,
  "be held up": w155,
  "land": w156,
  "reach": w157,
  "tour": w158,
  "unpack": w159,
  "on board": w160,
  "block": w161,
  "comment": w162,
  "follow": w163,
  "post": w164,
  "share": w165,
  "tag": w166,
  "take down": w167,
  "in advance": w168,
  "in detail": w169,
  "in fact": w170,
  "in general": w171,
  "in the end": w172,
  "bite": w173,
  "burn": w174,
  "freeze": w175,
  "fry": w176,
  "grill": w177,
  "steam": w178,
  "bug": w179,
  "facilities": w180,
  "health centre": w181,
  "ruins": w182,
  "street light": w183,
  "wildlife": w184,
  "move out": w185,
  "stay in": w186,
  "end up": w187,
  "animated": w188,
  "performance": w189,
  "recording": w190,
  "role": w191,
  "announce": w192,
  "demand": w193,
  "explain": w194,
  "insist": w195,
  "suggest": w196,
  "apologise": w197,
  "complain": w198,
  "disagree": w199,
  "joke": w200,
  "promise": w201,
  "remind": w202,
  "warn": w203,
  "wonder": w204,
  "fairly": w205,
  "pretty": w206,
  "reasonably": w207,
  "annoyed": w208,
  "charming": w209,
  "curious": w210,
  "delighted": w211,
  "nasty": w212,
  "shy": w213,
  "unexpected": w214,
  "despite": w215,
  "instead of": w216,
  "unless": w217,
  "arrange": w218,
  "calculate": w219,
  "deal with": w220,
  "deliver": w221,
  "develop": w222,
  "handle": w223,
  "install": w224,
  "manage": w225,
  "organise": w226,
  "produce": w227,
  "run": w228,
  "update": w229,
  "achieve": w230,
  "admire": w231,
  "aim": w232,
  "dream": w233,
  "encourage": w234,
  "imagine": w235,
  "try your best": w236,
  "believe in": w237,
  "depend on": w238,
  "go for": w239,
  "keep on": w240,
};
