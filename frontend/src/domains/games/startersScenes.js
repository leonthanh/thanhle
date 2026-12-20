// Tranh hoạt hình (tạo bằng AI trong Canva) cho Starters; Movers dùng chung các từ trùng.
// Khóa là từ, hoặc câu mô tả của describePicture cho cảnh vị trí/đồ cầm tay.
import birdImg from "./assets/starters-exam/scenes/bird.webp";
import catImg from "./assets/starters-exam/scenes/cat.webp";
import duckImg from "./assets/starters-exam/scenes/duck.webp";
import elephantImg from "./assets/starters-exam/scenes/elephant.webp";
import fishImg from "./assets/starters-exam/scenes/fish.webp";
import frogImg from "./assets/starters-exam/scenes/frog.webp";
import giraffeImg from "./assets/starters-exam/scenes/giraffe.webp";
import horseImg from "./assets/starters-exam/scenes/horse.webp";
import monkeyImg from "./assets/starters-exam/scenes/monkey.webp";
import spiderImg from "./assets/starters-exam/scenes/spider.webp";
import tigerImg from "./assets/starters-exam/scenes/tiger.webp";
import zebraImg from "./assets/starters-exam/scenes/zebra.webp";
import sheepImg from "./assets/starters-exam/scenes/sheep.webp";
import cowImg from "./assets/starters-exam/scenes/cow.webp";
import catUnderTheChairImg from "./assets/starters-exam/scenes/cat-under-the-chair.webp";
import catOnTheChairImg from "./assets/starters-exam/scenes/cat-on-the-chair.webp";
import catNextToTheChairImg from "./assets/starters-exam/scenes/cat-next-to-the-chair.webp";
import frogOnTheChairImg from "./assets/starters-exam/scenes/frog-on-the-chair.webp";
import monkeyNextToTheChairImg from "./assets/starters-exam/scenes/monkey-next-to-the-chair.webp";
import sisterWithACatImg from "./assets/starters-exam/scenes/sister-with-a-cat.webp";
import ballUnderTheChairImg from "./assets/starters-exam/scenes/ball-under-the-chair.webp";
import ballOnTheChairImg from "./assets/starters-exam/scenes/ball-on-the-chair.webp";
import ballNextToTheChairImg from "./assets/starters-exam/scenes/ball-next-to-the-chair.webp";
import dogNextToTheChairImg from "./assets/starters-exam/scenes/dog-next-to-the-chair.webp";
import ballImg from "./assets/starters-exam/scenes/ball.webp";
import carImg from "./assets/starters-exam/scenes/car.webp";
import chairImg from "./assets/starters-exam/scenes/chair.webp";
import bookImg from "./assets/starters-exam/scenes/book.webp";
import dogImg from "./assets/starters-exam/scenes/dog.webp";
import teddyBearImg from "./assets/starters-exam/scenes/teddy-bear.webp";
import bikeImg from "./assets/starters-exam/scenes/bike.webp";
import babyImg from "./assets/starters-exam/scenes/baby.webp";
import dadImg from "./assets/starters-exam/scenes/dad.webp";
import momImg from "./assets/starters-exam/scenes/mom.webp";
import brotherImg from "./assets/starters-exam/scenes/brother.webp";
import sisterImg from "./assets/starters-exam/scenes/sister.webp";
import truckImg from "./assets/starters-exam/scenes/truck.webp";
import pencilImg from "./assets/starters-exam/scenes/pencil.webp";
import heartImg from "./assets/starters-exam/scenes/heart.webp";
import circleImg from "./assets/starters-exam/scenes/circle.webp";
import rectangleImg from "./assets/starters-exam/scenes/rectangle.webp";
import squareImg from "./assets/starters-exam/scenes/square.webp";
import triangleImg from "./assets/starters-exam/scenes/triangle.webp";
import bookOnTheChairImg from "./assets/starters-exam/scenes/book-on-the-chair.webp";
import brotherWithABallImg from "./assets/starters-exam/scenes/brother-with-a-ball.webp";
import brotherWithABookImg from "./assets/starters-exam/scenes/brother-with-a-book.webp";
import brotherWithACarImg from "./assets/starters-exam/scenes/brother-with-a-car.webp";
import brotherWithADogImg from "./assets/starters-exam/scenes/brother-with-a-dog.webp";
import teddyBearOnTheChairImg from "./assets/starters-exam/scenes/teddy-bear-on-the-chair.webp";
import carUnderTheChairImg from "./assets/starters-exam/scenes/car-under-the-chair.webp";
import dogOnTheChairImg from "./assets/starters-exam/scenes/dog-on-the-chair.webp";
import dogUnderTheChairImg from "./assets/starters-exam/scenes/dog-under-the-chair.webp";
import shoeOnTheChairImg from "./assets/starters-exam/scenes/shoe-on-the-chair.webp";
import shoeNextToTheChairImg from "./assets/starters-exam/scenes/shoe-next-to-the-chair.webp";
import shoeUnderTheChairImg from "./assets/starters-exam/scenes/shoe-under-the-chair.webp";
import sisterWithABookImg from "./assets/starters-exam/scenes/sister-with-a-book.webp";
import brotherWithAHatImg from "./assets/starters-exam/scenes/brother-with-a-hat.webp";
import monkeyWithABananaImg from "./assets/starters-exam/scenes/monkey-with-a-banana.webp";
import sisterWithAIceCreamImg from "./assets/starters-exam/scenes/sister-with-a-ice-cream.webp";
import brotherWithAWatermelonImg from "./assets/starters-exam/scenes/brother-with-a-watermelon.webp";
import appleImg from "./assets/starters-exam/scenes/apple.webp";
import bananaImg from "./assets/starters-exam/scenes/banana.webp";
import breadImg from "./assets/starters-exam/scenes/bread.webp";
import cakeImg from "./assets/starters-exam/scenes/cake.webp";
import eggImg from "./assets/starters-exam/scenes/egg.webp";
import riceImg from "./assets/starters-exam/scenes/rice.webp";
import milkImg from "./assets/starters-exam/scenes/milk.webp";
import watermelonImg from "./assets/starters-exam/scenes/watermelon.webp";
import dressImg from "./assets/starters-exam/scenes/dress.webp";
import shirtImg from "./assets/starters-exam/scenes/shirt.webp";
import shoeImg from "./assets/starters-exam/scenes/shoe.webp";
import socksImg from "./assets/starters-exam/scenes/socks.webp";
import dolphinImg from "./assets/starters-exam/scenes/dolphin.webp";
import whaleImg from "./assets/starters-exam/scenes/whale.webp";
import sharkImg from "./assets/starters-exam/scenes/shark.webp";
import parrotImg from "./assets/starters-exam/scenes/parrot.webp";
import pandaImg from "./assets/starters-exam/scenes/panda.webp";
import kangarooImg from "./assets/starters-exam/scenes/kangaroo.webp";
import rabbitImg from "./assets/starters-exam/scenes/rabbit.webp";
import lionImg from "./assets/starters-exam/scenes/lion.webp";
import bearImg from "./assets/starters-exam/scenes/bear.webp";
import jeansImg from "./assets/starters-exam/scenes/jeans.webp";
import coatImg from "./assets/starters-exam/scenes/coat.webp";
import grapesImg from "./assets/starters-exam/scenes/grapes.webp";
import rabbitNextToTheChairImg from "./assets/starters-exam/scenes/rabbit-next-to-the-chair.webp";
import rabbitUnderTheChairImg from "./assets/starters-exam/scenes/rabbit-under-the-chair.webp";
import rabbitOnTheChairImg from "./assets/starters-exam/scenes/rabbit-on-the-chair.webp";
import aBigWhaleAndASmallFrogImg from "./assets/starters-exam/scenes/a-big-whale-and-a-small-frog.webp";
import aBigElephantAndASmallRabbitImg from "./assets/starters-exam/scenes/a-big-elephant-and-a-small-rabbit.webp";
import aBigBearAndASmallRabbitImg from "./assets/starters-exam/scenes/a-big-bear-and-a-small-rabbit.webp";
import mapOnTheChairImg from "./assets/starters-exam/scenes/map-on-the-chair.webp";
import mapUnderTheChairImg from "./assets/starters-exam/scenes/map-under-the-chair.webp";
import mapNextToTheChairImg from "./assets/starters-exam/scenes/map-next-to-the-chair.webp";
import aBigMountainAndASmallRockImg from "./assets/starters-exam/scenes/a-big-mountain-and-a-small-rock.webp";
import sisterWithAKiteImg from "./assets/starters-exam/scenes/sister-with-a-kite.webp";
import ticketImg from "./assets/starters-exam/scenes/ticket.webp";
import bankImg from "./assets/starters-exam/scenes/bank.webp";
import hospitalImg from "./assets/starters-exam/scenes/hospital.webp";
import schoolImg from "./assets/starters-exam/scenes/school.webp";
import stationImg from "./assets/starters-exam/scenes/station.webp";
import supermarketImg from "./assets/starters-exam/scenes/supermarket.webp";
import rainbowImg from "./assets/starters-exam/scenes/rainbow.webp";
import mountainImg from "./assets/starters-exam/scenes/mountain.webp";
import islandImg from "./assets/starters-exam/scenes/island.webp";
import rockImg from "./assets/starters-exam/scenes/rock.webp";
import leafImg from "./assets/starters-exam/scenes/leaf.webp";
import mapImg from "./assets/starters-exam/scenes/map.webp";
import kiteImg from "./assets/starters-exam/scenes/kite.webp";
import soupImg from "./assets/starters-exam/scenes/soup.webp";
import pastaImg from "./assets/starters-exam/scenes/pasta.webp";
import saladImg from "./assets/starters-exam/scenes/salad.webp";
import sandwichImg from "./assets/starters-exam/scenes/sandwich.webp";
import cheeseImg from "./assets/starters-exam/scenes/cheese.webp";
import coffeeImg from "./assets/starters-exam/scenes/coffee.webp";
import bowlImg from "./assets/starters-exam/scenes/bowl.webp";
import tomatoImg from "./assets/starters-exam/scenes/tomato.webp";
import aBigWatermelonAndASmallEggImg from "./assets/starters-exam/scenes/a-big-watermelon-and-a-small-egg.webp";
import brotherWithABowlImg from "./assets/starters-exam/scenes/brother-with-a-bowl.webp";
import balloonImg from "./assets/starters-exam/scenes/balloon.webp";
import headacheImg from "./assets/starters-exam/scenes/headache.webp";
import temperatureImg from "./assets/starters-exam/scenes/temperature.webp";
import coughImg from "./assets/starters-exam/scenes/cough.webp";
import toothImg from "./assets/starters-exam/scenes/tooth.webp";
import presentImg from "./assets/starters-exam/scenes/present.webp";
import scarfImg from "./assets/starters-exam/scenes/scarf.webp";
import treasureImg from "./assets/starters-exam/scenes/treasure.webp";
import hatImg from "./assets/starters-exam/scenes/hat.webp";
import sisterWithAPresentImg from "./assets/starters-exam/scenes/sister-with-a-present.webp";
import kiteNextToTheChairImg from "./assets/starters-exam/scenes/kite-next-to-the-chair.webp";
import sandwichUnderTheChairImg from "./assets/starters-exam/scenes/sandwich-under-the-chair.webp";
import armImg from "./assets/starters-exam/scenes/arm.webp";
import earImg from "./assets/starters-exam/scenes/ear.webp";
import eyeImg from "./assets/starters-exam/scenes/eye.webp";
import faceImg from "./assets/starters-exam/scenes/face.webp";
import footImg from "./assets/starters-exam/scenes/foot.webp";
import hairImg from "./assets/starters-exam/scenes/hair.webp";
import handImg from "./assets/starters-exam/scenes/hand.webp";
import headImg from "./assets/starters-exam/scenes/head.webp";
import kneeImg from "./assets/starters-exam/scenes/knee.webp";
import legImg from "./assets/starters-exam/scenes/leg.webp";
import mouthImg from "./assets/starters-exam/scenes/mouth.webp";
import noseImg from "./assets/starters-exam/scenes/nose.webp";
import boyImg from "./assets/starters-exam/scenes/boy.webp";
import girlImg from "./assets/starters-exam/scenes/girl.webp";
import cousinImg from "./assets/starters-exam/scenes/cousin.webp";
import fatherImg from "./assets/starters-exam/scenes/father.webp";
import motherImg from "./assets/starters-exam/scenes/mother.webp";
import grandfatherImg from "./assets/starters-exam/scenes/grandfather.webp";
import grandmotherImg from "./assets/starters-exam/scenes/grandmother.webp";
import friendImg from "./assets/starters-exam/scenes/friend.webp";
import crocodileImg from "./assets/starters-exam/scenes/crocodile.webp";
import iceCreamImg from "./assets/starters-exam/scenes/ice-cream.webp";
import juiceImg from "./assets/starters-exam/scenes/juice.webp";
import sausageImg from "./assets/starters-exam/scenes/sausage.webp";
import bathroomImg from "./assets/starters-exam/scenes/bathroom.webp";
import bedroomImg from "./assets/starters-exam/scenes/bedroom.webp";
import kitchenImg from "./assets/starters-exam/scenes/kitchen.webp";
import gardenImg from "./assets/starters-exam/scenes/garden.webp";
import bedImg from "./assets/starters-exam/scenes/bed.webp";
import tableImg from "./assets/starters-exam/scenes/table.webp";
import sofaImg from "./assets/starters-exam/scenes/sofa.webp";
import lampImg from "./assets/starters-exam/scenes/lamp.webp";
import doorImg from "./assets/starters-exam/scenes/door.webp";
import windowImg from "./assets/starters-exam/scenes/window.webp";
import wallImg from "./assets/starters-exam/scenes/wall.webp";
import cupboardImg from "./assets/starters-exam/scenes/cupboard.webp";
import teacherImg from "./assets/starters-exam/scenes/teacher.webp";
import deskImg from "./assets/starters-exam/scenes/desk.webp";
import boardImg from "./assets/starters-exam/scenes/board.webp";
import penImg from "./assets/starters-exam/scenes/pen.webp";
import crayonImg from "./assets/starters-exam/scenes/crayon.webp";
import rulerImg from "./assets/starters-exam/scenes/ruler.webp";
import eraserImg from "./assets/starters-exam/scenes/eraser.webp";
import bagImg from "./assets/starters-exam/scenes/bag.webp";
import libraryImg from "./assets/starters-exam/scenes/library.webp";
import homeworkImg from "./assets/starters-exam/scenes/homework.webp";
import jacketImg from "./assets/starters-exam/scenes/jacket.webp";
import skirtImg from "./assets/starters-exam/scenes/skirt.webp";
import sockImg from "./assets/starters-exam/scenes/sock.webp";
import greenImg from "./assets/starters-exam/scenes/green.webp";
import pinkImg from "./assets/starters-exam/scenes/pink.webp";
import purpleImg from "./assets/starters-exam/scenes/purple.webp";
import yellowImg from "./assets/starters-exam/scenes/yellow.webp";
import dollImg from "./assets/starters-exam/scenes/doll.webp";
import robotImg from "./assets/starters-exam/scenes/robot.webp";
import guitarImg from "./assets/starters-exam/scenes/guitar.webp";
import pianoImg from "./assets/starters-exam/scenes/piano.webp";
import parkImg from "./assets/starters-exam/scenes/park.webp";
import zooImg from "./assets/starters-exam/scenes/zoo.webp";
import playgroundImg from "./assets/starters-exam/scenes/playground.webp";
import busStationImg from "./assets/starters-exam/scenes/bus-station.webp";
import cityImg from "./assets/starters-exam/scenes/city.webp";
import cinemaImg from "./assets/starters-exam/scenes/cinema.webp";
import marketImg from "./assets/starters-exam/scenes/market.webp";
import sportsCentreImg from "./assets/starters-exam/scenes/sports-centre.webp";
import villageImg from "./assets/starters-exam/scenes/village.webp";
import shoppingCentreImg from "./assets/starters-exam/scenes/shopping-centre.webp";
import kittenImg from "./assets/starters-exam/scenes/kitten.webp";
import puppyImg from "./assets/starters-exam/scenes/puppy.webp";
import cageImg from "./assets/starters-exam/scenes/cage.webp";
import lakeImg from "./assets/starters-exam/scenes/lake.webp";
import riverImg from "./assets/starters-exam/scenes/river.webp";
import stomachAcheImg from "./assets/starters-exam/scenes/stomach-ache.webp";
import toothacheImg from "./assets/starters-exam/scenes/toothache.webp";
import earacheImg from "./assets/starters-exam/scenes/earache.webp";
import neckImg from "./assets/starters-exam/scenes/neck.webp";
import shoulderImg from "./assets/starters-exam/scenes/shoulder.webp";
import nurseImg from "./assets/starters-exam/scenes/nurse.webp";
import doctorImg from "./assets/starters-exam/scenes/doctor.webp";
import hurtImg from "./assets/starters-exam/scenes/hurt.webp";
import forestImg from "./assets/starters-exam/scenes/forest.webp";
import waterfallImg from "./assets/starters-exam/scenes/waterfall.webp";
import jungleImg from "./assets/starters-exam/scenes/jungle.webp";
import snowImg from "./assets/starters-exam/scenes/snow.webp";
import vegetableImg from "./assets/starters-exam/scenes/vegetable.webp";
import bottleImg from "./assets/starters-exam/scenes/bottle.webp";
import plateImg from "./assets/starters-exam/scenes/plate.webp";
import cupImg from "./assets/starters-exam/scenes/cup.webp";
import cookImg from "./assets/starters-exam/scenes/cook.webp";
import windyImg from "./assets/starters-exam/scenes/windy.webp";
import cleverImg from "./assets/starters-exam/scenes/clever.webp";
import naughtyImg from "./assets/starters-exam/scenes/naughty.webp";
import famousImg from "./assets/starters-exam/scenes/famous.webp";
import terribleImg from "./assets/starters-exam/scenes/terrible.webp";
import quietImg from "./assets/starters-exam/scenes/quiet.webp";
import strongImg from "./assets/starters-exam/scenes/strong.webp";
import weakImg from "./assets/starters-exam/scenes/weak.webp";
import thinImg from "./assets/starters-exam/scenes/thin.webp";
import prettyImg from "./assets/starters-exam/scenes/pretty.webp";
import safeImg from "./assets/starters-exam/scenes/safe.webp";
import wetImg from "./assets/starters-exam/scenes/wet.webp";
import tiredImg from "./assets/starters-exam/scenes/tired.webp";
import climbImg from "./assets/starters-exam/scenes/climb.webp";
import carryImg from "./assets/starters-exam/scenes/carry.webp";
import catchImg from "./assets/starters-exam/scenes/catch.webp";
import shoutImg from "./assets/starters-exam/scenes/shout.webp";
import skipImg from "./assets/starters-exam/scenes/skip.webp";
import hideImg from "./assets/starters-exam/scenes/hide.webp";
import waitImg from "./assets/starters-exam/scenes/wait.webp";
import inviteImg from "./assets/starters-exam/scenes/invite.webp";
import loseImg from "./assets/starters-exam/scenes/lose.webp";
import dropImg from "./assets/starters-exam/scenes/drop.webp";
import bringImg from "./assets/starters-exam/scenes/bring.webp";
import travelImg from "./assets/starters-exam/scenes/travel.webp";
import partyImg from "./assets/starters-exam/scenes/party.webp";
import picnicImg from "./assets/starters-exam/scenes/picnic.webp";
import holidayImg from "./assets/starters-exam/scenes/holiday.webp";
import weekendImg from "./assets/starters-exam/scenes/weekend.webp";
import messageImg from "./assets/starters-exam/scenes/message.webp";
import sweaterImg from "./assets/starters-exam/scenes/sweater.webp";
import towelImg from "./assets/starters-exam/scenes/towel.webp";
import tripImg from "./assets/starters-exam/scenes/trip.webp";

export const STARTERS_ART = {
  cat: catImg,
  monkey: monkeyImg,
  elephant: elephantImg,
  giraffe: giraffeImg,
  tiger: tigerImg,
  zebra: zebraImg,
  frog: frogImg,
  duck: duckImg,
  horse: horseImg,
  spider: spiderImg,
  fish: fishImg,
  bird: birdImg,
  sheep: sheepImg,
  cow: cowImg,
  "cat under the chair": catUnderTheChairImg,
  "cat on the chair": catOnTheChairImg,
  "cat next to the chair": catNextToTheChairImg,
  "frog on the chair": frogOnTheChairImg,
  "monkey next to the chair": monkeyNextToTheChairImg,
  "sister with a cat": sisterWithACatImg,
  "ball under the chair": ballUnderTheChairImg,
  "ball on the chair": ballOnTheChairImg,
  "ball next to the chair": ballNextToTheChairImg,
  "dog next to the chair": dogNextToTheChairImg,
  ball: ballImg,
  car: carImg,
  chair: chairImg,
  book: bookImg,
  dog: dogImg,
  "teddy bear": teddyBearImg,
  bike: bikeImg,
  baby: babyImg,
  dad: dadImg,
  mom: momImg,
  brother: brotherImg,
  sister: sisterImg,
  truck: truckImg,
  pencil: pencilImg,
  heart: heartImg,
  circle: circleImg,
  rectangle: rectangleImg,
  square: squareImg,
  triangle: triangleImg,
  "book on the chair": bookOnTheChairImg,
  "brother with a ball": brotherWithABallImg,
  "brother with a book": brotherWithABookImg,
  "brother with a car": brotherWithACarImg,
  "brother with a dog": brotherWithADogImg,
  "teddy bear on the chair": teddyBearOnTheChairImg,
  "car under the chair": carUnderTheChairImg,
  "dog on the chair": dogOnTheChairImg,
  "dog under the chair": dogUnderTheChairImg,
  "shoe on the chair": shoeOnTheChairImg,
  "shoe next to the chair": shoeNextToTheChairImg,
  "shoe under the chair": shoeUnderTheChairImg,
  "sister with a book": sisterWithABookImg,
  "brother with a hat": brotherWithAHatImg,
  "monkey with a banana": monkeyWithABananaImg,
  "sister with a ice cream": sisterWithAIceCreamImg,
  "brother with a watermelon": brotherWithAWatermelonImg,
  apple: appleImg,
  banana: bananaImg,
  bread: breadImg,
  cake: cakeImg,
  egg: eggImg,
  rice: riceImg,
  milk: milkImg,
  watermelon: watermelonImg,
  dress: dressImg,
  shirt: shirtImg,
  shoe: shoeImg,
  socks: socksImg,
  dolphin: dolphinImg,
  whale: whaleImg,
  shark: sharkImg,
  parrot: parrotImg,
  panda: pandaImg,
  kangaroo: kangarooImg,
  rabbit: rabbitImg,
  lion: lionImg,
  bear: bearImg,
  jeans: jeansImg,
  coat: coatImg,
  grapes: grapesImg,
  "rabbit next to the chair": rabbitNextToTheChairImg,
  "rabbit under the chair": rabbitUnderTheChairImg,
  "rabbit on the chair": rabbitOnTheChairImg,
  "a big whale and a small frog": aBigWhaleAndASmallFrogImg,
  "a big elephant and a small rabbit": aBigElephantAndASmallRabbitImg,
  "a big bear and a small rabbit": aBigBearAndASmallRabbitImg,
  "map on the chair": mapOnTheChairImg,
  "map under the chair": mapUnderTheChairImg,
  "map next to the chair": mapNextToTheChairImg,
  "a big mountain and a small rock": aBigMountainAndASmallRockImg,
  "sister with a kite": sisterWithAKiteImg,
  ticket: ticketImg,
  bank: bankImg,
  hospital: hospitalImg,
  school: schoolImg,
  station: stationImg,
  supermarket: supermarketImg,
  rainbow: rainbowImg,
  mountain: mountainImg,
  island: islandImg,
  rock: rockImg,
  leaf: leafImg,
  map: mapImg,
  kite: kiteImg,
  soup: soupImg,
  pasta: pastaImg,
  salad: saladImg,
  sandwich: sandwichImg,
  cheese: cheeseImg,
  coffee: coffeeImg,
  bowl: bowlImg,
  tomato: tomatoImg,
  "a big watermelon and a small egg": aBigWatermelonAndASmallEggImg,
  "brother with a bowl": brotherWithABowlImg,
  balloon: balloonImg,
  headache: headacheImg,
  temperature: temperatureImg,
  cough: coughImg,
  tooth: toothImg,
  present: presentImg,
  scarf: scarfImg,
  treasure: treasureImg,
  hat: hatImg,
  "sister with a present": sisterWithAPresentImg,
  "kite next to the chair": kiteNextToTheChairImg,
  "sandwich under the chair": sandwichUnderTheChairImg,
  arm: armImg,
  ear: earImg,
  eye: eyeImg,
  face: faceImg,
  foot: footImg,
  hair: hairImg,
  hand: handImg,
  head: headImg,
  knee: kneeImg,
  leg: legImg,
  mouth: mouthImg,
  nose: noseImg,
  boy: boyImg,
  girl: girlImg,
  cousin: cousinImg,
  father: fatherImg,
  mother: motherImg,
  grandfather: grandfatherImg,
  grandmother: grandmotherImg,
  friend: friendImg,
  crocodile: crocodileImg,
  "ice cream": iceCreamImg,
  juice: juiceImg,
  sausage: sausageImg,
  bathroom: bathroomImg,
  bedroom: bedroomImg,
  kitchen: kitchenImg,
  garden: gardenImg,
  bed: bedImg,
  table: tableImg,
  sofa: sofaImg,
  lamp: lampImg,
  door: doorImg,
  window: windowImg,
  wall: wallImg,
  cupboard: cupboardImg,
  teacher: teacherImg,
  desk: deskImg,
  board: boardImg,
  pen: penImg,
  crayon: crayonImg,
  ruler: rulerImg,
  eraser: eraserImg,
  bag: bagImg,
  library: libraryImg,
  homework: homeworkImg,
  jacket: jacketImg,
  skirt: skirtImg,
  sock: sockImg,
  green: greenImg,
  pink: pinkImg,
  purple: purpleImg,
  yellow: yellowImg,
  doll: dollImg,
  robot: robotImg,
  guitar: guitarImg,
  piano: pianoImg,
  park: parkImg,
  zoo: zooImg,
  playground: playgroundImg,
  "bus station": busStationImg,
  city: cityImg,
  cinema: cinemaImg,
  market: marketImg,
  "sports centre": sportsCentreImg,
  village: villageImg,
  "shopping centre": shoppingCentreImg,
  kitten: kittenImg,
  puppy: puppyImg,
  cage: cageImg,
  lake: lakeImg,
  river: riverImg,
  "stomach-ache": stomachAcheImg,
  toothache: toothacheImg,
  earache: earacheImg,
  neck: neckImg,
  shoulder: shoulderImg,
  nurse: nurseImg,
  doctor: doctorImg,
  hurt: hurtImg,
  forest: forestImg,
  waterfall: waterfallImg,
  jungle: jungleImg,
  snow: snowImg,
  vegetable: vegetableImg,
  bottle: bottleImg,
  plate: plateImg,
  cup: cupImg,
  cook: cookImg,
  windy: windyImg,
  clever: cleverImg,
  naughty: naughtyImg,
  famous: famousImg,
  terrible: terribleImg,
  quiet: quietImg,
  strong: strongImg,
  weak: weakImg,
  thin: thinImg,
  pretty: prettyImg,
  safe: safeImg,
  wet: wetImg,
  tired: tiredImg,
  climb: climbImg,
  carry: carryImg,
  catch: catchImg,
  shout: shoutImg,
  skip: skipImg,
  hide: hideImg,
  wait: waitImg,
  invite: inviteImg,
  lose: loseImg,
  drop: dropImg,
  bring: bringImg,
  travel: travelImg,
  party: partyImg,
  picnic: picnicImg,
  holiday: holidayImg,
  weekend: weekendImg,
  message: messageImg,
  sweater: sweaterImg,
  towel: towelImg,
  trip: tripImg,
};

// Đề nào đủ tranh cho mọi từ cần học thì chuyển sang tranh.
export const withStartersArt = (tests) =>
  tests.map((test) => (test.words.every((word) => STARTERS_ART[word]) ? { ...test, art: STARTERS_ART } : test));
