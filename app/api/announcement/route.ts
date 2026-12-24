import {request as https} from "node:https";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {timingSafeEqual} from "node:crypto";

export const runtime="nodejs";
export const maxDuration=60;
const caption="🎟 <b>«Yangi yil ekspressi»ga marhamat!</b>\n\nAziz hamkasblar, bu chiptada joy raqami yo‘q. Bayram dasturxonimizda har biringizning o‘z o‘rningiz bor! 💚\n\n🗓 <b>30-dekabr 2026</b> · 10:00–15:00\n📍 <b>Dolce Vita</b> · Mo‘ljal — eski Qamishbar\n\nTaklifnomani ochib, kelishingiz yoki kela olmasligingizni bildiring.\n\n<i>Eco Pharma jamoasi</i>";
const markup={"inline_keyboard":[[{"text":"🎟 Taklifnomani ochish","url":"https://ecopharma-event.vercel.app"}]]};
const token=process.env.TELEGRAM_BOT_TOKEN?.trim();
const target=process.env.TELEGRAM_CHAT_ID?.trim();
type Packet={ok:boolean;error_code?:number;description?:string;result?:{
  id?:number;status?:string;can_post_messages?:boolean;can_edit_messages?:boolean;
  message_id?:number;chat?:{id:number;username?:string};photo?:unknown[];
  reply_markup?:{inline_keyboard?:Array<Array<{url?:string;text?:string}>>};
}};
function auth(req:Request) {
  const key=process.env.RSVP_SYNC_SECRET;
  if(!key||!token||!target)return false;
  const actual=Buffer.from(req.headers.get("authorization")||"");
  const expected=Buffer.from("Bearer "+key);
  return actual.length===expected.length && timingSafeEqual(actual,expected);
}
function reply(data:object,status=200){
  return Response.json(data,{status,headers:{"cache-control":"private,no-store"}});
}
async function api(method:"getMe"|"getChatMember"|"sendPhoto",form:FormData):Promise<Packet>{
 const payload=method==="sendPhoto"?new Response(form):Response.json(Object.fromEntries(form.entries()));
 const data=Buffer.from(await payload.arrayBuffer());
 return new Promise((resolve,reject)=>{
   const req=https({hostname:"api.telegram.org",family:4,path:"/bot"+token+"/"+method,method:"POST",headers:{"Content-Type":payload.headers.get("content-type")!,"Content-Length":data.byteLength},signal:AbortSignal.timeout(30000)},res=>{
    let result="";res.setEncoding("utf8");
    res.on("data",part=>result+=part);
    res.on("end",()=>{try{resolve(JSON.parse(result))}catch{reject(Error("HTTP-"+res.statusCode))}});
    res.on("error",()=>reject(Error("Bad response")));
   });
   req.on("error",(e:NodeJS.ErrnoException)=>reject(Error(e.code||"NO_RESPONSE")));
   req.end(data);
 });
}
export async function GET(req:Request){
 if(!auth(req))return reply({},403);
 try{
  if(!/^\d+:[0-9a-z_-]+$/i.test(token!))return reply({connected:false,status:"TOKEN_FORMAT"});
  const me=await api("getMe",new FormData());
  if(!me.ok||!me.result?.id)return reply({connected:false,status:me.error_code});
  const form=new FormData();form.append("chat_id",target!);form.append("user_id",String(me.result.id));
  const membership=await api("getChatMember",form);
  return reply({connected:true,channel:target,member:membership.ok,status:membership.result?.status,
    post:membership.result?.can_post_messages===true,edit:membership.result?.can_edit_messages===true,
    error:membership.error_code});
 }catch(err){const e=err as NodeJS.ErrnoException;const status=e.code||e.message;return reply({connected:false,status:/^[A-Z0-9_-]{2,45}$/.test(status)?status:"REMOTE_ERROR"},502)}
}
export async function POST(req:Request){
 if(!auth(req)||req.headers.get("x-confirm-post")!=="express-2027:"+target)return reply({},403);
 const image=await readFile(join(process.cwd(),"public","yangi-yil-ekspressi.png"));
 const form=new FormData();
 form.append("chat_id",target!);
 form.append("photo",new Blob([new Uint8Array(image)],{type:"image/png"}),"Eco-Pharma.png");
 form.append("caption",caption);
 form.append("parse_mode","HTML");
 form.append("reply_markup",JSON.stringify(markup));
 try{
  const result=await api("sendPhoto",form);
  if(!result.ok)return reply({sent:false,code:result.error_code,description:result.description},422);
  const sent=result.result!;
  return reply({sent:true,id:sent.message_id,channel:sent.chat?.id,username:sent.chat?.username,
   photo:!!sent.photo?.length,button:sent.reply_markup?.inline_keyboard?.[0]?.[0]});
 }catch{return reply({unknown:true},502)}
}
