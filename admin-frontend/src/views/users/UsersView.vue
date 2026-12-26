<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { EditPen } from '@element-plus/icons-vue'

import ProTable from '@/components/ProTable.vue'
import { listUsers, updateUserType, updateUserWechatNickname } from '@/api/user'
import type { ProTableHandle, UserExpiryStatus, UserItem, UserQuery } from '@/api/types'
import type { UserWithMembership } from '@/api/user'
import { DLD_REGISTERED_OPTIONS, DLD_REGISTERED_STATUS, USER_EXPIRY_STATUS, USER_EXPIRY_STATUS_OPTIONS } from '@/constants'
import { formatDateTime, formatMembership } from '@/utils/format'
import UserDetailDrawer from './UserDetailDrawer.vue'

const tableRef = ref<ProTableHandle | null>(null)

type UserTypeFilter = '' | 'AGENT' | 'MCP' | 'AGENT_MCP'
const USER_TYPE_OPTIONS: Array<{ value: Exclude<UserTypeFilter, ''>; label: string }> = [
  { value: 'AGENT', label: 'Agent 用户' },
  { value: 'MCP', label: 'MCP 用户' },
  { value: 'AGENT_MCP', label: 'Agent + MCP 用户' }
]
const filter = reactive<{ keyword: string; expiryStatus: UserExpiryStatus | ''; dldRegistered: '' | 'registered' | 'unregistered'; userType: UserTypeFilter; dateRange: string[] }>({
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
    keyword: filter.keyword.trim(),
    expiryStatus: filter.expiryStatus,
    dldRegistered: filter.dldRegistered,
    userType: filter.userType,
    start: filter.dateRange?.[0] ?? '',
    end: filter.dateRange?.[1] ?? ''
  })
}

function handleReset() {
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

/** v56 用户类型列行内下拉：人工指定优先于消耗明细自动判定，保存后若正在按类型筛选则刷新列表保持口径一致 */
async function changeUserType(row: UserItem, value: UserTypeFilter) {
  const next: UserTypeFilter = value || ''
  if ((row.userType || '') === next) return
  const prev = row.userType
  row.userType = next
  try {
    await updateUserType(row.id, next)
    row.userTypeManual = true
    const label = USER_TYPE_OPTIONS.find((o) => o.value === next)?.label
    ElMessage.success(next ? `已将用户类型设为「${label}」` : '已将用户类型设为未设置')
    if (filter.userType) tableRef.value?.refresh()
  } catch {
    row.userType = prev
    ElMessage.error('用户类型保存失败，请重试')
  }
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
            <el-form-item label="关键词">
              <el-input
                v-model="filter.keyword"
                placeholder="手机 / 邮箱 / 昵称 / ID"
                clearable
                style="width: 210px"
                @keyup.enter="handleSearch"
                @clear="handleSearch"
              />
            </el-form-item>
            <el-form-item label="用户类型">
              <el-select v-model="filter.userType" clearable placeholder="请选择" style="width: 172px" @change="handleSearch">
                <el-option v-for="item in USER_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="到期状态">
              <el-select v-model="filter.expiryStatus" clearable placeholder="全部" style="width: 140px" @change="handleSearch">
                <el-option v-for="item in USER_EXPIRY_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="店雷达注册">
              <el-select v-model="filter.dldRegistered" clearable placeholder="全部" style="width: 150px" @change="handleSearch">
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
                style="width: 260px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </template>

        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column prop="wechatNickname" label="微信昵称" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span>{{ row.wechatNickname || '—' }}</span>
            <el-button v-perm="'user:nickname'" link type="primary" aria-label="编辑微信昵称" title="编辑微信昵称" style="margin-left: 6px" @click="editWechatNickname(row)">
              <el-icon><EditPen /></el-icon>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="planName" label="套餐" width="100">
          <template #default="{ row }">{{ row.planName || '-' }}</template>
        </el-table-column>
        <el-table-column label="用户类型" width="190" align="center">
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
        <el-table-column prop="region" label="客户地区" min-width="110" />
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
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
/* v56 用户类型行内下拉：按当前值着色（与筛选栏下拉、未设置灰字同一视觉语言），选中文本加粗便于扫读 */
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
</style>
