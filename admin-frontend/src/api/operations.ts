import { get, post, del, exportFile } from './request'
import type { RoundResult, CustomerTag } from '@/constants/chat-analysis'
export interface ChatItem { id:number;userId:number;expertId:number;title:string;expertName:string|null;summary:string;messageCount:number;createdAt:string;deletedAt:string|null;deleteReason:string;phone?:string;wechatNickname?:string;round?:RoundResult;running?:boolean;tags?:CustomerTag[] }
export interface Message { role:string;content:string;createdAt:string }
/** 对话管理（用户视角）：一行 = 一个用户 + 其最新一条对话；v36 附客户分析标签与会话轮次；对齐线上正式版补用户类型/套餐三件套/最新用户问题/进行中状态 */
export interface UserChatRow { userId:number;wechatNickname:string;phone:string;region:string;userType?:'normal'|'internal';/** v58 使用方向（AGENT/MCP/AGENT_MCP/'' 未设置），与用户管理同一判定口径 */ usageDirection?:'AGENT'|'MCP'|'AGENT_MCP'|'';planName?:string;expiresAt?:string|null;remainingCredits?:number;chatCount:number;activeCount:number;tags?:CustomerTag[];latestRound?:RoundResult;latest:Pick<ChatItem,'id'|'expertId'|'title'|'expertName'|'summary'|'messageCount'|'createdAt'|'deletedAt'|'deleteReason'> & { latestQuestion?:string;running?:boolean } }
/** 会话分析产物：分析过程步骤 + 候选对比表格 + HTML 报告 */
export interface ChatAnalysisStep { title:string;detail:string;tools:string[];durationSec:number;at:string }
export interface ChatAnalysisTable { title:string;columns:string[];rows:string[][] }
export interface ChatAnalysis { steps:ChatAnalysisStep[];table:ChatAnalysisTable;reportHtml:string }
export interface NameCount { name:string;count:number }
export interface Dashboard {
  source:string;userTotal:number;userToday:number;userActive:number;userExpired:number
  orderTotal:number;orderPending:number;orderPaid:number;orderClosed:number;orderWechat:number;orderAlipay:number
  revenueTotal:number;chatTotal:number;chatToday:number;chatMessages:number
  expertTotal:number;skillTotal:number;serverTotal:number
  trend:Array<{date:string;users:number;orders:number;chats:number}>
  planDist:NameCount[];chatsByExpert:NameCount[]
  recentUsers:Array<{wechatNickname:string;planName:string;expiryStatus:string;registeredAt:string}>
  recentOrders:Array<{orderNo:string;wechatNickname:string;planName:string;amount:number;status:string;payChannel:string;createdAt:string}>
}
export const listChats=(query:object)=>get<{total:number;list:ChatItem[]}>('/chats',query)
export const listChatUsers=(query:object)=>get<{total:number;list:UserChatRow[]}>('/chats/users',query)
/** v36 客户分析口径：Tab 快捷筛选统计（四类轮次会话数 + 四类客户分类人数） */
export interface RoundStats { round:Record<RoundResult,number>;cust:Record<CustomerTag,number> }
export const chatRoundStats=()=>get<RoundStats>('/chats/round-stats')
export const chatMessages=(id:number)=>get<Message[]>(`/chats/${id}/messages`)
/** askIdx 传参时返回该问话（第 askIdx 条用户消息）的分析，否则返回整个会话的分析 */
export const chatAnalysis=(id:number,askIdx?:number)=>get<ChatAnalysis>(`/chats/${id}/analysis`,askIdx===undefined?undefined:{askIdx})
export const deleteChat=(id:number,reason:string)=>del(`/chats/${id}`,{reason})
export const restoreChat=(id:number)=>post(`/chats/${id}/restore`)
export const exportChat=(id:number,format:'json'|'xlsx')=>exportFile<{filename:string;content:string}>(`/chats/${id}/export`,{format})
export const dashboard=()=>get<Dashboard>('/dashboard')
