const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
export const authRedirectUrl = import.meta.env.VITE_AUTH_REDIRECT_URL?.trim() || window.location.origin
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('YOUR_PROJECT'))

export type Session = { access_token: string; refresh_token?: string; expires_at?: number; user: { id?: string; email?: string } }
type Result<T=unknown> = { data: T; error: { message:string }|null }
type AuthEvent = 'SIGNED_IN'|'SIGNED_OUT'|'TOKEN_REFRESHED'|'SESSION_EXPIRED'
type RefreshResponse = { access_token?:string;refresh_token?:string;expires_at?:number;expires_in?:number;user?:Session['user'];message?:string;error_description?:string }
const SESSION_KEY='g27-supabase-session'
const EXPIRY_BUFFER_SECONDS=60
const SESSION_ERROR='Your session has expired. Please sign in again.'

function isSession(value:unknown):value is Session{
 if(!value||typeof value!=='object')return false
 const candidate=value as Partial<Session>
 return typeof candidate.access_token==='string'&&candidate.access_token.length>0&&Boolean(candidate.user)&&typeof candidate.user==='object'
}
function storedSession():Session|null{try{const value:unknown=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');return isSession(value)?value:null}catch{return null}}
function saveSession(session:Session|null){if(session)localStorage.setItem(SESSION_KEY,JSON.stringify(session));else localStorage.removeItem(SESSION_KEY)}
function headers(session?:Session|null){return {'apikey':anonKey||'','Authorization':`Bearer ${session?.access_token||anonKey||''}`,'Content-Type':'application/json','Prefer':'return=representation'}}
function sessionExpiring(session:Session){return Boolean(session.expires_at&&session.expires_at<=Math.floor(Date.now()/1000)+EXPIRY_BUFFER_SECONDS)}
function errorMessage(data:unknown,status:number){const body=data as {message?:string;error_description?:string;hint?:string}|null;return body?.message||body?.error_description||body?.hint||`Request failed (${status})`}
function isAuthFailure(status:number,message:string){return status===401||/jwt|token.+expir|auth.+fail|not authenticated/i.test(message)}

const listeners=new Set<(event:AuthEvent,session:Session|null)=>void>()
function emit(event:AuthEvent,session:Session|null){listeners.forEach(fn=>fn(event,session))}
function expireSession(){saveSession(null);emit('SESSION_EXPIRED',null)}

let refreshPromise:Promise<Session|null>|null=null
async function refreshSession(session=storedSession()):Promise<Session|null>{
 if(!session?.refresh_token){expireSession();return null}
 if(refreshPromise)return refreshPromise
 refreshPromise=(async()=>{
  try{
   const res=await fetch(`${url}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{'apikey':anonKey||'','Authorization':`Bearer ${anonKey||''}`,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:session.refresh_token})})
   const raw=await res.text();let data:RefreshResponse={};try{data=raw?JSON.parse(raw):{}}catch{data={}}
   if(!res.ok||!data.access_token)throw new Error(data.error_description||data.message||'Refresh failed')
   const refreshed:Session={access_token:data.access_token,refresh_token:data.refresh_token||session.refresh_token,expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600),user:data.user||session.user}
   saveSession(refreshed);emit('TOKEN_REFRESHED',refreshed);return refreshed
  }catch{expireSession();return null}finally{refreshPromise=null}
 })()
 return refreshPromise
}

async function jsonRequest<T>(path:string,init:RequestInit={},retried=false):Promise<Result<T>>{
 try{
  const protectedRest=path.startsWith('/rest/v1/')
  let session=storedSession()
  if(protectedRest&&session&&sessionExpiring(session)){session=await refreshSession(session);if(!session)return{data:null as T,error:{message:SESSION_ERROR}}}
  const res=await fetch(`${url}${path}`,{...init,headers:{...headers(session),...(init.headers||{})}})
  const raw=await res.text();let data:unknown=null;try{data=raw?JSON.parse(raw):null}catch{data=raw}
  if(!res.ok){
   const message=errorMessage(data,res.status)
   if(protectedRest&&!retried&&isAuthFailure(res.status,message)){
    const refreshed=await refreshSession(storedSession())
    if(refreshed)return jsonRequest<T>(path,init,true)
    return{data:null as T,error:{message:SESSION_ERROR}}
   }
   return{data:null as T,error:{message:isAuthFailure(res.status,message)?SESSION_ERROR:message}}
  }
  return{data:data as T,error:null}
 }catch(e){return{data:null as T,error:{message:e instanceof Error?e.message:'Network request failed'}}}
}

function readHashSession():Session|null{
 const params=new URLSearchParams(location.hash.slice(1));const access_token=params.get('access_token');if(!access_token)return null
 const session:Session={access_token,refresh_token:params.get('refresh_token')||undefined,expires_at:Math.floor(Date.now()/1000)+Number(params.get('expires_in')||3600),user:{}}
 history.replaceState({},'',location.pathname+location.search);return session
}

const callbackSession=readHashSession();if(callbackSession){jsonRequest<{id:string;email:string}>('/auth/v1/user',{headers:headers(callbackSession)}).then(({data})=>{callbackSession.user=data||{};saveSession(callbackSession);emit('SIGNED_IN',callbackSession)})}

class Query<T=unknown>{
 private action:'select'|'insert'|'update'|'delete'='select';private body:unknown;private filters:string[]=[];private ordering=''
 constructor(private table:string){}
 select(columns='*'){void columns;this.action='select';return this}
 insert(body:unknown){this.action='insert';this.body=body;return this}
 update(body:unknown){this.action='update';this.body=body;return this}
 delete(){this.action='delete';return this}
 eq(column:string,value:string){this.filters.push(`${encodeURIComponent(column)}=eq.${encodeURIComponent(value)}`);return this.run()}
 order(column:string,{ascending=true}:{ascending?:boolean}={}){this.ordering=`order=${encodeURIComponent(column)}.${ascending?'asc':'desc'}`;return this.run()}
 private run():Promise<Result<T>>{const query=[...this.filters,this.ordering].filter(Boolean).join('&');const method=this.action==='select'?'GET':this.action==='insert'?'POST':this.action==='update'?'PATCH':'DELETE';return jsonRequest<T>(`/rest/v1/${this.table}?${query}`,{method,body:this.action==='insert'||this.action==='update'?JSON.stringify(this.body):undefined})}
 then<TResult1 = Result<T>, TResult2 = never>(resolve?:((value:Result<T>)=>TResult1|PromiseLike<TResult1>)|null,reject?:((reason:unknown)=>TResult2|PromiseLike<TResult2>)|null){return this.run().then(resolve,reject)}
}

let refreshTimer:ReturnType<typeof setInterval>|null=null
export const supabase = isSupabaseConfigured ? {
 auth:{
  async getSession():Promise<{data:{session:Session|null}}>{let session=storedSession();if(session&&sessionExpiring(session))session=await refreshSession(session);return{data:{session}}},
  onAuthStateChange(fn:(event:AuthEvent,session:Session|null)=>void){listeners.add(fn);return{data:{subscription:{unsubscribe:()=>{listeners.delete(fn)}}}}},
  startAutoRefresh(){if(!refreshTimer)refreshTimer=setInterval(()=>{void this.getSession()},30000)},
  stopAutoRefresh(){if(refreshTimer){clearInterval(refreshTimer);refreshTimer=null}},
  async signInWithOtp({email,options}:{email:string;options:{emailRedirectTo:string}}):Promise<Result<null>>{return jsonRequest('/auth/v1/otp',{method:'POST',body:JSON.stringify({email,create_user:true,email_redirect_to:options.emailRedirectTo})})},
  async signInWithOAuth({provider,options}:{provider:string;options:{redirectTo:string}}):Promise<Result<null>>{location.href=`${url}/auth/v1/authorize?provider=${encodeURIComponent(provider)}&redirect_to=${encodeURIComponent(options.redirectTo)}`;return{data:null,error:null}},
  async signOut(){const session=storedSession();if(session)await fetch(`${url}/auth/v1/logout`,{method:'POST',headers:headers(session)}).catch(()=>undefined);saveSession(null);emit('SIGNED_OUT',null);return{error:null}}
 },
 from<T=unknown>(table:string){return new Query<T>(table)}
}:null
