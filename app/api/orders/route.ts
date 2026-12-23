import {getChatGPTUser} from '../../chatgpt-auth'
import {getDb} from '../../../db'
import {leads} from '../../../db/schema'
import {eq,and} from 'drizzle-orm'
export async function GET(){
 const u=await getChatGPTUser();if(!u)return new Response(null,{status:401})
 const rows=await getDb().select().from(leads).where(eq(leads.owner,u.userId))
 return Response.json(rows.map(r=>({...JSON.parse(r.data),id:r.id})),{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(req:Request){
 const u=await getChatGPTUser();if(!u||req.headers.get('x-pulse')!=='1')return new Response(null,{status:403})
 const {id,remove,...fields}=await req.json()
 const data=JSON.stringify(fields)
 if(data.length>950000||fields.photo&&!/^data:image\/jpeg;base64,/.test(fields.photo)||!remove&&!fields.phone)return new Response(null,{status:400})
 const db=getDb()
 if(id){
 const match=and(eq(leads.owner,u.userId),eq(leads.id,id))
 if(remove)await db.delete(leads).where(match)
 else await db.update(leads).set({data}).where(match)
 }else await db.insert(leads).values({id:crypto.randomUUID(),owner:u.userId,data})
 return Response.json({ok:true})
}
