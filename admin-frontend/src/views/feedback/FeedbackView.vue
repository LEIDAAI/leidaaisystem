<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

import ProTable from '@/components/ProTable.vue'
import StatusTag from '@/components/StatusTag.vue'
import { deleteFeedback, handleFeedback, listFeedbacks } from '@/api/feedback'
import type { FeedbackItem, FeedbackQuery, ProTableHandle } from '@/api/types'
import { USAGE_DIRECTION_OPTIONS, USAGE_DIRECTION_LABELS, USAGE_DIRECTION_TAGS, type UsageDirection } from '@/constants'
import { beijingTime as formatDateTime } from '@/utils/chat-time'
import { useAuthStore } from '@/stores/auth'
import { confirmAction, feedbackImageSrc } from '@/utils/feedback'
import FeedbackDetailDrawer from './FeedbackDetailDrawer.vue'

const auth = useAuthStore()
const tableRef = ref<ProTableHandle | null>(null)

const filter = reactive<{ keyword: string; status: string; usageDirection: string; dateRange: string[] }>({
  keyword: '',
  status: '',
  usageDirection: '',
  dateRange: []
})

async function fetcher(query: { page: number; pageSize: number } & Record<string, unknown>) {
  return listFeedbacks(query as FeedbackQuery)
}

function buildQuery(): Record<string, unknown> {
  return {
    keyword: filter.keyword.trim(),
    status: filter.status,
    usageDirection: filter.usageDirection,
    start: filter.dateRange?.[0] ?? '',
    end: filter.dateRange?.[1] ?? ''
  }
}

function handleSearch() {
  tableRef.value?.search(buildQuery())
}

function handleReset() {
  filter.keyword = ''
  filter.status = ''
  filter.usageDirection = ''
  filter.dateRange = []
  handleSearch()
}

// -------------------------------------------------- 详情抽屉
const detailVisible = ref(false)
const detailFeedbackId = ref<number | null>(null)

function openDetail(row: FeedbackItem) {
  detailFeedbackId.value = row.id
  detailVisible.value = true
}

// -------------------------------------------------- 处理反馈（采纳 / 驳回）
const handleVisible = ref(false)
const handleSubmitting = ref(false)
const handleTarget = ref<FeedbackItem | null>(null)
const handleForm = reactive<{ status: 'ADOPTED' | 'REJECTED'; rewardPoints: number; handleRemark: string }>({
  status: 'ADOPTED',
  rewardPoints: 200,
  handleRemark: ''
})

function openHandle(row: FeedbackItem) {
  if (handleSubmitting.value || !auth.hasPerm('feedback:manage') || row.status !== 'PENDING') return
  handleTarget.value = row
  handleForm.status = 'ADOPTED'
  handleForm.rewardPoints = 200
  handleForm.handleRemark = ''
  handleVisible.value = true
}

async function submitHandle() {
  const target = handleTarget.value
  if (!target || handleSubmitting.value || !auth.hasPerm('feedback:manage')) return
  const payload = {
    status: handleForm.status,
    rewardPoints: handleForm.status === 'ADOPTED' ? handleForm.rewardPoints : 0,
    handleRemark: handleForm.handleRemark.trim()
  }
  if (payload.status === 'ADOPTED' && !payload.handleRemark) {
    ElMessage.warning('采纳反馈须填写处理说明；有奖励时请说明运营特批原因')
    return
  }
  if (!Number.isSafeInteger(payload.rewardPoints) || payload.rewardPoints < 0) {
    ElMessage.warning('奖励积分须为非负安全整数')
    return
  }
  handleSubmitting.value = true
  try {
    const actionLabel = payload.status === 'ADOPTED' ? `采纳并运营特批奖励 ${payload.rewardPoints} 积分` : '驳回'
    const confirmed = await confirmAction(`确认${actionLabel}反馈 ${target.fbNo}？处理说明将作为特批原因留审计。`, '反馈处理确认')
    if (!confirmed || !auth.hasPerm('feedback:manage')) return
    await handleFeedback(target.id, {
      ...payload,
      handleRemark: payload.rewardPoints > 0 ? `【反馈奖励：运营特批积分，非购买赠分】${payload.handleRemark}` : payload.handleRemark
    })
    ElMessage.success('处理成功')
    handleVisible.value = false
    tableRef.value?.refresh()
  } catch {
    // 请求层统一展示接口错误；保留表单供重试。
  } finally {
    handleSubmitting.value = false
  }
}

// -------------------------------------------------- 删除反馈
async function handleDelete(row: FeedbackItem) {
  const confirmed = await confirmAction(`确认删除反馈 ${row.fbNo}？删除后不可恢复`, '删除确认')
  if (!confirmed) return
  await deleteFeedback(row.id)
  ElMessage.success('删除成功')
  tableRef.value?.refresh()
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
                placeholder="编号 / 微信昵称 / 反馈内容"
                clearable
                style="width: 220px"
                @keyup.enter="handleSearch"
                @clear="handleSearch"
              />
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="filter.status" style="width: 120px" @change="handleSearch">
                <el-option label="全部" value="" />
                <el-option label="待处理" value="PENDING" />
                <el-option label="已采纳" value="ADOPTED" />
                <el-option label="未采纳" value="REJECTED" />
              </el-select>
            </el-form-item>
            <!-- v58 使用方向：反馈人是冲着 Agent（专家/技能对话）还是只用 MCP（工具接入），便于按产品线分流处理 -->
            <el-form-item label="使用方向">
              <el-select v-model="filter.usageDirection" clearable placeholder="全部" style="width: 150px" @change="handleSearch">
                <el-option v-for="o in USAGE_DIRECTION_OPTIONS" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="提交时间">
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

        <el-table-column prop="fbNo" label="编号" min-width="150" />
        <el-table-column label="用户" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">
            <span>{{ row.wechatNickname || '-' }}</span>
            <span class="muted" style="margin-left: 6px">ID: {{ row.userId }}</span>
          </template>
        </el-table-column>
        <!-- v58 使用方向：反馈人使用取向，便于按 Agent / MCP 产品线分流处理 -->
        <el-table-column label="使用方向" width="152" align="center">
          <template #default="{ row }">
            <el-tag
              v-if="row.usageDirection"
              :type="USAGE_DIRECTION_TAGS[row.usageDirection as UsageDirection].type"
              size="small"
              disable-transitions
              :title="USAGE_DIRECTION_TAGS[row.usageDirection as UsageDirection].tip"
            >{{ USAGE_DIRECTION_LABELS[row.usageDirection as UsageDirection] }}</el-tag>
            <span v-else class="muted" title="暂无 Agent / MCP 使用记录">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="反馈内容" min-width="240" show-overflow-tooltip />
        <el-table-column label="引用对话" width="90" align="center">
          <template #default="{ row }">
            <span v-if="row.chatRefs.length">{{ row.chatRefs.length }} 条</span>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="附图" width="150">
          <template #default="{ row }">
            <div v-if="row.images.length" class="img-thumbs">
              <el-image
                v-for="(img, i) in row.images.slice(0, 3)"
                :key="img"
                class="img-thumb"
                :src="feedbackImageSrc(img)"
                :preview-src-list="row.images.map(feedbackImageSrc)"
                :initial-index="i"
                :z-index="3000"
                fit="cover"
                preview-teleported
                hide-on-click-modal
              />
              <span v-if="row.images.length > 3" class="muted">+{{ row.images.length - 3 }}</span>
            </div>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <StatusTag kind="feedback" :value="row.status" />
          </template>
        </el-table-column>
        <el-table-column label="奖励积分" width="90" align="center">
          <template #default="{ row }">{{ row.rewardPoints > 0 ? row.rewardPoints : '-' }}</template>
        </el-table-column>
        <el-table-column label="提交时间" width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              <el-button v-perm="'feedback:manage'" link type="success" :disabled="row.status !== 'PENDING'" @click="openHandle(row)">
                处理
              </el-button>
              <el-button v-perm="'feedback:manage'" link type="danger" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </ProTable>
    </div>

    <FeedbackDetailDrawer v-model="detailVisible" :feedback-id="detailFeedbackId" />

    <el-dialog v-model="handleVisible" title="处理反馈" width="500px" :close-on-click-modal="!handleSubmitting" :close-on-press-escape="!handleSubmitting" :show-close="!handleSubmitting">
      <el-alert title="反馈奖励为独立运营特批积分，不属于常规购买赠分。仅反馈管理权限可处理，必须说明特批原因并留审计。" type="info" :closable="false" style="margin-bottom:16px" />
      <el-form label-width="90px" :disabled="handleSubmitting" @submit.prevent>
        <el-form-item label="编号">
          <span>{{ handleTarget?.fbNo }}</span>
        </el-form-item>
        <el-form-item label="处理结果" required>
          <el-radio-group v-model="handleForm.status">
            <el-radio-button value="ADOPTED">采纳</el-radio-button>
            <el-radio-button value="REJECTED">驳回</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="handleForm.status === 'ADOPTED'" label="奖励积分" required>
          <el-input-number v-model="handleForm.rewardPoints" :min="0" :max="Number.MAX_SAFE_INTEGER" :precision="0" :step="100" style="width: 180px" />
          <span class="muted" style="margin-left: 12px">运营特批奖励，非购买赠分</span>
        </el-form-item>
        <el-form-item label="处理说明" :required="handleForm.status === 'ADOPTED'">
          <el-input
            v-model="handleForm.handleRemark"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            :placeholder="handleForm.status === 'ADOPTED' ? '请输入处理说明 / 运营特批奖励原因（采纳必填）' : '驳回原因（选填）'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="handleSubmitting" @click="handleVisible = false">取消</el-button>
        <el-button type="primary" :loading="handleSubmitting" @click="submitHandle">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.img-thumbs {
  display: flex;
  align-items: center;
  gap: 4px;
}

.img-thumb {
  width: 44px;
  height: 32px;
  border-radius: 4px;
  flex-shrink: 0;
  cursor: pointer;
}
</style>
