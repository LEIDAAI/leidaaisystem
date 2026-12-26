<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { get } from '@/api/request'
import { staticChatReport } from '@/utils/static-chat-report'
import { beijingTime } from '@/utils/chat-time'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useTableMaxHeight } from '@/composables/useTableMax'
import { listChatUsers,listChats,chatMessages,chatAnalysis,deleteChat,restoreChat,exportChat,chatRoundStats,type ChatItem,type UserChatRow,type ChatAnalysis,type Message,type RoundStats } from '@/api/operations'
import { ROUND_OPTIONS,CUSTOMER_TAG_OPTIONS } from '@/constants/chat-analysis'
import { USAGE_DIRECTION_OPTIONS,USAGE_DIRECTION_LABELS,USAGE_DIRECTION_TAGS,type UsageDirection } from '@/constants'
import type { RoundResult,CustomerTag } from '@/constants/chat-analysis'
import { downloadBlobFile } from '@/utils/download'
const auth=useAuthStore()
/** 两级列表表格限高内滚：横向滚动条固定在表格底部，分页吸底悬浮 */
const {max:listMax,bind:bindList}=useTableMaxHeight(96)
const {max:chatsMax,bind:bindChats}=useTableMaxHeight(96)
/** 三级视图：list 用户聚合列表 → user 某用户的对话列表 → chat 单次对话详情 */
const view=ref<'list'|'user'|'chat'>('list')
const query=reactive({phone:'',expertIds:[] as string[],keyword:'',start:'',end:'',userType:'all' as string,usageDirection:'all' as string,round:'all' as string,custTag:'all' as string,page:1,pageSize:20})
const userRows=ref<UserChatRow[]>([]),total=ref(0),loading=ref(false)
const curUser=ref<UserChatRow>(),userChats=ref<ChatItem[]>([]),userLoading=ref(false)
const curChat=ref<ChatItem>(),messages=ref<Message[]>([]),analysis=ref<ChatAnalysis>(),detailLoading=ref(false)
/** 提问级分析：askIdx = 该会话内第 N 次用户提问（0 基），null = 整个会话 */
const askIdx=ref<number|null>(null)
/** 进入详情前的来源视图，返回时按来源回跳 */
const chatFrom=ref<'list'|'user'>('user')
const tableRows=computed(()=>analysis.value ? analysis.value.table.rows.map(r=>Object.fromEntries(r.map((v,i)=>[`c${i}`,v]))) : [])
let listRequest=0,userRequest=0,detailRequest=0,expansionVersion=0
const listError=ref(false),userError=ref(false),detailError=ref(false)
const loadedChatId=ref<number>()
const expertOptions=ref<Array<{id:number;name:string}>>([]),expertLoading=ref(false),expertError=ref(false)
let expertRequest=0
async function loadExperts(){const request=++expertRequest;expertLoading.value=true;expertError.value=false;try{const options=await get<Array<{id:number;name:string}>>('/chats/expert-options');if(request===expertRequest)expertOptions.value=options}catch{if(request===expertRequest)expertError.value=true}finally{if(request===expertRequest)expertLoading.value=false}}
async function load(){const request=++listRequest;loading.value=true;listError.value=false;try{const data=await listChatUsers({expertIds:query.expertIds.join(','),phone:query.phone,keyword:query.keyword,start:query.start,end:query.end,userType:query.userType,usageDirection:query.usageDirection,round:query.round,custTag:query.custTag,page:query.page,pageSize:query.pageSize,scope:'user-aggregate'});if(request!==listRequest)return;if(!data.list.length&&query.page>1){query.page=Math.max(1,Math.ceil(data.total/query.pageSize));await load();return}userRows.value=data.list;total.value=data.total}catch{if(request===listRequest){listError.value=true;userRows.value=[];total.value=0}}finally{if(request===listRequest)loading.value=false}}
async function search(){if(query.start&&query.end&&query.start>query.end){ElMessage.warning('开始日期不能晚于结束日期');return}query.page=1;await load()}
function resetSearch(){Object.assign(query,{phone:'',expertIds:[],keyword:'',start:'',end:'',userType:'all',usageDirection:'all',round:'all',custTag:'all',page:1,pageSize:20});load()}
/** 用户类型下拉（对齐线上正式版）：all=全部 / normal=有维AI用户 / internal=内部人员 */
function setUserType(v:string){query.userType=v||'all';query.page=1;load()}
/** v58 使用方向下拉：all=全部 / AGENT=Agent 用户 / MCP=MCP 用户 / AGENT_MCP=Agent + MCP 用户 */
function setUsageDirection(v:string){query.usageDirection=v||'all';query.page=1;load()}
/** 二级视图分页（服务端真实分页，不再一次拉 100 条） */
const userQuery=reactive({page:1,pageSize:20}),userTotal=ref(0)
async function openUser(row:UserChatRow){view.value='user';curUser.value=row;userQuery.page=1;askCache.value={};askLoading.value={};askErrors.value={};++expansionVersion;await loadUserChats()}
/** 「使用」按钮（对齐线上正式版）：以前台身份进入该用户最新会话；mock 演示仅提示 */
function useAsUser(row:UserChatRow){ElMessage.info(`演示环境：将在前台打开 ${row.wechatNickname} 的最新会话「${row.latest.title||'—'}」（线上版为真实跳转前台）`)}
async function loadUserChats(){const userId=curUser.value?.userId;if(userId===undefined)return;const request=++userRequest;userChats.value=[];userTotal.value=0;userLoading.value=true;userError.value=false;try{const data=await listChats({userId,deleted:'all',...userQuery});if(request!==userRequest||curUser.value?.userId!==userId||view.value!=='user')return;userChats.value=data.list;userTotal.value=data.total}catch{if(request===userRequest)userError.value=true}finally{if(request===userRequest)userLoading.value=false}}
async function openChat(row:ChatItem,idx?:number){if(view.value!=='chat')chatFrom.value=view.value;view.value='chat';const request=++detailRequest;curChat.value={...row};askIdx.value=idx??null;loadedChatId.value=undefined;messages.value=[];analysis.value=undefined;openTabs.value=['table'];activeTab.value='table';previewCollapsed.value=false;reportZoom.value=1;detailLoading.value=true;detailError.value=false;try{const [ms,an]=await Promise.all([chatMessages(row.id),chatAnalysis(row.id,idx)]);if(request!==detailRequest||view.value!=='chat'||curChat.value?.id!==row.id)return;messages.value=ms;analysis.value=an;loadedChatId.value=row.id}catch{if(request===detailRequest)detailError.value=true}finally{if(request===detailRequest)detailLoading.value=false}}
function retryDetail(){if(curChat.value)openChat(curChat.value,askIdx.value??undefined)}
/** 二级行展开：会话ID → 该会话每次用户提问（脱敏），首次展开懒加载 */
const askCache=ref<Record<number,Message[]>>({}),askLoading=ref<Record<number,boolean>>({}),askErrors=ref<Record<number,boolean>>({})
async function onExpandChat(row:ChatItem,expanded:ChatItem[]){if(!expanded.includes(row)||askCache.value[row.id]||askLoading.value[row.id])return;const version=expansionVersion;askLoading.value={...askLoading.value,[row.id]:true};askErrors.value={...askErrors.value,[row.id]:false};try{const ms=await chatMessages(row.id);if(version===expansionVersion&&view.value==='user')askCache.value={...askCache.value,[row.id]:ms.filter(m=>m.role==='user')}}catch{if(version===expansionVersion)askErrors.value={...askErrors.value,[row.id]:true}}finally{if(version===expansionVersion)askLoading.value={...askLoading.value,[row.id]:false}}}
/** 提问模式下的对话范围：该条用户消息 → 下一条用户消息之前（即这次提问的完整问答过程） */
const askBounds=computed(()=>{if(askIdx.value===null)return null;let n=0;for(let i=0;i<messages.value.length;i++){if(messages.value[i].role!=='user')continue;if(n===askIdx.value){let end=messages.value.length;for(let j=i+1;j<messages.value.length;j++)if(messages.value[j].role==='user'){end=j;break}return [i,end] as const}n++}return null})
const visibleMessages=computed(()=>askBounds.value?messages.value.slice(askBounds.value[0],askBounds.value[1]):messages.value)
const askContent=computed(()=>askBounds.value?messages.value[askBounds.value[0]]:null)
function invalidateRequests(){++listRequest;++userRequest;++detailRequest;++expansionVersion;loading.value=false;userLoading.value=false;detailLoading.value=false;loadedChatId.value=undefined;analysis.value=undefined;messages.value=[];askLoading.value={}}
watch(view,invalidateRequests,{flush:'sync'})
onBeforeUnmount(()=>{invalidateRequests();++expertRequest})
function backToList(){view.value='list';load()}
function backToUser(){if(chatFrom.value==='user'&&curUser.value)openUser(curUser.value);else backToList()}
async function restore(row:ChatItem){try{await ElMessageBox.confirm(`恢复会话 ${row.id}？恢复后用户可继续该会话`,'确认恢复')}catch{return}await restoreChat(row.id);ElMessage.success('会话已恢复');if(view.value==='user'&&curUser.value)await loadUserChats();if(view.value==='list')await load()}
/** 三级详情页操作：软删除当前会话（操作后回到上一级并刷新），与二级列表行为一致 */
async function removeCurrent(){const c=curChat.value,request=detailRequest;if(!c||loadedChatId.value!==c.id)return;try{const {value}=await ElMessageBox.prompt('请填写软删除理由，消息会保留以便恢复','软删除',{inputValidator:v=>!!v?.trim() || '必须填写理由'});if(request!==detailRequest||curChat.value?.id!==c.id)return;await deleteChat(c.id,value);if(request!==detailRequest)return;backToUser()}catch(e){if(e!=='cancel'&&e!=='close')console.error('软删除失败',e)}}
/** 三级详情页操作：恢复已删除会话（原地刷新状态显示） */
async function restoreCurrent(){const c=curChat.value,request=detailRequest;if(!c||loadedChatId.value!==c.id)return;try{await ElMessageBox.confirm(`恢复会话 ${c.id}？恢复后用户可继续该会话`,'确认恢复')}catch{return}if(request!==detailRequest||curChat.value?.id!==c.id)return;await restoreChat(c.id);if(request===detailRequest&&curChat.value?.id===c.id)curChat.value={...c,deletedAt:null,deleteReason:''}}
const canDelete=computed(()=>auth.hasPerm('chat:delete')),canRestore=computed(()=>auth.hasPerm('chat:restore')),canExport=computed(()=>auth.hasPerm('chat:export'))
async function download(row:ChatItem,format:'json'|'xlsx'){if(!canExport.value)return;try{const data=await exportChat(row.id,format);const blob=data instanceof Blob?data:new Blob([data.content],{type:'application/json'});downloadBlobFile(data instanceof Blob?`chat-${row.id}.${format}`:data.filename,blob);ElMessage.success('导出成功，已开始下载')}catch(e){console.error('导出失败',e);ElMessage.error('导出失败，请稍后重试')}}
const safeReport=computed(()=>analysis.value&&loadedChatId.value===curChat.value?.id?staticChatReport(analysis.value.reportHtml):'')
/** v36 客户分析口径：标签类型 → el-tag 语义色 */
const TAG_TYPE:Record<string,'success'|'warning'|'danger'|'info'|'primary'>={'有效轮':'success','推进轮':'warning','失败轮':'danger','无效轮':'info','有效多轮':'success','追问未闭环':'warning','单轮走':'info','跨日复访':'primary'}
function roundTagType(r?:RoundResult){return r?TAG_TYPE[r]??'info':'info'}
/** 标签悬停口径说明（与客户分析文档判定口径一致） */
const ROUND_TIPS:Record<string,string>={'有效轮':'有用户提问且产出结构化结论（表格/报告/榜单/对比等）','推进轮':'专家反问澄清后用户未继续回复（待用户补充）','失败轮':'执行失败 / 部分完成 / 用户停止 / 数据源中断','无效轮':'0 条消息：发起即失败或打开即退出'}
const CUST_TIPS:Record<string,string>={'有效多轮':'存在消息数 ≥ 4 且判为有效轮的会话','追问未闭环':'存在专家反问后未继续的会话（推进轮）','单轮走':'无有效多轮也无追问未闭环（每个会话一问一答即结束）','跨日复访':'不同日期（北京时间）都有会话'}
const roundTip=(r?:RoundResult)=>r?ROUND_TIPS[r]||'':''
const custTip=(t:string)=>CUST_TIPS[t]||t
/** v36 Tab 快捷筛选：点击即筛（替代下拉+查询），带统计徽标；all=全部 */
const stats=ref<RoundStats>()
const statsError=ref(false)
async function loadStats(){statsError.value=false;try{stats.value=await chatRoundStats()}catch{statsError.value=true}}
function setRound(v:string){query.round=v;query.page=1;load()}
function setCustTag(v:string){query.custTag=v;query.page=1;load()}
const roundCount=(v:RoundResult)=>stats.value?.round[v]
const custCount=(v:CustomerTag)=>stats.value?.cust[v]
const totalRoundChats=computed(()=>stats.value?Object.values(stats.value.round).reduce((s,n)=>s+n,0):0)
const totalCustUsers=computed(()=>stats.value?Object.values(stats.value.cust).reduce((s,n)=>s+n,0):0)
/** 筛选生效回显：非默认的分析口径条件拼进提示（兼容 clearable 清空后的空字符串） */
const normRound=computed(()=>query.round||'all'),normCustTag=computed(()=>query.custTag||'all')
const analysisFilterActive=computed(()=>normRound.value!=='all'||normCustTag.value!=='all')
const analysisFilterText=computed(()=>{const parts:string[]=[];if(normRound.value!=='all')parts.push(`对话结果=${normRound.value}`);if(normCustTag.value!=='all')parts.push(`客户分类=${normCustTag.value}`);return parts.join('，')})
function downloadReport(){if(!safeReport.value||!curChat.value||!canExport.value)return;downloadBlobFile(`chat-report-${curChat.value.id}.html`,new Blob([safeReport.value],{type:'text/html;charset=utf-8'}))}
function openReport(){if(!safeReport.value)return;const url=URL.createObjectURL(new Blob([safeReport.value],{type:'text/html;charset=utf-8'}));window.open(url,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(url),60000)}
/** 右侧预览面板（对齐前台 AI 对话交互：点击结果卡片 → 右侧标签页预览，可多开） */
const openTabs=ref<Array<'table'|'report'>>([])
const activeTab=ref<'table'|'report'|''>('')
const previewCollapsed=ref(false)
function openPreview(t:'table'|'report'){if(!openTabs.value.includes(t))openTabs.value.push(t);activeTab.value=t;if(t==='report')reportZoom.value=1}
function closeTab(t:'table'|'report'){openTabs.value=openTabs.value.filter(x=>x!==t);if(activeTab.value===t)activeTab.value=openTabs.value[0]||''}
/* 缩放仅调整外层 iframe，不访问隔离文档。 */
const reportZoom=ref(1),reportPaneEl=ref<HTMLElement|null>(null)
const zoomLabel=computed(()=>Math.round(reportZoom.value*100)+'%')
const reportFrameStyle=computed(()=>({width:`${100/reportZoom.value}%`,height:`${100/reportZoom.value}%`,transform:`scale(${reportZoom.value})`,transformOrigin:'top left'}))
function zoomStep(d:number){reportZoom.value=Math.min(2,Math.max(0.5,Math.round((reportZoom.value+d*0.1)*10)/10))}
function zoomReset(){reportZoom.value=1}
function fullscreenReport(){const el=reportPaneEl.value;if(!el)return;if(document.fullscreenElement){document.exitFullscreen();return}el.requestFullscreen?.().catch(()=>{})}
onMounted(()=>{load();loadExperts();loadStats()})
</script>
<template>
<el-alert title="对话为敏感数据；摘要与消息默认脱敏，查看消息/分析过程及导出均留审计。" type="warning" :closable="false" style="margin-bottom:16px"/>
<!-- 视图一：用户视角 —— 一行 = 一个用户 + 其最新一条对话，支持手机号搜索 -->
<el-card v-if="view==='list'" shadow="never">
  <el-form class="filter-form" inline @submit.prevent="search">
    <el-form-item label="手机号"><el-input v-model="query.phone" placeholder="多号用顿号、逗号或空格分隔" clearable style="width:170px" @keyup.enter="search"/></el-form-item>
    <el-form-item label="用户类型"><el-select v-model="query.userType" clearable style="width:120px" placeholder="全部" @change="setUserType"><el-option value="all" label="全部"/><el-option value="normal" label="有维AI用户"/><el-option value="internal" label="内部人员"/></el-select></el-form-item>
    <!-- v58 使用方向：用户是冲着 Agent（专家/技能对话）还是只用 MCP（工具接入）；与用户管理同一判定口径 -->
    <el-form-item label="使用方向"><el-select v-model="query.usageDirection" clearable style="width:150px" placeholder="全部" @change="setUsageDirection"><el-option value="all" label="全部"/><el-option v-for="o in USAGE_DIRECTION_OPTIONS" :key="o.value" :value="o.value" :label="o.label"/></el-select></el-form-item>
    <el-form-item label="专家"><el-select v-model="query.expertIds" multiple filterable clearable collapse-tags collapse-tags-tooltip :max-collapse-tags="2" :loading="expertLoading" placeholder="选择专家（可多选）" style="width:190px"><el-option v-for="expert in expertOptions" :key="expert.id" :value="String(expert.id)" :label="`${expert.name}（ID: ${expert.id}）`"/></el-select><el-button v-if="expertError" link type="warning" @click="loadExperts">名称加载失败，重试</el-button></el-form-item>
    <el-form-item><el-input v-model="query.keyword" placeholder="消息关键词" clearable style="width:140px"/></el-form-item>
    <el-form-item><el-date-picker v-model="query.start" value-format="YYYY-MM-DD" placeholder="开始日期" style="width:132px"/></el-form-item>
    <el-form-item><el-date-picker v-model="query.end" value-format="YYYY-MM-DD" placeholder="结束日期" style="width:132px"/></el-form-item>
    <el-form-item class="filter-acts"><el-button type="primary" :loading="loading" @click="search">查询</el-button><el-button @click="resetSearch">重置</el-button></el-form-item>
    <small class="filter-note">日期与时间均为北京时间（UTC+08:00）</small>
  </el-form>
  <!-- v36 客户分析口径：快捷筛选（对齐客户分析文档样式：两组小药丸 + 底部口径说明；点击即筛，悬停看口径；迭代增量，正式站无此面板） -->
  <div class="analysis-panel">
    <div class="ap-row">
      <span class="ap-label">对话结果</span>
      <div class="ap-tabs">
        <button type="button" class="ap-tab" :class="{active:query.round==='all'}" @click="setRound('all')">全部<i v-if="stats" class="ap-num">{{totalRoundChats}}</i></button>
        <button v-for="o in ROUND_OPTIONS" :key="o.value" type="button" class="ap-tab" :class="{active:query.round===o.value}" :title="`${o.label}：${o.tip}`" @click="setRound(o.value)">{{o.label}}<i v-if="roundCount(o.value)!==undefined" class="ap-num">{{roundCount(o.value)}}</i></button>
      </div>
    </div>
    <div class="ap-row">
      <span class="ap-label">客户分类</span>
      <div class="ap-tabs">
        <button type="button" class="ap-tab" :class="{active:query.custTag==='all'}" @click="setCustTag('all')">全部<i v-if="stats" class="ap-num">{{totalCustUsers}}</i></button>
        <button v-for="o in CUSTOMER_TAG_OPTIONS" :key="o.value" type="button" class="ap-tab" :class="{active:query.custTag===o.value}" :title="`${o.label}：${o.tip}`" @click="setCustTag(o.value)">{{o.label}}<i v-if="custCount(o.value)!==undefined" class="ap-num">{{custCount(o.value)}}</i></button>
      </div>
    </div>
    <div class="ap-caption">判定口径：有效轮=有产出结论的会话 · 推进轮=反问后待用户补充（即进行中） · 失败轮=失败/部分完成/停止 · 无效轮=0 消息；客户分类按客户聚合、分类间不互斥（信号推断口径，非人工复核）</div>
    <div v-if="analysisFilterActive" class="ap-active">
      <span class="ap-active-text">已筛：{{analysisFilterText}}</span>
      <button type="button" class="ap-clear" @click="setRound('all');setCustTag('all')">清除</button>
    </div>
    <div v-if="statsError" class="ap-stats-error">统计数字加载失败 <el-button link type="primary" @click="loadStats">重试</el-button></div>
  </div>
  <el-alert v-if="listError" title="对话列表加载失败" type="error" :closable="false"><el-button link @click="load">重试</el-button></el-alert>
  <el-table v-loading="loading" :data="userRows" :empty-text="listError?'列表加载失败，请重试':'没有符合筛选条件的会话，可重置筛选查看全部'" :max-height="listMax" scrollbar-always-on :ref="bindList">
    <el-table-column prop="phone" label="手机号" min-width="118"/>
    <el-table-column label="微信昵称" min-width="115"><template #default="{row}"><b>{{row.wechatNickname}}</b> <small style="color:#999">#{{row.userId}}</small></template></el-table-column>
    <!-- v58 使用方向：紧邻微信昵称，便于一眼判断该用户是冲着 Agent 还是只用 MCP；与用户管理同一判定口径 -->
    <el-table-column label="使用方向" width="152" align="center"><template #default="{row}"><el-tag v-if="row.usageDirection" :type="USAGE_DIRECTION_TAGS[row.usageDirection as UsageDirection].type" size="small" disable-transitions :title="USAGE_DIRECTION_TAGS[row.usageDirection as UsageDirection].tip">{{USAGE_DIRECTION_LABELS[row.usageDirection as UsageDirection]}}</el-tag><span v-else style="color:#999" title="暂无 Agent / MCP 使用记录">—</span></template></el-table-column>
    <el-table-column label="当前套餐" min-width="92"><template #default="{row}"><span v-if="row.planName && row.planName!=='—'">{{row.planName}}</span><span v-else style="color:#999">—</span></template></el-table-column>
    <el-table-column label="到期时间" width="100"><template #default="{row}">{{row.expiresAt?row.expiresAt.slice(0,10):'—'}}</template></el-table-column>
    <el-table-column label="剩余积分" width="80" align="right"><template #default="{row}"><span v-if="row.remainingCredits!==undefined&&row.remainingCredits!==null" :style="row.remainingCredits<0?'color:#f56c6c':''">{{row.remainingCredits}}</span><span v-else style="color:#999">—</span></template></el-table-column>
    <el-table-column label="对话数" width="72" align="center"><template #default="{row}">{{row.chatCount}}<small v-if="row.chatCount>row.activeCount" style="color:#f56c6c"><br/>删{{row.chatCount-row.activeCount}}</small></template></el-table-column>
    <el-table-column label="对话标题" min-width="150"><template #default="{row}"><span class="ellipsis" :title="row.latest.title">{{row.latest.title || '—'}}</span></template></el-table-column>
    <el-table-column label="最新用户问题" min-width="170"><template #default="{row}"><span v-if="row.latest.latestQuestion" class="ellipsis" :title="row.latest.latestQuestion">{{row.latest.latestQuestion}}</span><span v-else style="color:#999">—</span></template></el-table-column>
    <el-table-column label="最新对话时间" width="158"><template #default="{row}">{{beijingTime(row.latest.createdAt).replace(/-/g,'/')}}</template></el-table-column>
    <el-table-column label="最新对话状态" width="88"><template #default="{row}"><el-tag v-if="row.latest.running && !row.latest.deletedAt" size="small" type="warning">进行中</el-tag><span v-else :title="row.latest.deletedAt?`删除理由：${row.latest.deleteReason}`:''" :style="row.latest.deletedAt?'color:#f56c6c':''">{{row.latest.deletedAt?'已删除':'正常'}}</span></template></el-table-column>
    <!-- 迭代增量列（正式站无）：客户分类标签 + 最新轮次，与上方筛选面板口径联动 -->
    <el-table-column label="客户分类" min-width="150"><template #default="{row}"><template v-if="row.tags?.length"><el-tag v-for="t in row.tags" :key="t" :type="TAG_TYPE[t]" size="small" style="margin-right:4px" :title="custTip(t)">{{t}}</el-tag></template><span v-else style="color:#999">—</span></template></el-table-column>
    <el-table-column label="最新轮次" width="85" align="center"><template #default="{row}"><el-tag v-if="row.latestRound" :type="roundTagType(row.latestRound)" size="small" :title="roundTip(row.latestRound)">{{row.latestRound}}</el-tag><span v-else style="color:#999">—</span></template></el-table-column>
    <el-table-column label="操作" width="132" class-name="op-col" fixed="right"><template #default="{row}"><el-button link type="primary" title="在前台以该用户身份继续此会话（演示）" @click="useAsUser(row)">使用</el-button><el-button link type="primary" @click="openUser(row)">对话列表</el-button></template></el-table-column>
  </el-table>
  <el-pagination v-model:current-page="query.page" v-model:page-size="query.pageSize" :total="total" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="search" style="margin-top:20px"/>
</el-card>
<!-- 视图二：用户详情 —— 该用户每次发起的对话列表 -->
<el-card v-else-if="view==='user'" shadow="never">
  <el-page-header @back="backToList" :content="`${curUser?.wechatNickname}（${curUser?.phone}）的对话列表`" style="margin-bottom:8px"/>
  <el-descriptions :column="4" size="small" style="margin:12px 0 16px">
    <el-descriptions-item label="用户ID">#{{curUser?.userId}}</el-descriptions-item>
    <el-descriptions-item label="手机号">{{curUser?.phone}}</el-descriptions-item>
    <el-descriptions-item label="地区">{{curUser?.region || '—'}}</el-descriptions-item>
    <el-descriptions-item label="对话总数">{{curUser?.chatCount}}（正常 {{curUser?.activeCount}}）</el-descriptions-item>
  </el-descriptions>
  <el-alert v-if="userError" title="该用户的会话加载失败" type="error" :closable="false"><el-button link @click="loadUserChats">重试</el-button></el-alert>
  <el-table v-loading="userLoading" :data="userChats" :empty-text="userError?'会话加载失败，请重试':'该用户尚无会话记录'" :max-height="chatsMax" scrollbar-always-on :ref="bindChats" @expand-change="onExpandChat">
    <el-table-column type="expand">
      <template #default="{row}">
        <div v-loading="!!askLoading[row.id]" class="ask-expansion">
          <template v-if="askCache[row.id]?.length">
            <div v-for="(m,i) in askCache[row.id]" :key="i" class="ask-row">
              <el-tag size="small" effect="plain" class="ask-no">第 {{ i + 1 }} 问</el-tag>
              <span class="ask-content" :title="m.content">{{ m.content }}</span>
              <el-tag size="small" effect="plain" class="ask-expert">{{ row.expertName || '—' }}</el-tag>
              <small class="ask-time">{{ beijingTime(m.createdAt) }}</small>
              <el-button link type="primary" @click="openChat(row, i)">查看分析</el-button>
            </div>
          </template>
          <el-alert v-else-if="askErrors[row.id]" title="提问记录加载失败" type="error" :closable="false"><el-button link @click="onExpandChat(row,[row])">重试</el-button></el-alert>
          <el-empty v-else-if="!askLoading[row.id]" description="该会话无用户提问记录" :image-size="48" />
        </div>
      </template>
    </el-table-column>
    <el-table-column prop="id" label="会话ID" width="80"/>
    <el-table-column prop="title" label="对话标题" min-width="180" show-overflow-tooltip/>
    <el-table-column label="发起时间（北京）" min-width="185"><template #default="{row}">{{beijingTime(row.createdAt)}}</template></el-table-column>
    <el-table-column label="专家" min-width="130"><template #default="{row}">{{row.expertName || '—'}}</template></el-table-column>
    <el-table-column prop="messageCount" label="消息数" width="80" align="center"/>
    <el-table-column label="轮次" width="92" align="center"><template #default="{row}"><el-tag :type="roundTagType(row.round)" size="small" :title="roundTip(row.round)">{{row.round}}</el-tag></template></el-table-column>
    <el-table-column prop="summary" label="脱敏摘要" min-width="240" show-overflow-tooltip/>
    <el-table-column label="状态" width="100"><template #default="{row}"><el-tag v-if="row.running && !row.deletedAt" size="small" type="warning">进行中</el-tag><template v-else>{{row.deletedAt?'已删除':'正常'}}</template></template></el-table-column>
    <el-table-column label="操作" min-width="215" fixed="right"><template #default="{row}"><div class="cell-ops"><el-button link type="primary" @click="openChat(row)">查看分析</el-button><el-button v-if="row.deletedAt && canRestore" link @click="restore(row)">恢复</el-button><el-dropdown v-if="canExport" @command="(cmd: string | number | object) => download(row, cmd === 'json' ? 'json' : 'xlsx')"><el-button link type="primary">导出 ▾</el-button><template #dropdown><el-dropdown-menu><el-dropdown-item command="json">JSON</el-dropdown-item><el-dropdown-item command="xlsx">XLSX</el-dropdown-item></el-dropdown-menu></template></el-dropdown></div></template></el-table-column>
  </el-table>
  <el-pagination v-model:current-page="userQuery.page" v-model:page-size="userQuery.pageSize" :total="userTotal" layout="total, sizes, prev, pager, next" @current-change="loadUserChats" @size-change="(()=>{userQuery.page=1;loadUserChats()})" style="margin-top:12px;justify-content:flex-end"/>
</el-card>
<!-- 视图三：对话详情 —— 左侧分析过程+结果卡片（可点击），右侧预览面板（表格/报告标签，对齐前台 AI 对话） -->
<el-card v-else shadow="never">
  <el-page-header @back="backToUser" :content="askIdx!==null?`会话详情 · 第 ${askIdx+1} 次提问分析`:'会话详情'" style="margin-bottom:8px">
    <template #extra>
      <el-button v-if="curChat && !curChat.deletedAt && canDelete" type="danger" plain size="small" :disabled="loadedChatId!==curChat.id" @click="removeCurrent">软删除</el-button>
      <el-button v-else-if="curChat && curChat.deletedAt && canRestore" type="warning" size="small" :disabled="loadedChatId!==curChat.id" @click="restoreCurrent">恢复会话</el-button>
    </template>
  </el-page-header>
  <el-descriptions :column="5" size="small" border style="margin:12px 0 16px">
    <el-descriptions-item label="会话ID">#{{curChat?.id}}</el-descriptions-item>
    <el-descriptions-item label="用户">{{curChat?.wechatNickname}} #{{curChat?.userId}}（{{curChat?.phone}}）</el-descriptions-item>
    <el-descriptions-item label="专家">{{curChat?.expertName || '—'}}</el-descriptions-item>
    <el-descriptions-item label="发起时间（北京）">{{beijingTime(curChat?.createdAt)}}</el-descriptions-item>
    <el-descriptions-item label="状态">{{curChat?.deletedAt?'已删除':'正常'}}</el-descriptions-item>
  </el-descriptions>
  <div v-loading="detailLoading" class="chat-detail" style="min-height:160px">
    <template v-if="analysis">
      <div class="detail-main">
        <!-- 提问模式：本次分析针对的用户问题横幅 -->
        <div v-if="askContent" class="ask-banner">
          <el-tag type="primary" effect="dark" size="small" class="ask-banner-no">第 {{ (askIdx ?? 0) + 1 }} 问</el-tag>
          <div class="ask-banner-main">
            <span class="ask-banner-text">{{ askContent.content }}</span>
            <small class="ask-banner-time">{{ beijingTime(askContent.createdAt) }} · 以下为这次提问的对话过程与结果</small>
          </div>
        </div>
        <h4>分析过程</h4>
        <el-timeline style="padding-left:6px;margin:14px 0 26px">
          <el-timeline-item v-for="(s,i) in analysis.steps" :key="i" :timestamp="`${beijingTime(s.at)} · 耗时 ${s.durationSec}s`" placement="top" :type="i===analysis.steps.length-1?'success':'primary'">
            <b>{{i+1}}. {{s.title}}</b>
            <div style="color:#666;font-size:13px;margin:4px 0">{{s.detail}}</div>
            <el-tag v-for="t in s.tools" :key="t" size="small" style="margin-right:6px">{{t}}</el-tag>
          </el-timeline-item>
        </el-timeline>
        <h4>分析结果</h4>
        <div class="result-cards">
          <div class="result-card" :class="{active:activeTab==='table'}" @click="openPreview('table')">
            <span class="rc-icon">📋</span>
            <span class="rc-body"><span class="rc-title">{{analysis.table.title}}</span><span class="rc-meta">{{analysis.table.columns.length}} 个字段 · {{analysis.table.rows.length}} 条候选商品</span></span>
            <span class="rc-hint">点击预览 ›</span>
          </div>
          <div class="result-card" :class="{active:activeTab==='report'}" @click="openPreview('report')">
            <span class="rc-icon">📄</span>
            <span class="rc-body"><span class="rc-title">HTML 选品报告</span><span class="rc-meta">chat-report-{{curChat?.id}}.html</span></span>
            <span class="rc-acts"><el-button size="small" link type="primary" @click.stop="openReport">新窗口打开</el-button><el-button v-if="canExport" size="small" link type="primary" @click.stop="downloadReport">下载 HTML</el-button></span>
            <span class="rc-hint">点击预览 ›</span>
          </div>
        </div>
        <el-collapse style="margin-top:26px">
          <el-collapse-item :title="askIdx!==null?'本次提问对话（已脱敏）':'对话消息（已脱敏）'">
            <article v-for="(m,i) in visibleMessages" :key="i" style="padding:10px 0;border-bottom:1px solid #eee"><strong>{{m.role==='user'?'用户':'助手'}}</strong><small> · {{beijingTime(m.createdAt)}}</small><p style="white-space:pre-wrap;margin:6px 0 0">{{m.content}}</p></article>
            <el-empty v-if="!visibleMessages.length" description="无消息记录" :image-size="60"/>
          </el-collapse-item>
        </el-collapse>
      </div>
      <!-- 右侧预览面板 -->
      <aside class="detail-preview" :class="{collapsed:previewCollapsed}">
        <button type="button" class="pv-collapse-btn" :title="previewCollapsed?'展开预览面板':'折叠预览面板'" @click="previewCollapsed=!previewCollapsed"><span>{{previewCollapsed?'‹':'›'}}</span></button>
        <div class="pv-tabs" v-if="openTabs.length">
          <span v-for="t in openTabs" :key="t" class="pv-tab" :class="{active:t===activeTab}" @click="activeTab=t">
            <span class="pv-tab-name">{{t==='table'?'📋 '+analysis.table.title:'📄 选品报告'}}</span>
            <span class="x" title="关闭此标签" @click.stop="closeTab(t)">×</span>
          </span>
        </div>
        <div v-if="!openTabs.length" class="pv-empty">
          <div class="re-icon">📊</div>
          <div class="pv-e-title">暂无预览内容</div>
          <div class="pv-e-desc">点击左侧「分析结果」卡片<br/>表格或报告会在右侧预览</div>
        </div>
        <div v-else-if="activeTab==='table'" class="pv-body">
          <div class="pv-meta">共 <strong>{{analysis.table.rows.length}}</strong> 条候选商品 · {{analysis.table.columns.length}} 个字段 · 数据来自分析结果</div>
          <el-table :data="tableRows" size="small" border>
            <el-table-column v-for="(col,i) in analysis.table.columns" :key="col" :prop="`c${i}`" :label="col" min-width="92"/>
          </el-table>
        </div>
        <div v-else-if="activeTab==='report'" class="pv-report" ref="reportPaneEl">
          <div class="pv-toolbar">
            <span class="pv-file">📄 chat-report-{{curChat?.id}}.html</span>
            <span class="pv-meta-inline">会话 #{{curChat?.id}} 分析报告预览</span>
          </div>
          <div class="pv-frame-wrap">
            <iframe :srcdoc="safeReport" sandbox="" referrerpolicy="no-referrer" :style="reportFrameStyle" title="选品报告预览"/>
          </div>
          <div class="pv-statusbar">
            <button type="button" class="pv-btn" title="缩小" @click="zoomStep(-1)">−</button>
            <button type="button" class="pv-btn pv-num" title="重置为 100%" @click="zoomReset">{{zoomLabel}}</button>
            <button type="button" class="pv-btn" title="放大" @click="zoomStep(1)">＋</button>
            <span class="pv-spacer"/>
            <button type="button" class="pv-btn" title="新窗口打开" @click="openReport">↗</button>
            <button v-if="canExport" type="button" class="pv-btn" title="下载独立 HTML 文件" @click="downloadReport">⤓</button>
            <button type="button" class="pv-btn" title="全屏预览" @click="fullscreenReport">⛶</button>
          </div>
        </div>
      </aside>
    </template>
    <el-alert v-else-if="detailError" title="会话分析加载失败，请重试" type="error" :closable="false"><el-button link @click="retryDetail">重新加载当前会话</el-button></el-alert>
    <el-empty v-else-if="!detailLoading" description="该会话尚未生成分析报告"/>
  </div>
</el-card>
</template>
<style scoped>
/* ===== 筛选栏：受控换行（窄视口下 flex 逐项下移，行距一致不错乱） ===== */
.filter-form{display:flex;flex-wrap:wrap;align-items:center;row-gap:4px}
.filter-form :deep(.el-form-item){margin-right:10px;margin-bottom:8px}
.filter-note{font-size:12px;color:#95a49c;align-self:center}
/* 一级操作列：两个 link 按钮横排不换行（125px 会把「对话列表」文字折断成两行） */
.op-col .cell{white-space:nowrap;overflow:visible;text-overflow:clip}
.op-col .el-button+.el-button{margin-left:0}
/* ===== 客户分析快捷筛选面板（药丸 + 数量徽标 + 口径说明 + 已筛回显） ===== */
.analysis-panel{margin:0 0 14px;padding:10px 14px 8px;background:#fff;border:1px solid #e4eae6;border-radius:8px;display:flex;flex-direction:column;gap:6px}
.ap-row{display:flex;align-items:center;gap:10px;min-width:0}
.ap-label{flex:none;font-size:12px;font-weight:600;color:#6b8a81}
.ap-tabs{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.ap-tab{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border:1px solid #dfe7e2;border-radius:4px;background:#fff;color:#52665b;font-size:12px;line-height:1.7;cursor:pointer;transition:all .12s ease;white-space:nowrap}
.ap-tab:hover{border-color:#169b82;color:#169b82}
.ap-tab.active{background:#eef7f3;border-color:#169b82;color:#0f7d68;font-weight:600}
.ap-tab.active .ap-num{color:#0f7d68}
.ap-num{font-style:normal;font-size:12px;font-weight:600;color:#8aa39b}
.ap-caption{font-size:11px;color:#95a49c;line-height:1.6}
.ap-active{display:inline-flex;align-items:center;gap:10px;padding:3px 10px;background:#eef7f3;border-radius:4px;align-self:flex-start}
.ap-active-text{font-size:12px;color:#0f7d68;font-weight:600}
.ap-clear{border:none;background:none;padding:0;color:#169b82;font-size:12px;cursor:pointer}
.ap-clear:hover{color:#107b67;text-decoration:underline;text-underline-offset:2px}
.ap-stats-error{font-size:12px;color:#b88230}
.ellipsis{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#666;font-size:13px;margin-top:4px}
/* 二级操作列：flex 容器统一基线（裸 link 按钮与 el-dropdown 内嵌按钮垂直对齐） */
.cell-ops{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.cell-ops .el-button+.el-button{margin-left:0}
/* 三级详情：左主区 + 右预览面板 */
.chat-detail{display:flex;gap:18px;align-items:stretch}
.detail-main{flex:1;min-width:0}
.result-cards{display:flex;flex-direction:column;gap:10px;margin:14px 0 4px}
.result-card{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid #dcdfe6;border-radius:8px;background:#fff;cursor:pointer;transition:border-color .15s,box-shadow .15s,background .15s}
.result-card:hover{border-color:#409eff;box-shadow:0 2px 10px rgba(64,158,255,.18)}
.result-card.active{border-color:#409eff;background:#ecf5ff}
.rc-icon{font-size:22px;line-height:1}
.rc-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.rc-title{font-weight:600;font-size:14px;color:#303133;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-meta{font-size:12px;color:#909399}
.rc-acts{display:flex;gap:2px;margin-right:6px;flex:none}
.rc-hint{font-size:12px;color:#409eff;white-space:nowrap;flex:none}
/* 预览面板壳 */
.detail-preview{position:sticky;top:16px;width:44%;min-width:400px;max-width:760px;flex:none;border:1px solid #e4e7ed;border-radius:8px;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;align-self:flex-start;height:calc(100vh - 320px);min-height:430px}
.detail-preview.collapsed{width:24px;min-width:24px;max-width:24px;height:220px;min-height:220px}
.detail-preview.collapsed .pv-tabs,.detail-preview.collapsed .pv-body,.detail-preview.collapsed .pv-report,.detail-preview.collapsed .pv-empty{display:none}
.pv-collapse-btn{position:absolute;top:8px;right:6px;z-index:3;width:20px;height:20px;border:1px solid #dcdfe6;border-radius:4px;background:#fff;color:#909399;cursor:pointer;line-height:1;font-size:13px;padding:0}
.pv-collapse-btn:hover{color:#409eff;border-color:#409eff}
.detail-preview.collapsed .pv-collapse-btn{position:sticky;top:8px;right:1px}
/* 标签栏 */
.pv-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 34px 0 10px;border-bottom:1px solid #e4e7ed;background:#f5f7fa}
.pv-tab{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 10px;font-size:12px;border:1px solid #e4e7ed;border-bottom:none;border-radius:6px 6px 0 0;background:#fff;color:#606266;cursor:pointer}
.pv-tab.active{color:#409eff;border-color:#409eff}
.pv-tab-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}
.pv-tab .x{color:#909399;padding:0 2px}
.pv-tab .x:hover{color:#f56c6c}
/* 空态 / 表格视图 */
.pv-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.re-icon{font-size:34px}
.pv-e-title{font-size:14px;color:#606266;font-weight:600}
.pv-e-desc{font-size:12px;color:#c0c4cc;text-align:center;line-height:1.7}
.pv-body{flex:1;overflow:auto;padding:12px;background:#fff}
.pv-meta{font-size:12px;color:#909399;margin-bottom:10px}
.pv-meta strong{color:#409eff}
/* 报告视图 */
.pv-report{flex:1;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.pv-toolbar{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #ebeef5;background:#f5f7fa;font-size:12px;color:#606266;padding-right:34px}
.pv-file{font-weight:600;color:#303133}
.pv-frame-wrap{flex:1;overflow:hidden}
.pv-frame-wrap iframe{width:100%;height:100%;border:none;background:#fff}
.pv-statusbar{display:flex;align-items:center;gap:6px;padding:6px 12px;border-top:1px solid #ebeef5;background:#f5f7fa}
.pv-btn{border:1px solid #dcdfe6;background:#fff;border-radius:4px;padding:2px 9px;cursor:pointer;font-size:12px;color:#606266;line-height:1.6}
.pv-btn:hover{color:#409eff;border-color:#409eff}
.pv-num{min-width:46px}
.pv-spacer{flex:1}
.pv-meta-inline{color:#c0c4cc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 二级行展开：该会话每次用户提问 */
.ask-expansion{padding:4px 16px 8px 40px}
.ask-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #ebeef5}
.ask-row:last-child{border-bottom:none}
.ask-no{flex-shrink:0}
.ask-content{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#303133;font-size:13px}
.ask-expert{flex-shrink:0}
.ask-time{color:#909399;flex-shrink:0}
/* 三级提问模式：问题横幅 */
.ask-banner{display:flex;align-items:flex-start;gap:10px;padding:12px 14px;margin-bottom:20px;background:#ecf5ff;border:1px solid #d9ecff;border-radius:8px}
.ask-banner-no{flex-shrink:0;margin-top:1px}
.ask-banner-main{flex:1;min-width:0}
.ask-banner-text{display:block;color:#303133;font-size:14px;font-weight:600;white-space:pre-wrap;word-break:break-all}
.ask-banner-time{display:block;color:#909399;font-size:12px;margin-top:4px}
</style>
