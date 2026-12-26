import { beijingDate, beijingTime } from '../../utils/chat-time'
import { createExcelBlob } from '../../utils/excel'
import { db, nowStr, permissionCodesOf, readMockMembership } from './db'
import { redact, buildChatAnalysis, buildAskAnalysis } from './extension-data'
import type { Chat } from './extension-data'
import type { Context, Services } from './config-handlers'
import { judgeRound, customerTagsOf } from '../../constants/chat-analysis'
import type { RoundResult, CustomerTag } from '../../constants/chat-analysis'

export function registerOperationsHandlers({route,error:ErrorType,audit}:Services) {
  const perm=(ctx:Context,p:string)=>{if(!permissionCodesOf(ctx.adminId).includes(p)) throw new ErrorType(403,'无权限执行该操作')}
  const chat=(ctx:Context)=>{const c=db.chats.find(c=>c.id===Number(ctx.params.id));if(!c) throw new ErrorType(404,'会话不存在');return c}
  const userOf=(id:number)=>db.users.find(u=>u.id===id)
  // v36 客户分析口径：会话级轮次判定缓存（按 chatId）；客户级标签按用户聚合推导
  const roundOf=(c:Chat):RoundResult=>judgeRound(c.messages)
  const tagsOfUser=(userId:number):CustomerTag[]=>customerTagsOf(db.chats.filter(c=>c.userId===userId).map(c=>({messages:c.messages,createdAt:c.createdAt,beijingDate})))
  // 对齐线上正式版：会话「进行中」= 专家反问后用户未回复（判定口径即推进轮），且会话未删除
  const isRunning=(c:Chat)=>!c.deletedAt&&roundOf(c)==='推进轮'
  // 对齐线上正式版筛选「用户类型」：mock 演示规则——userId 能被 7 整除的为内部人员（员工测试账号，如 #7 木子李Li），其余为有维AI用户
  const isInternalUser=(userId:number)=>userId%7===0
  // v58 使用方向（v56 能力类型更名）：与用户管理同一判定口径——人工指定（userTypeOverride）优先，未指定按消耗明细推导
  const usageDirectionOf=(userId:number)=>{const u=userOf(userId);if(!u)return '';if(u.userTypeOverride!==undefined)return u.userTypeOverride;const records=db.creditRecords.filter(r=>r.userId===userId);const agent=records.some(r=>typeof r.agentId==='number'||(r.breakdown||[]).some(b=>b.type==='SKILL'));const mcp=records.some(r=>(r.breakdown||[]).some(b=>b.type==='MCP_TOOL'));return agent&&mcp?'AGENT_MCP':agent?'AGENT':mcp?'MCP':''}
  const dirMatch=(q:Record<string,unknown>,userId:number)=>{const dir=String(q.usageDirection ?? 'all')||'all';return dir==='all'||usageDirectionOf(userId)===dir}
  const filtered=(ctx:Context)=>db.chats.filter(c=>{
    const q=ctx.query
    // v22：专家多选（expertIds 逗号分隔，命中任一即显示）；兼容旧单值 expertId
    const expertIds=String(q.expertIds ?? '').split(',').map(s=>s.trim()).filter(Boolean).map(Number).filter(n=>Number.isFinite(n)&&n>0)
    const expertMatch=expertIds.length ? expertIds.includes(c.expertId) : (!q.expertId || c.expertId===Number(q.expertId))
    // v23：手机号多值（顿号、逗号、分号、空格分隔，任一片段命中即显示，片段包含匹配）
    const phones=String(q.phone ?? '').split(/[、,，;；\s]+/).map(s=>s.trim()).filter(Boolean)
    const phoneMatch=!phones.length || phones.some(p=>(userOf(c.userId)?.phone || '').includes(p))
    // 会话状态：用户聚合列表（scope=user-aggregate）不传 deleted 时显示全部（含已删除，行内可见删除数）；二级列表显式传 deleted
    const deletedFilter=q.deleted===undefined||q.deleted===null||(String(q.deleted)===''&&q.scope==='user-aggregate') ? true : (q.deleted==='all' || (q.deleted==='true'?!!c.deletedAt:!c.deletedAt))
    // v36 对话结果（会话级）：有效轮/推进轮/失败轮/无效轮；'all'/空 不过滤（clearable 清空瞬间为 ''）
    const roundFilter=String(q.round ?? 'all')||'all'
    const roundMatch=roundFilter==='all' || roundOf(c)===roundFilter
    // 对齐线上正式版：用户类型（all/normal 有维AI用户/internal 内部人员）；'all'/空 不过滤
    const userType=String(q.userType ?? 'all')||'all'
    const userTypeMatch=userType==='all' || (userType==='internal' ? isInternalUser(c.userId) : !isInternalUser(c.userId))
    return (!q.userId || c.userId===Number(q.userId)) && phoneMatch && expertMatch && (!q.keyword || c.messages.some(m=>m.content.includes(String(q.keyword)))) && (!q.start || beijingDate(c.createdAt)>=String(q.start)) && (!q.end || beijingDate(c.createdAt)<=String(q.end)) && deletedFilter && roundMatch && userTypeMatch && dirMatch(q,c.userId)
  }).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
  route('GET','/chats/expert-options',ctx=>{perm(ctx,'chat:view');return db.experts.map(e=>({id:e.id,name:redact(e.name)}))})
  /** v36 客户分析口径：Tab 快捷筛选统计（四类轮次会话数 + 四类客户分类人数），供 Tab 徽标展示 */
  route('GET','/chats/round-stats',ctx=>{perm(ctx,'chat:view');const all=db.chats;const roundOfStat=(c:Chat)=>roundOf(c);const round={有效轮:0,推进轮:0,失败轮:0,无效轮:0} as Record<RoundResult,number>;all.forEach(c=>{round[roundOfStat(c)]++});const byUser=new Map<number,Chat[]>();all.forEach(c=>{const arr=byUser.get(c.userId)||[];arr.push(c);byUser.set(c.userId,arr)});const cust={有效多轮:0,追问未闭环:0,单轮走:0,跨日复访:0} as Record<CustomerTag,number>;[...byUser.values()].forEach(cs=>{tagsOfUser(cs[0].userId).forEach(t=>{cust[t]++})});return {round,cust}})
  /** 对话管理（用户视角）：按用户聚合，一行 = 一个用户 + 其最新一条对话；支持手机号搜索；v36 客户级标签筛选（custTag：有效多轮/追问未闭环/单轮走/跨日复访） */
  route('GET','/chats/users',ctx=>{perm(ctx,'chat:view');const all=filtered(ctx);const custTag=String(ctx.query.custTag ?? 'all')||'all';const byUser=new Map<number,Chat[]>();all.forEach(c=>{const arr=byUser.get(c.userId)||[];arr.push(c);byUser.set(c.userId,arr)});const rows=[...byUser.entries()].map(([userId,cs])=>{const latest=[...cs].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];const u=userOf(userId);const latestFull=db.chats.find(c=>c.id===latest.id);const tags=tagsOfUser(userId);/* 对齐线上正式版：套餐三件套从最新 PAID 订单快照取（无订单时回退用户字段），最新用户问题取最新会话最后一条用户提问（脱敏） */const paidOrder=[...db.orders].filter(o=>o.userId===userId&&o.status==='PAID').sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];const mem=readMockMembership(u);const lastUserAsk=latestFull?[...latestFull.messages].reverse().find(m=>m.role==='user'):undefined;return {userId,wechatNickname:u?.wechatNickname||'',phone:u?.phone||'',region:u?.region||'',userType:isInternalUser(userId)?'internal':'normal',usageDirection:usageDirectionOf(userId),planName:paidOrder?.planName||u?.planName||'—',expiresAt:paidOrder?.expiresAt??mem.expiresAt??null,remainingCredits:paidOrder?.remainingCredits,chatCount:cs.length,activeCount:cs.filter(c=>!c.deletedAt).length,tags,latestRound:latestFull?roundOf(latestFull):undefined,latest:{id:latest.id,expertId:latest.expertId,title:redact(latest.title),expertName:redact(db.experts.find(e=>e.id===latest.expertId)?.name||'')||null,summary:redact(latest.messages[0]?.content || '').slice(0,160),latestQuestion:lastUserAsk?redact(lastUserAsk.content).slice(0,120):'',running:latestFull?isRunning(latestFull):false,messageCount:latest.messages.length,createdAt:latest.createdAt,deletedAt:latest.deletedAt,deleteReason:redact(latest.deleteReason)}}}).filter(r=>custTag==='all'||r.tags.includes(custTag as CustomerTag)).sort((a,b)=>b.latest.createdAt.localeCompare(a.latest.createdAt));const page=Math.max(1,Number(ctx.query.page)||1);const size=Math.min(100,Math.max(1,Number(ctx.query.pageSize)||20));return {total:rows.length,list:rows.slice((page-1)*size,page*size)}})
  route('GET','/chats',ctx=>{perm(ctx,'chat:view');const all=filtered(ctx);const page=Math.max(1,Number(ctx.query.page)||1);const size=Math.min(100,Math.max(1,Number(ctx.query.pageSize)||20));const list=all.slice((page-1)*size,page*size).map(c=>({id:c.id,userId:c.userId,expertId:c.expertId,title:redact(c.title),expertName:redact(db.experts.find(e=>e.id===c.expertId)?.name||'')||null,summary:redact(c.messages[0]?.content || '').slice(0,160),messageCount:c.messages.length,createdAt:c.createdAt,deletedAt:c.deletedAt,deleteReason:redact(c.deleteReason),phone:userOf(c.userId)?.phone||'',wechatNickname:userOf(c.userId)?.wechatNickname||'',round:roundOf(c),running:isRunning(c),tags:tagsOfUser(c.userId)}));return {total:all.length,list}})
  route('GET','/chats/:id/messages',ctx=>{perm(ctx,'chat:view');const c=chat(ctx);audit(ctx.adminId,'chat.messages.view','chat',c.id,null,{messageCount:c.messages.length});return c.messages.map(m=>({...m,content:redact(m.content)}))})
  route('GET','/chats/:id/analysis',ctx=>{perm(ctx,'chat:view');const c=chat(ctx);const expertName=db.experts.find(e=>e.id===c.expertId)?.name;const askRaw=ctx.query.askIdx;if(askRaw!==undefined&&askRaw!==''){const askIdx=Number(askRaw);const askCount=c.messages.filter(m=>m.role==='user').length;if(!Number.isInteger(askIdx)||askIdx<0||askIdx>=askCount) throw new ErrorType(404,'该问话不存在或已删除');audit(ctx.adminId,'chat.analysis.view','chat',c.id,null,{askIdx});return buildAskAnalysis(c,askIdx,expertName)}audit(ctx.adminId,'chat.analysis.view','chat',c.id,null,{steps:4});return buildChatAnalysis(c,expertName)})
  route('DELETE','/chats/:id',ctx=>{perm(ctx,'chat:delete');const c=chat(ctx);const reason=String((ctx.body as Record<string,unknown>)?.reason || '').trim();if(!reason) throw new ErrorType(422,'必须填写软删除理由');if(c.deletedAt) throw new ErrorType(409,'会话已删除');c.deletedAt=nowStr();c.deleteReason=reason;audit(ctx.adminId,'chat.delete','chat',c.id,{deletedAt:null},{deletedAt:c.deletedAt,reason});return null})
  route('POST','/chats/:id/restore',ctx=>{perm(ctx,'chat:restore');const c=chat(ctx);if(!c.deletedAt) throw new ErrorType(409,'会话未删除');const before={deletedAt:c.deletedAt,reason:c.deleteReason};c.deletedAt=null;c.deleteReason='';audit(ctx.adminId,'chat.restore','chat',c.id,before,{deletedAt:null});return null})
  route('GET','/chats/:id/export',async ctx=>{
    perm(ctx,'chat:export')
    const c=chat(ctx)
    const format=String(ctx.query.format || 'json')
    if(!['json','xlsx'].includes(format)) throw new ErrorType(422,'仅支持JSON/XLSX')
    const messages=c.messages.map(m=>({...m,content:redact(m.content),createdAt:beijingTime(m.createdAt)}))
    const result=format==='json'
      ? {filename:`chat-${c.id}.json`,content:JSON.stringify({id:c.id,userId:c.userId,expertId:c.expertId,title:redact(c.title),timeZone:'Asia/Shanghai (UTC+08:00)',createdAt:beijingTime(c.createdAt),messages},null,2)}
      : await createExcelBlob('对话消息',[
        {header:'角色',width:16,kind:'text'},
        {header:'消息内容',width:80,kind:'text'},
        {header:'创建时间（北京时间 UTC+08:00）',width:32,kind:'text'}
      ],messages.map(m=>[m.role,m.content,m.createdAt]))
    audit(ctx.adminId,'chat.export','chat',c.id,null,{format,messageCount:messages.length})
    return result
  })
  route('GET','/dashboard',ctx=>{
    perm(ctx,'dashboard:view')
    const today=beijingDate(new Date().toISOString())
    const activeChats=db.chats.filter(c=>!c.deletedAt)
    const paidOrders=db.orders.filter(o=>o.status==='PAID')
    const trend=Array.from({length:7},(_,i)=>{
      const date=beijingDate(new Date(Date.now()-(6-i)*86400000).toISOString())
      return {date,users:db.users.filter(u=>beijingDate(u.registeredAt)===date).length,orders:db.orders.filter(o=>beijingDate(o.createdAt)===date).length,chats:activeChats.filter(c=>beijingDate(c.createdAt)===date).length}
    })
    /* v50 用户到期状态（封禁功能已下线）：与用户列表/详情同一 readMockMembership 口径 */
    const userExpired=db.users.filter(u=>readMockMembership(u).status==='EXPIRED').length
    const userActive=db.users.filter(u=>['ACTIVE','LIFETIME'].includes(readMockMembership(u).status)).length
    /* 订单四态 */
    const orderPending=db.orders.filter(o=>o.status==='PENDING').length
    const orderPaid=paidOrders.length
    const orderClosed=db.orders.filter(o=>o.status==='CLOSED').length
    const orderWechat=db.orders.filter(o=>o.payChannel==='WECHAT').length
    const orderAlipay=db.orders.filter(o=>o.payChannel==='ALIPAY').length
    /* 今日会话 & 消息总数 */
    const chatToday=activeChats.filter(c=>beijingDate(c.createdAt)===today).length
    const chatMessages=activeChats.reduce((s,c)=>s+c.messages.length,0)
    /* 套餐分布 */
    const planMap=new Map<string,number>()
    db.users.forEach(u=>{const n=u.planName||'无会员';planMap.set(n,(planMap.get(n)||0)+1)})
    const planDist=[...planMap.entries()].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count)
    /* 各专家会话量 */
    const expertMap=new Map<string,number>()
    activeChats.forEach(c=>{const e=db.experts.find(x=>x.id===c.expertId);const n=e?.name||'未知专家';expertMap.set(n,(expertMap.get(n)||0)+1)})
    const chatsByExpert=[...expertMap.entries()].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count)
    /* 最近注册用户 */
    const recentUsers=[...db.users].sort((a,b)=>b.registeredAt.localeCompare(a.registeredAt)).slice(0,5).map(u=>({wechatNickname:u.wechatNickname,planName:u.planName,expiryStatus:readMockMembership(u).status,registeredAt:u.registeredAt}))
    /* 最近订单 */
    const recentOrders=[...db.orders].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,5).map(o=>{const u=db.users.find(x=>x.id===o.userId);return {orderNo:o.orderNo,wechatNickname:u?.wechatNickname||'—',planName:o.planName,amount:o.amount,status:o.status,payChannel:o.payChannel,createdAt:o.createdAt}})
    return {source:'Mock 本地实际记录汇总；非生产数据',userTotal:db.users.length,userToday:db.users.filter(u=>beijingDate(u.registeredAt)===today).length,userActive,userExpired,orderTotal:db.orders.length,orderPending,orderPaid,orderClosed,orderWechat,orderAlipay,revenueTotal:paidOrders.reduce((s,o)=>s+o.amount,0),chatTotal:activeChats.length,chatToday,chatMessages,expertTotal:db.experts.length,skillTotal:db.skills.length,serverTotal:db.servers.length,trend,planDist,chatsByExpert,recentUsers,recentOrders}
  })
}
