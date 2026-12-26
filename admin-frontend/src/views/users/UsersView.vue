<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown, EditPen } from '@element-plus/icons-vue'

import ProTable from '@/components/ProTable.vue'
import { useAuthStore } from '@/stores/auth'
import {
  listUsers,
  updateUserOperatingPlatform,
  updateUserType,
  updateUserWechatNickname,
  updateUserWechatOwner
} from '@/api/user'
import type { ProTableHandle, UserExpiryStatus, UserItem, UserQuery } from '@/api/types'
import type { UserWithMembership } from '@/api/user'
import {
  DLD_REGISTERED_OPTIONS,
  DLD_REGISTERED_STATUS,
  USER_EXPIRY_STATUS,
  USER_EXPIRY_STATUS_OPTIONS,
  USER_KIND_OPTIONS,
  WECHAT_OWNER_OPTIONS,
  type UserKindValue
} from '@/constants'
import { formatDateTime, formatMembership } from '@/utils/format'
import UserDetailDrawer from './UserDetailDrawer.vue'

const auth = useAuthStore()
/** 行内编辑类操作（微信昵称 / 所属微信号 / 运营平台）统一由 user:nickname 权限控制（与 mock 接口鉴权一致） */
const canEditProfile = computed(() => auth.hasPerm('user:nickname'))

const tableRef = ref<ProTableHandle | null>(null)

type UserTypeFilter = '' | 'AGENT' | 'MCP' | 'AGENT_MCP'
const USER_TYPE_OPTIONS: Array<{ value: Exclude<UserTypeFilter, ''>; label: string }> = [
  { value: 'AGENT', label: 'Agent 用户' },
  { value: 'MCP', label: 'MCP 用户' },
  { value: 'AGENT_MCP', label: 'Agent + MCP 用户' }
]
const filter = reactive<{
  userKind: UserKindValue
  keyword: string
  expiryStatus: UserExpiryStatus | ''
  dldRegistered: '' | 'registered' | 'unregistered'
  userType: UserTypeFilter
  dateRange: string[]
}>({
  // v57 对齐线上正式版：用户类型默认「有维 AI 用户」(normal)，可切换内部人员 / 全部
  userKind: 'normal',
  keyword: '',
  expiryStatus: '',
  dldRegistered: '',
  userType: '',
  dateRange: []
})

async function fetcher(query: { page: number; pageSize: number } & Record<string, unknown>) {
  return listUsers(query as UserQuery)
}

function handleSearch() {
  tableRef.value?.search({
    userKind: filter.userKind,
    keyword: filter.keyword.trim(),
    expiryStatus: filter.expiryStatus,
    dldRegistered: filter.dldRegistered,
    userType: filter.userType,
    start: filter.dateRange?.[0] ?? '',
    end: filter.dateRange?.[1] ?? ''
  })
}

function handleReset() {
  filter.userKind = 'normal'
  filter.keyword = ''
  filter.expiryStatus = ''
  filter.dldRegistered = ''
  filter.userType = ''
  filter.dateRange = []
  handleSearch()
}

// -------------------------------------------------- 详情抽屉
const detailVisible = ref(false)
const detailUserId = ref<number | null>(null)

function openDetail(row: UserItem) {
  detailUserId.value = row.id
  detailVisible.value = true
}

async function editWechatNickname(row: UserItem) {
  let value: string
  try {
    const result = await ElMessageBox.prompt('请输入新的微信昵称（1-64 个字符）', '编辑微信昵称', {
      inputValue: row.wechatNickname,
      inputValidator: (input) => !!input?.trim() && input.trim().length <= 64 || '微信昵称须为 1-64 个字符',
      confirmButtonText: '保存',
      cancelButtonText: '取消'
    })
    value = result.value.trim()
  } catch {
    return
  }
  if (value === row.wechatNickname) return
  await updateUserWechatNickname(row.id, value)
  ElMessage.success('微信昵称已更新')
  tableRef.value?.refresh()
}

/** v56 能力类型列行内下拉：人工指定优先于消耗明细自动判定，保存后若正在按类型筛选则刷新列表保持口径一致 */
async function changeUserType(row: UserItem, value: UserTypeFilter) {
  const next: UserTypeFilter = value || ''
  if ((row.userType || '') === next) return
  const prev = row.userType
  row.userType = next
  try {
    await updateUserType(row.id, next)
    row.userTypeManual = true
    const label = USER_TYPE_OPTIONS.find((o) => o.value === next)?.label
    ElMessage.success(next ? `已将能力类型设为「${label}」` : '已将能力类型设为未设置')
    if (filter.userType) tableRef.value?.refresh()
  } catch {
    row.userType = prev
    ElMessage.error('能力类型保存失败，请重试')
  }
}

// -------------------------------------------------- v57 所属微信号（行内多选下拉，对齐线上正式版）
const ownerVisible = reactive<Record<number, boolean>>({})
const ownerDraft = reactive<{ rowId: number | null; values: string[] }>({ rowId: null, values: [] })
const ownerSavingId = ref<number | null>(null)

/** 解析逗号分隔的所属微信号（兼容中英文逗号，去重） */
function ownerList(row: UserItem): string[] {
  return [...new Set((row.wechatOwner || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean))]
}

/** 弹层选项 = 固定 7 项 ∪ 当前已选值（保留历史未知值，须先取消勾选才能保存） */
function ownerOptionsOf(row: UserItem): string[] {
  return [...new Set<string>([...WECHAT_OWNER_OPTIONS, ...ownerList(row)])]
}

function onOwnerShow(row: UserItem) {
  ownerDraft.rowId = row.id
  ownerDraft.values = [...ownerList(row)]
}

/** 是否存在不在固定选项内的历史值（线上口径：须取消勾选旧归属后才允许保存） */
function ownerHasUnknown(): boolean {
  const allowed: readonly string[] = WECHAT_OWNER_OPTIONS
  return ownerDraft.values.some((v) => !allowed.includes(v))
}

function ownerDirty(row: UserItem): boolean {
  if (ownerDraft.rowId !== row.id) return false
  const cur = ownerList(row)
  return ownerDraft.values.length !== cur.length || ownerDraft.values.some((v) => !cur.includes(v))
}

function ownerCanSave(row: UserItem): boolean {
  return ownerSavingId.value === null && ownerDirty(row) && !ownerHasUnknown()
}

async function saveOwner(row: UserItem) {
  if (!ownerCanSave(row)) return
  const allowed: readonly string[] = WECHAT_OWNER_OPTIONS
  const next = allowed.filter((o) => ownerDraft.values.includes(o)).join(',') || null
  const prev = row.wechatOwner ?? null
  if (next === prev) {
    ownerVisible[row.id] = false
    return
  }
  ownerSavingId.value = row.id
  try {
    await updateUserWechatOwner(row.id, next)
    row.wechatOwner = next
    ownerVisible[row.id] = false
    ElMessage.success('所属微信号已更新')
    tableRef.value?.refresh()
  } catch {
    ElMessage.error('所属微信号保存失败，请重试')
  } finally {
    ownerSavingId.value = null
  }
}

// -------------------------------------------------- v57 运营平台（行内编辑，对齐线上正式版）
const platformInputRef = ref<{ focus: () => void } | null>(null)
/** 表格行内 ref 用函数式绑定：仅编辑行会挂载输入框，避免 v-for 下字符串 ref 变成数组 */
function setPlatformInput(el: unknown) {
  platformInputRef.value = (el as { focus: () => void } | null) ?? null
}
const platformEdit = reactive<{ id: number | null; value: string; saving: boolean; error: string }>({
  id: null,
  value: '',
  saving: false,
  error: ''
})

function startPlatformEdit(row: UserItem) {
  platformEdit.id = row.id
  platformEdit.value = row.operatingPlatform || ''
  platformEdit.error = ''
  nextTick(() => platformInputRef.value?.focus())
}

function cancelPlatformEdit() {
  platformEdit.id = null
  platformEdit.value = ''
  platformEdit.error = ''
}

async function savePlatform(row: UserItem) {
  if (platformEdit.id !== row.id || platformEdit.saving) return
  const next = platformEdit.value.trim() || null
  if (next && next.length > 100) {
    platformEdit.error = '运营平台最多 100 个字符'
    return
  }
  if (next === (row.operatingPlatform ?? null)) {
    cancelPlatformEdit()
    return
  }
  platformEdit.saving = true
  platformEdit.error = ''
  try {
    await updateUserOperatingPlatform(row.id, next)
    row.operatingPlatform = next
    cancelPlatformEdit()
    ElMessage.success('运营平台已更新')
    tableRef.value?.refresh()
  } catch {
    platformEdit.error = '运营平台保存失败，请重试'
  } finally {
    platformEdit.saving = false
  }
}

// -------------------------------------------------- v57 使用（对齐线上正式版）
/** 「使用」按钮：以前台身份免密进入该用户工作台；mock 演示仅提示（与对话管理页「使用」一致） */
function useAsUser(row: UserItem) {
  const name = row.wechatNickname && row.wechatNickname !== '--' ? row.wechatNickname : row.phone
  ElMessage.info(`演示环境：将以 ${name} 的身份进入有维 AI 前台工作台（线上版为真实免密跳转）`)
}

/** v50 到期状态：统一走 USER_EXPIRY_STATUS，与订单页「到期状态」同一套文案与配色 */
function expiryOf(row: UserWithMembership) {
  const status = (row.membership?.status ?? 'UNKNOWN') as string
  return { status, ...(USER_EXPIRY_STATUS[status] ?? USER_EXPIRY_STATUS.UNKNOWN) }
}

/** 只有有效 / 已到期才展示具体到期日期，无会员与未知不编造日期 */
function hasDate(status: string): boolean {
  return status === 'ACTIVE' || status === 'EXPIRED'
}

/** v55 双平台注册比对：该有维AI手机号是否在店雷达注册过，双向口径同一字段 */
function dldOf(row: UserWithMembership): 'registered' | 'unregistered' {
  return row.dldRegisteredAt ? 'registered' : 'unregistered'
}
</script>

<template>
  <div class="page">
    <div class="page-card">
      <ProTable ref="tableRef" :fetcher="fetcher">
        <template #filter>
          <el-form inline @submit.prevent>
            <el-form-item label="用户类型">
              <el-select v-model="filter.userKind" style="width: 132px" @change="handleSearch">
                <el-option v-for="item in USER_KIND_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="关键词">
              <el-input
                v-model="filter.keyword"
                placeholder="手机 / 微信昵称 / ID"
                clearable
                style="width: 190px"
                @keyup.enter="handleSearch"
                @clear="handleSearch"
              />
            </el-form-item>
            <el-form-item label="能力类型">
              <el-select v-model="filter.userType" clearable placeholder="全部" style="width: 150px" @change="handleSearch">
                <el-option v-for="item in USER_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="到期状态">
              <el-select v-model="filter.expiryStatus" clearable placeholder="全部" style="width: 124px" @change="handleSearch">
                <el-option v-for="item in USER_EXPIRY_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="店雷达注册">
              <el-select v-model="filter.dldRegistered" clearable placeholder="全部" style="width: 136px" @change="handleSearch">
                <el-option v-for="item in DLD_REGISTERED_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="注册时间">
              <el-date-picker
                v-model="filter.dateRange"
                type="daterange"
                value-format="YYYY-MM-DD"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 250px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </template>

        <el-table-column prop="phone" label="手机号" min-width="168">
          <template #default="{ row }">
            <span>{{ row.phone || '--' }}</span>
            <el-tag v-if="row.userKind === 'internal'" size="small" type="warning" class="internal-tag" disable-transitions>内部</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="wechatNickname" label="微信昵称" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <span>{{ row.wechatNickname || '—' }}</span>
            <el-button v-perm="'user:nickname'" link type="primary" aria-label="编辑微信昵称" title="编辑微信昵称" style="margin-left: 6px" @click="editWechatNickname(row)">
              <el-icon><EditPen /></el-icon>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="所属微信号" width="150">
          <template #default="{ row }">
            <el-popover
              v-if="canEditProfile"
              :visible="!!ownerVisible[row.id]"
              trigger="click"
              placement="bottom-start"
              :width="200"
              :disabled="ownerSavingId !== null"
              @update:visible="(v: boolean) => (ownerVisible[row.id] = v)"
              @show="onOwnerShow(row)"
            >
              <template #reference>
                <button
                  type="button"
                  class="wo-select"
                  :disabled="ownerSavingId !== null"
                  :aria-label="`编辑 ${row.phone} 的所属微信号`"
                  :title="ownerList(row).join('、') || undefined"
                >
                  <span class="wo-text">{{ ownerList(row).join('、') || '请选择' }}</span>
                  <el-icon class="wo-arrow"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="wo-options">
                <el-checkbox-group v-model="ownerDraft.values" class="wo-checks">
                  <el-checkbox v-for="opt in ownerOptionsOf(row)" :key="opt" :value="opt" :disabled="ownerSavingId !== null">{{ opt }}</el-checkbox>
                </el-checkbox-group>
              </div>
              <p v-if="ownerHasUnknown() && ownerDirty(row)" class="wo-help">请取消勾选旧归属后保存</p>
              <div class="wo-actions">
                <el-button size="small" @click="ownerVisible[row.id] = false">取消</el-button>
                <el-button size="small" type="primary" :disabled="!ownerCanSave(row)" @click="saveOwner(row)">保存</el-button>
              </div>
            </el-popover>
            <span v-else class="wo-readonly">{{ ownerList(row).join('、') || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="planName" label="套餐" width="100">
          <template #default="{ row }">{{ row.planName || '-' }}</template>
        </el-table-column>
        <el-table-column label="能力类型" width="190" align="center">
          <template #default="{ row }">
            <el-select
              :model-value="row.userType || ''"
              size="small"
              class="ut-select"
              :class="`ut-${row.userType || 'NONE'}`"
              placeholder="未设置"
              :title="row.userTypeManual ? '已人工指定（可在下拉中修改）' : '默认按消耗明细自动判定，可在下拉中人工指定'"
              @change="(value: UserTypeFilter) => changeUserType(row, value)"
            >
              <el-option label="未设置" value="" />
              <el-option v-for="item in USER_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="chatCount" label="对话数" width="90" sortable="custom" />
        <el-table-column prop="registeredAt" label="注册时间" width="170" sortable="custom">
          <template #default="{ row }">{{ formatDateTime(row.registeredAt) }}</template>
        </el-table-column>
        <el-table-column label="店雷达注册" width="110" align="center">
          <template #default="{ row }">
            <el-tooltip
              :content="row.dldRegisteredAt ? `店雷达注册于 ${formatDateTime(row.dldRegisteredAt)}` : '该手机号未在店雷达注册'"
              placement="top"
            >
              <el-tag size="small" :type="DLD_REGISTERED_STATUS[dldOf(row)].type" disable-transitions>
                {{ DLD_REGISTERED_STATUS[dldOf(row)].label }}
              </el-tag>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="运营平台" width="210">
          <template #default="{ row }">
            <div v-if="platformEdit.id === row.id" class="op-edit">
              <el-input
                :ref="setPlatformInput"
                v-model="platformEdit.value"
                size="small"
                maxlength="100"
                aria-label="运营平台"
                :disabled="platformEdit.saving"
                class="op-input"
                @keydown.enter.prevent="savePlatform(row)"
                @keydown.esc="cancelPlatformEdit"
              />
              <div class="op-actions">
                <el-button size="small" type="primary" :disabled="platformEdit.saving" @click="savePlatform(row)">保存</el-button>
                <el-button size="small" :disabled="platformEdit.saving" @click="cancelPlatformEdit">取消</el-button>
              </div>
              <small v-if="platformEdit.error" class="op-error" role="alert">{{ platformEdit.error }}</small>
            </div>
            <div v-else class="op-view">
              <span class="op-text" :title="row.operatingPlatform || undefined">{{ row.operatingPlatform || '—' }}</span>
              <el-button
                v-if="canEditProfile"
                link
                type="primary"
                aria-label="编辑运营平台"
                title="编辑运营平台"
                class="op-edit-btn"
                @click="startPlatformEdit(row)"
              >
                <el-icon><EditPen /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="到期状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="expiryOf(row).type" disable-transitions>{{ expiryOf(row).label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="expireAt" label="到期时间" width="170" sortable="custom">
          <template #default="{ row }">{{ hasDate(expiryOf(row).status) ? formatMembership(row.membership).time : '—' }}</template>
        </el-table-column>
        <el-table-column prop="lastLoginAt" label="最后登录时间" width="170" sortable="custom">
          <template #default="{ row }">{{ formatDateTime(row.lastLoginAt) }}</template>
        </el-table-column>
        <el-table-column prop="region" label="客户地区" min-width="110">
          <template #default="{ row }">{{ row.region || '--' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button link type="primary" title="在前台以该用户身份进入工作台（演示）" @click="useAsUser(row)">使用</el-button>
              <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            </div>
          </template>
        </el-table-column>
      </ProTable>
    </div>

    <UserDetailDrawer v-model="detailVisible" :user-id="detailUserId" @changed="tableRef?.refresh()" />
  </div>
</template>

<style scoped>
/* v56 能力类型行内下拉：按当前值着色（与筛选栏下拉、未设置灰字同一视觉语言），选中文本加粗便于扫读 */
.ut-select {
  width: 160px;
}
.ut-select :deep(.el-select__wrapper) {
  padding-left: 10px;
  padding-right: 6px;
}
.ut-select :deep(.el-select__selected-item) {
  font-weight: 500;
}
.ut-AGENT :deep(.el-select__selected-item) {
  color: #1f7a4d;
}
.ut-MCP :deep(.el-select__selected-item) {
  color: #a86500;
}
.ut-AGENT_MCP :deep(.el-select__selected-item) {
  color: #1d5fc4;
}
.ut-NONE :deep(.el-select__selected-item) {
  color: #a8abb2;
  font-weight: 400;
}

/* v57 手机号旁「内部」标签（对齐线上正式版） */
.internal-tag {
  margin-left: 6px;
  padding: 0 6px;
}

/* v57 所属微信号行内多选下拉（对齐线上正式版） */
.wo-select {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  height: 28px;
  padding: 0 8px 0 10px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
  color: var(--el-text-color-regular);
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.15s;
}
.wo-select:hover:not(:disabled) {
  border-color: var(--el-color-primary);
}
.wo-select:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.wo-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wo-arrow {
  flex: none;
  font-size: 12px;
  color: var(--el-text-color-placeholder);
}
.wo-readonly {
  color: var(--el-text-color-regular);
}
.wo-options {
  max-height: 220px;
  overflow-y: auto;
}
.wo-checks {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.wo-checks :deep(.el-checkbox) {
  height: 28px;
  margin-right: 0;
}
.wo-help {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--el-color-warning);
}
.wo-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

/* v57 运营平台行内编辑（对齐线上正式版） */
.op-view,
.op-edit {
  display: flex;
  align-items: center;
  gap: 4px;
}
.op-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--el-text-color-regular);
}
.op-edit-btn {
  flex: none;
  padding: 0;
  height: auto;
}
.op-edit {
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}
.op-input {
  width: 100%;
}
.op-actions {
  display: flex;
  gap: 6px;
}
.op-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}
.op-error {
  color: var(--el-color-danger);
  font-size: 12px;
  line-height: 1.2;
}
</style>
