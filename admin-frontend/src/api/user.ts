import { get, put } from './request'
import type { EntitlementPayload, MembershipInfo, PageData, UserDetail, UserExpiryStatus, UserItem, UserQuery } from './types'

/** 到期状态由服务端显式返回；旧接口缺失时展示未知，不以空日期推断终身。 */
export type UserWithMembership = UserItem & { membership?: MembershipInfo; expiryStatus?: UserExpiryStatus }
export type UserDetailWithMembership = Omit<UserDetail, 'plan'> & {
  membership?: MembershipInfo
  plan: UserDetail['plan'] & { membership?: MembershipInfo; expiryStatus?: UserExpiryStatus }
}

export function listUsers(params: UserQuery): Promise<PageData<UserWithMembership>> {
  return get<PageData<UserWithMembership>>('/users', params)
}

export function getUserDetail(id: number): Promise<UserDetailWithMembership> {
  return get<UserDetailWithMembership>(`/users/${id}`)
}

// v50：封禁/解封（PUT /users/{id}/status）随封禁功能下线一并移除。

export function updateUserEntitlements(id: number, items: EntitlementPayload[]): Promise<null> {
  return put<null>(`/users/${id}/entitlements`, items)
}

/** 行内编辑微信昵称（PUT /users/{id}/wechat-nickname，同手机号账号同步更新，需 user:nickname 权限） */
export function updateUserWechatNickname(id: number, wechatNickname: string): Promise<null> {
  return put<null>(`/users/${id}/wechat-nickname`, { wechatNickname })
}

/** v58 使用方向行内下拉人工指定（v56 能力类型更名；PUT /users/{id}/user-type；空字符串 = 设为未设置，需 user:nickname 权限） */
export type UserTypeValue = '' | 'AGENT' | 'MCP' | 'AGENT_MCP'
export function updateUserType(id: number, userType: UserTypeValue): Promise<null> {
  return put<null>(`/users/${id}/user-type`, { userType })
}

/** v57 行内多选所属微信号（PUT /users/{id}/wechat-owner；null = 清空为未选择，需 user:nickname 权限） */
export function updateUserWechatOwner(id: number, wechatOwner: string | null): Promise<null> {
  return put<null>(`/users/${id}/wechat-owner`, { wechatOwner })
}

/** v57 行内编辑运营平台（PUT /users/{id}/operating-platform；null = 清空为未填写，需 user:nickname 权限） */
export function updateUserOperatingPlatform(id: number, operatingPlatform: string | null): Promise<null> {
  return put<null>(`/users/${id}/operating-platform`, { operatingPlatform })
}
