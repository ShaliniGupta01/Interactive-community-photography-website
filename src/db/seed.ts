import "dotenv/config";
import { db } from "./index";
import { hashPassword } from "../lib/password";

const image = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=900`;
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function upsertAll(collection: string, rows: Record<string, unknown>[]) {
  const database = await db;
  await Promise.all(rows.map((row) => database.collection(collection).updateOne({ id: row.id }, { $set: row }, { upsert: true })));
}

async function seed() {
  const now = new Date();
  const themes = [
    ["Our Streets", "Neighbourhoods, streets and everyday Bradford.", "#f2a40c"], ["Our People", "Portraits and photographs capturing community life.", "#d6104f"], ["Our Places", "Buildings, landmarks, parks and spaces that hold meaning.", "#0e7c86"], ["Our Culture", "Food, fashion, faith, heritage and cultural expression.", "#6d28d9"], ["Everyday Bradford", "Ordinary moments that reveal something special.", "#0e7aa9"], ["Identity & Belonging", "What Bradford and community mean to us.", "#f2634c"],
  ].map(([name, description, color], index) => ({ id:index+1,name,slug:slug(name),description,color,sortOrder:index+1,createdAt:now }));
  const areas = ["City Centre", "Manningham", "Little Germany", "Girlington", "Bradford Moor", "Great Horton", "Heaton", "Shipley", "Keighley", "Bingley"].map((name,index)=>({id:index+1,name,slug:slug(name),description:`Stories from ${name}.`,sortOrder:index+1,createdAt:now}));
  const people = [
    ["Aisha Khan","Manningham"], ["Mohammed Mo Hussain","Bradford Moor"], ["Grace Whitfield","Shipley"], ["Priya Patel","Girlington"], ["Tomasz Nowak","Keighley"], ["Fatima Begum","City Centre"], ["David Okafor","Little Germany"], ["Elsie Thornton","Bingley"], ["Yusuf Ali","Great Horton"], ["Niamh O'Connor","Heaton"],
  ].map(([name,area],index)=>({id:index+1,name,slug:slug(name),area,bio:`${name} captures the people and places that make Bradford feel like home.`,statement:"Every community has a story worth sharing.",photographyMeaning:"Photography helps me see familiar places with fresh eyes.",featured:[0,2,6].includes(index),portraitUrl:null,sortOrder:index+1,createdAt:now,updatedAt:now}));
  const titles = [
    "The Back Streets of Manningham","Terraces of Girlington","Little Germany Lane","Sunday Morning, City Centre","The Ginnel","Hafsa","The Bus Stop Crowd","Selfie on Shipley High Street","After the Workshop","The Curation Table","Salts Mill Memory","The Old Mill","Alhambra Afternoon","Looking Up in Little Germany","Football Is Religion","The Fabric of Bradford","Granny's Stall","Colour on the Market","A Pinch of Home","Woven Together","Tea and a Natter","Window Seat","Caught in the Act","Rain on the Windows","Reflections","We Belong Here","Hands Across","Together, Always","Carrying the Future","Holding On",
  ];
  const photoIds = [13585649,30683472,26974941,24781896,36126192,33715210,3228712,4881619,36681981,8555016,36670790,32548698,34847729,10035681,24429494,35056248,26088704,19026107,38371302,30236992,31672064,18448639,20310590,30021786,29416342,15689802,20409388,8180734,33769347,24513673];
  const photoPeople = [1,4,7,6,9,1,10,3,6,7,3,8,6,7,2,4,6,1,5,4,3,10,7,8,6,2,9,10,2,8];
  const photoAreas = [2,4,3,1,6,2,7,8,1,3,8,10,1,3,5,4,1,2,9,4,8,7,3,10,1,5,6,7,5,10];
  const photos = titles.map((title,index)=>({id:index+1,title,slug:slug(title),story:`${title} is a community photograph from Bradford, created during the A City in Frames project.`,imageUrl:image(photoIds[index]),imageAlt:`Community photograph: ${title}`,photographerId:photoPeople[index],themeId:Math.floor(index/5)+1,neighbourhoodId:photoAreas[index],workshopLocation:"Bradford community photo walk",year:index%3===0?2024:2025,featured:[0,4,7,10,12,15,16,25,29].includes(index),curated:[0,2,5,8,10,13,15,18,23,25,27].includes(index),sortOrder:index+1,createdAt:now,updatedAt:now}));
  const exhibitions = [{id:1,title:"A City in Frames — The Exhibition",slug:"a-city-in-frames-the-exhibition",venue:"Kala Sangam",address:"1 Forster Square, Bradford",description:"The first major showing of photographs from across the project.",startDate:new Date("2026-03-14"),endDate:new Date("2026-04-26"),openingTimes:"Tue–Sun, 10am–5pm · Free entry",info:"Fully accessible, all welcome.",featuredImageUrl:image(36681981),status:"current",createdAt:now},{id:2,title:"A City in Frames — On Tour",slug:"a-city-in-frames-on-tour",venue:"Shipley Library",address:"2 Well Croft, Shipley",description:"A travelling selection visiting community libraries.",startDate:new Date("2026-06-05"),endDate:new Date("2026-07-12"),openingTimes:"Mon–Sat, 9am–5pm · Free",info:"No booking needed.",featuredImageUrl:image(30683472),status:"upcoming",createdAt:now},{id:3,title:"Bradford Photo-Walk Showcase",slug:"bradford-photo-walk-showcase",venue:"City Park",address:"Centenary Square, Bradford",description:"An outdoor showcase of early work from the guided photo-walks.",startDate:new Date("2025-09-12"),endDate:new Date("2025-10-04"),openingTimes:"Daily · Free",info:"An open-air exhibition in the city centre.",featuredImageUrl:image(24781896),status:"past",createdAt:now}];
  const settings = [["contact_email","nextgennature12@gmail.com"],["campaign_message","Every community has a story. Every resident has a perspective. Bradford deserves to be seen through the eyes of its people."],["documentary_url", ""],["documentary_poster",image(15689802)],["film_runtime","15 minutes"],["film_description","Our community documentary captures the workshops, guided photo-walks and people behind the pictures."],["instagram_url", ""],["facebook_url", ""],["twitter_url", ""]].map(([key,value],index)=>({id:index+1,key,value,updatedAt:now}));
  await Promise.all([upsertAll("themes",themes),upsertAll("neighbourhoods",areas),upsertAll("photographers",people),upsertAll("photos",photos),upsertAll("exhibitions",exhibitions),upsertAll("settings",settings)]);
  await upsertAll("users",[{id:1,username:"admin",passwordHash:hashPassword(process.env.ADMIN_PASSWORD || "bradford2026"),role:"admin",createdAt:now}]);
  console.log(`MongoDB catalogue ready: ${themes.length} themes, ${areas.length} areas, ${people.length} photographers, ${photos.length} photos.`);
}
seed().then(()=>process.exit(0)).catch((error)=>{console.error(error);process.exit(1);});
