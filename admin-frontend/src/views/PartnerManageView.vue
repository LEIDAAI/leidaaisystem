<template>
  <div class="wb-page wb-agent wb-partner">
    <div class="sub-head">
      <p class="page-desc">维护前台「生态合作」页（<b>/partner</b>）的展示内容：<b>合作商目录</b>（分组 + 合作商卡片，支持新增 / 编辑 / 停用 / 删除）与<b>合作介绍</b>（合作方向 / 合作流程 / 开放合作对象 / 覆盖平台 / 商务联系方式）。前台按分组顺序与组内排序展示，停用的分组 / 合作商 / 合作方向不在前台出现。</p>
      <span class="demo-tag">演示数据 · 对齐前台 /partner 页面</span>
    </div>

    <div class="ag-subtabs">
      <button class="ag-subtab" :class="{ active: ptTab === 'dir' }" @click="ptTab = 'dir'">合作商目录<span class="t-cnt">{{ partners.length }} 家</span></button>
      <button class="ag-subtab" :class="{ active: ptTab === 'intro' }" @click="ptTab = 'intro'">合作介绍<span class="t-cnt">{{ directions.length }} 方向 · {{ steps.length }} 流程</span></button>
    </div>

    <!-- ===== 合作商目录 ===== -->
    <div v-show="ptTab === 'dir'">
      <div class="kpi-row pt-kpi">
        <div class="kpi"><div class="k-label">合作商总数</div><div class="k-value">{{ partners.length }}</div><div class="k-sub">覆盖 {{ groups.length }} 个分组 · 与前台目录同源</div></div>
        <div class="kpi"><div class="k-label">已启用（前台展示）</div><div class="k-value">{{ enabledCount }}</div><div class="k-sub">启用率 {{ enabledRate }}%</div></div>
        <div class="kpi"><div class="k-label">已停用（前台隐藏）</div><div class="k-value">{{ partners.length - enabledCount }}</div><div class="k-sub">停用后前台目录不展示该卡片</div></div>
        <div class="kpi"><div class="k-label">合作分组</div><div class="k-value">{{ groups.length }}</div><div class="k-sub">可新增 / 编辑 / 排序 / 删除</div></div>
      </div>

      <div class="pt-layout">
        <aside class="pt-groups">
          <div class="pt-groups-head"><span>合作分组</span><button class="pt-mini-add" @click="openGroupModal()">＋ 新增分组</button></div>
          <button class="pt-group-item" :class="{ active: filterGroup === 'all' }" @click="pickGroup('all')">
            <span class="pt-g-name">全部合作商</span><span class="pt-g-cnt">{{ partners.length }}</span>
          </button>
          <div v-for="g in sortedGroups" :key="g.id" class="pt-group-wrap">
            <button class="pt-group-item" :class="{ active: filterGroup === g.id, off: !g.enabled }" :title="g.desc" @click="pickGroup(g.id)">
              <span class="pt-g-name">{{ g.name }}<i v-if="!g.enabled" class="pt-g-off">停用</i></span><span class="pt-g-cnt">{{ groupCount(g.id) }}</span>
            </button>
            <span class="pt-g-ops">
              <button class="pt-g-op" @click.stop="openGroupModal(g)">编辑</button>
              <button class="pt-g-op danger" @click.stop="removeGroup(g)">删除</button>
            </span>
          </div>
          <p class="pt-groups-tip">点击分组筛选右侧列表；分组顺序即前台目录左侧分类顺序。</p>
        </aside>

        <section class="pt-main">
          <div class="filter-bar ag-filter pt-filter">
            <div class="f-item"><label>所属分组</label><div class="f-ctrl"><select v-model="filterGroup"><option value="all">全部分组</option><option v-for="g in sortedGroups" :key="g.id" :value="g.id">{{ g.name }}{{ g.enabled ? '' : '（已停用）' }}</option></select></div></div>
            <div class="f-item"><label>展示状态</label><div class="f-ctrl"><select v-model="filterStatus"><option value="all">全部</option><option value="on">已启用</option><option value="off">已停用</option></select></div></div>
            <div class="f-item pt-f-search"><label>搜索</label><div class="f-ctrl"><input v-model="kwInput" placeholder="合作商名称 / 简介 / 跳转链接" @keyup.enter="applySearch"></div></div>
            <span class="f-actions">
              <button class="btn btn-ghost" @click="resetFilter">重置</button>
              <button class="btn btn-primary" @click="applySearch">搜索</button>
              <button class="btn btn-ghost" @click="exportPartners">导出EXCEL</button>
              <button class="btn btn-primary" @click="openPartnerModal()">新增合作商</button>
            </span>
          </div>

          <div class="table-panel">
            <div class="table-scroll">
              <table class="dense">
                <thead><tr><th>排序</th><th>Logo</th><th>合作商名称</th><th>简介</th><th>所属分组</th><th>跳转链接</th><th>状态</th><th>更新时间</th><th class="op-col">操作</th></tr></thead>
                <tbody>
                  <tr v-for="r in pagedPartners" :key="r.id">
                    <td class="pt-sort">{{ r.sort }}</td>
                    <td>
                      <span class="pt-logo">
                        <img v-if="r.logo && !logoErr[r.id]" :src="r.logo" alt="" @error="logoErr[r.id] = true">
                        <i v-else>{{ r.name.slice(0, 1) }}</i>
                      </span>
                    </td>
                    <td class="pt-name">{{ r.name }}</td>
                    <td class="pt-desc">{{ r.desc || '—' }}</td>
                    <td><span class="pt-gtag">{{ groupName(r.groupId) }}</span></td>
                    <td class="ctime pt-href"><span v-if="r.href" class="link-a" :title="r.href">{{ r.href }}</span><span v-else class="op-none">—</span></td>
                    <td><span :class="r.enabled ? 'stt-ok' : 'stt-warn'">{{ r.enabled ? '已启用' : '已停用' }}</span></td>
                    <td class="ctime">{{ r.updatedAt }}</td>
                    <td class="op-col">
                      <button class="op-btn" @click="openPartnerModal(r)">编辑</button>
                      <button class="op-btn" :class="{ warn: r.enabled }" @click="togglePartner(r)">{{ r.enabled ? '停用' : '启用' }}</button>
                      <button class="op-btn warn" @click="removePartner(r)">删除</button>
                    </td>
                  </tr>
                  <tr v-if="!pagedPartners.length"><td colspan="9" class="pt-empty">没有符合条件的合作商，试试调整筛选条件，或点击右上角「新增合作商」添加</td></tr>
                </tbody>
              </table>
            </div>
            <div class="table-foot">
              <span class="tf-info">本页 {{ pagedPartners.length }} 条 · 共 {{ filteredPartners.length }} 家{{ filterSummary }}</span>
              <div class="pager">
                <span class="pg-total">共 {{ pageCount }} 页</span>
                <button class="pg-btn" :disabled="page === 1" title="首页" @click="goPage(1)">«</button>
                <button class="pg-btn" :disabled="page === 1" title="上一页" @click="goPage(page - 1)">‹</button>
                <template v-for="(it, i) in pageItems" :key="i">
                  <span v-if="it === '…'" class="pg-ellipsis">…</span>
                  <button v-else class="pg-num" :class="{ active: it === page }" @click="goPage(it)">{{ it }}</button>
                </template>
                <button class="pg-btn" :disabled="page === pageCount" title="下一页" @click="goPage(page + 1)">›</button>
                <button class="pg-btn" :disabled="page === pageCount" title="末页" @click="goPage(pageCount)">»</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- ===== 合作介绍 ===== -->
    <div v-show="ptTab === 'intro'">
      <div class="pt-intro-tip"><span class="fe-dot"></span>以下内容对应前台 <b>/partner?tab=intro</b>「合作介绍」页签：页头文案与商务联系 → 合作方向 → 合作流程 → 开放合作对象 → 覆盖平台；修改后前台即时生效（演示数据，仅当前会话有效）。</div>

      <div class="pt-intro-grid">
        <!-- 页头文案与商务联系 -->
        <div class="panel pt-card pt-card-contact">
          <div class="pt-card-head">
            <h3>页头文案与商务联系<small>合作介绍页签副标题 / 头图文案 / 服务时间 / 客服微信与交流群二维码</small></h3>
            <button class="btn btn-ghost pt-card-btn" @click="openContactModal">编辑</button>
          </div>
          <div class="pt-contact-body">
            <div class="pt-ct-row"><span>合作介绍副标题</span><b>{{ contact.introSub }}</b></div>
            <div class="pt-ct-row"><span>官方网站</span><b>{{ contact.site }}</b></div>
            <div class="pt-ct-row"><span>头图主标题</span><b>{{ contact.heroLead }}<em> / </em>{{ contact.heroStrong }}</b></div>
            <div class="pt-ct-row"><span>服务时间</span><b>{{ contact.serviceTime }}</b></div>
            <div class="pt-ct-row pt-ct-full"><span>头图副标题</span><b>{{ contact.heroDesc }}</b></div>
            <div class="pt-qr-row">
              <figure class="pt-qr">
                <img v-if="contact.kfQr && !kfQrErr" :src="contact.kfQr" alt="客服微信二维码" @error="kfQrErr = true">
                <span v-else class="pt-qr-ph">{{ contact.kfQr ? '二维码加载失败' : '未设置' }}</span>
                <figcaption><b>客服微信</b><span>{{ contact.kfNote || '—' }}</span></figcaption>
              </figure>
              <figure class="pt-qr">
                <img v-if="contact.groupQr && !groupQrErr" :src="contact.groupQr" alt="交流群二维码" @error="groupQrErr = true">
                <span v-else class="pt-qr-ph">{{ contact.groupQr ? '二维码加载失败' : '未设置' }}</span>
                <figcaption><b>交流群</b><span>{{ contact.groupNote || '—' }}</span></figcaption>
              </figure>
            </div>
          </div>
        </div>

        <!-- 合作方向 -->
        <div class="panel pt-card">
          <div class="pt-card-head">
            <h3>合作方向<small>共 {{ directions.length }} 类 · 停用后前台不展示</small></h3>
            <button class="btn btn-ghost pt-card-btn" @click="openDirModal()">＋ 新增方向</button>
          </div>
          <div class="pt-rows">
            <div v-for="(d, i) in directions" :key="d.id" class="pt-row" :class="{ off: !d.enabled }">
              <span class="pt-row-no">{{ pad2(i + 1) }}</span>
              <span class="pt-row-ic"><el-icon><component :is="dirIcon(d.icon)" /></el-icon></span>
              <span class="pt-row-main">
                <b>{{ d.title }}<i v-if="!d.enabled" class="pt-off-tag">停用</i></b>
                <em>{{ d.desc || '—' }}</em>
              </span>
              <span class="pt-row-ops">
                <button class="op-btn" @click="openDirModal(i)">编辑</button>
                <button class="op-btn" :class="{ warn: d.enabled }" @click="toggleDirection(i)">{{ d.enabled ? '停用' : '启用' }}</button>
                <button class="op-btn warn" @click="removeDirection(i)">删除</button>
              </span>
            </div>
            <div v-if="!directions.length" class="pt-empty">暂无合作方向，点击右上角「＋ 新增方向」添加</div>
          </div>
        </div>

        <!-- 合作流程 -->
        <div class="panel pt-card">
          <div class="pt-card-head">
            <h3>合作流程<small>共 {{ steps.length }} 步 · 步骤号按顺序自动生成</small></h3>
            <button class="btn btn-ghost pt-card-btn" @click="openStepModal()">＋ 新增步骤</button>
          </div>
          <div class="pt-rows">
            <div v-for="(s, i) in steps" :key="s.id" class="pt-row">
              <span class="pt-row-no">{{ pad2(i + 1) }}</span>
              <span class="pt-row-main">
                <b>{{ s.title }}</b>
                <em>{{ s.desc || '—' }}</em>
              </span>
              <span class="pt-row-ops">
                <button class="op-btn" @click="openStepModal(i)">编辑</button>
                <button class="op-btn" :disabled="i === 0" @click="moveStep(i, -1)">上移</button>
                <button class="op-btn" :disabled="i === steps.length - 1" @click="moveStep(i, 1)">下移</button>
                <button class="op-btn warn" @click="removeStep(i)">删除</button>
              </span>
            </div>
            <div v-if="!steps.length" class="pt-empty">暂无合作流程，点击右上角「＋ 新增步骤」添加</div>
          </div>
        </div>

        <!-- 开放合作对象 -->
        <div class="panel pt-card">
          <div class="pt-card-head">
            <h3>开放合作对象<small>头图右侧「欢迎以下伙伴咨询入驻」清单</small></h3>
            <span class="pt-card-cnt">{{ targets.length }} 项</span>
          </div>
          <div class="pt-chips">
            <span v-for="(t, i) in targets" :key="t + '-' + i" class="pt-chip">{{ t }}<button class="pt-chip-x" title="移除" @click="removeTarget(i)">×</button></span>
            <span v-if="!targets.length" class="pt-chips-empty">暂无合作对象，在下方输入框添加</span>
          </div>
          <div class="pt-chip-add">
            <input v-model="newTarget" placeholder="输入新的合作对象，如：物流服务商 / 支付机构" @keyup.enter="addTarget">
            <button class="btn btn-primary" @click="addTarget">添加</button>
          </div>
        </div>

        <!-- 覆盖平台 -->
        <div class="panel pt-card">
          <div class="pt-card-head">
            <h3>覆盖平台<small>头图右侧 logo 墙（前台当前自动读取已接入 MCP 平台目录，此处维护展示清单）</small></h3>
            <button class="btn btn-ghost pt-card-btn" @click="openPlatModal()">＋ 新增平台</button>
          </div>
          <div class="pt-plats">
            <div v-for="(p, i) in platforms" :key="p.id" class="pt-plat">
              <img v-if="p.logo && !platErr[p.id]" :src="p.logo" alt="" @error="platErr[p.id] = true">
              <i v-else>{{ p.name.slice(0, 1) }}</i>
              <span class="pt-plat-nm">{{ p.name }}</span>
              <span class="pt-plat-ops">
                <button class="op-btn" @click="openPlatModal(i)">编辑</button>
                <button class="op-btn warn" @click="removePlatform(i)">删除</button>
              </span>
            </div>
            <div v-if="!platforms.length" class="pt-empty">暂无覆盖平台，点击右上角「＋ 新增平台」添加</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 新增 / 编辑合作商弹窗 ===== -->
    <div v-if="pm.open" class="ag-modal" style="display:flex" @click.self="closePartnerModal">
      <div class="ag-modal-box" style="width:620px">
        <div class="ag-modal-head">
          <span class="tt">{{ pm.editId ? '编辑合作商' : '新增合作商' }}</span>
          <button class="drawer-close" @click="closePartnerModal">×</button>
        </div>
        <div class="ag-modal-body">
          <div class="ag-form-row">
            <div class="ag-field"><label>合作商名称<span class="req">*</span></label><input v-model="pm.name" placeholder="如：1688 / 亚马逊"></div>
            <div class="ag-field"><label>所属分组<span class="req">*</span></label><select v-model="pm.groupId"><option v-for="g in sortedGroups" :key="g.id" :value="g.id">{{ g.name }}{{ g.enabled ? '' : '（已停用）' }}</option></select></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>一句话简介</label><textarea v-model="pm.desc" rows="2" maxlength="80" placeholder="如：全球知名的B2B电子商务网上贸易平台（前台卡片展示 2 行，建议 30 字以内）"></textarea></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field">
              <label>Logo 地址</label>
              <input v-model="pm.logo" placeholder="https://…（留空时前台显示名称首字占位）">
              <div class="pt-logo-prev">
                <span class="pt-logo">
                  <img v-if="pm.logo.trim() && !pmLogoErr" :src="pm.logo.trim()" alt="" @error="pmLogoErr = true">
                  <i v-else>{{ (pm.name.trim() || '合').slice(0, 1) }}</i>
                </span>
                <span>前台卡片 Logo 预览（36 × 36，加载失败时回退名称首字）</span>
              </div>
            </div>
            <div class="ag-field"><label>跳转链接</label><input v-model="pm.href" placeholder="https://…（留空则前台卡片不可点击）"></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>组内排序</label><input v-model="pm.sort" inputmode="numeric" placeholder="留空自动排到组内末尾（数字越小越靠前）"></div>
            <div class="ag-field">
              <label>展示状态</label>
              <div class="pt-radio-row">
                <label class="pt-radio"><input v-model="pm.enabled" type="radio" :value="true"><span>启用（前台展示）</span></label>
                <label class="pt-radio"><input v-model="pm.enabled" type="radio" :value="false"><span>停用（前台隐藏）</span></label>
              </div>
            </div>
          </div>
          <div v-if="pm.tip" class="pt-form-tip">{{ pm.tip }}</div>
          <div class="ag-rules">
            <b>规则说明</b><br>
            1. 合作商名称在同一分组内不可重复；<br>
            2. 跳转链接 / Logo 地址需以 http:// 或 https:// 开头；留空时与前台一致：链接留空卡片不可点击、Logo 留空显示名称首字占位；<br>
            3. 组内排序数字越小越靠前，留空自动排到该分组末尾；<br>
            4. 停用后前台「合作商目录」不展示该卡片，可随时重新启用。
          </div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closePartnerModal">取消</button>
          <button class="btn btn-primary" @click="savePartnerModal">确定</button>
        </div>
      </div>
    </div>

    <!-- ===== 新增 / 编辑分组弹窗 ===== -->
    <div v-if="gm.open" class="ag-modal" style="display:flex" @click.self="closeGroupModal">
      <div class="ag-modal-box" style="width:540px">
        <div class="ag-modal-head">
          <span class="tt">{{ gm.editId ? '编辑合作分组' : '新增合作分组' }}</span>
          <button class="drawer-close" @click="closeGroupModal">×</button>
        </div>
        <div class="ag-modal-body">
          <div class="ag-form-row">
            <div class="ag-field"><label>分组名称<span class="req">*</span></label><input v-model="gm.name" placeholder="如：跨境物流 / 支付收款"></div>
            <div class="ag-field"><label>分组标识<span class="req">*</span></label><input v-model="gm.id" :disabled="!!gm.editId" placeholder="英文，如 logistics（创建后不可改）"></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>分组描述</label><textarea v-model="gm.desc" rows="2" placeholder="如：头程物流、海外仓与尾程派送服务商"></textarea></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>分组排序</label><input v-model="gm.sort" inputmode="numeric" placeholder="留空自动排到最后（数字越小越靠前）"></div>
            <div class="ag-field">
              <label>展示状态</label>
              <div class="pt-radio-row">
                <label class="pt-radio"><input v-model="gm.enabled" type="radio" :value="true"><span>启用（前台展示）</span></label>
                <label class="pt-radio"><input v-model="gm.enabled" type="radio" :value="false"><span>停用（前台隐藏）</span></label>
              </div>
            </div>
          </div>
          <div v-if="gm.tip" class="pt-form-tip">{{ gm.tip }}</div>
          <div class="ag-rules">
            <b>规则说明</b><br>
            1. 分组名称与分组标识均必填，标识仅可包含小写字母、数字与短横线（如 logistics），创建后不可修改；<br>
            2. 分组排序即前台目录左侧分类顺序，数字越小越靠前；<br>
            3. 分组下仍有合作商时不可删除，需先移出或删除合作商。
          </div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closeGroupModal">取消</button>
          <button class="btn btn-primary" @click="saveGroupModal">确定</button>
        </div>
      </div>
    </div>

    <!-- ===== 合作介绍 · 编辑弹窗（页头文案与商务联系 / 合作方向 / 合作流程 / 覆盖平台） ===== -->
    <div v-if="im.open" class="ag-modal" style="display:flex" @click.self="closeIntroModal">
      <div class="ag-modal-box" :style="im.kind === 'contact' ? 'width:680px' : 'width:540px'">
        <div class="ag-modal-head">
          <span class="tt">{{ introTitle }}</span>
          <button class="drawer-close" @click="closeIntroModal">×</button>
        </div>
        <div class="ag-modal-body">
          <!-- 页头文案与商务联系 -->
          <template v-if="im.kind === 'contact'">
            <div class="ag-form-row">
              <div class="ag-field"><label>合作介绍页签副标题<span class="req">*</span></label><input v-model="cf.introSub" placeholder="如：了解有维AI 的生态合作方向、入驻流程与商务联系方式。"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>头图主标题（第一行）</label><input v-model="cf.heroLead" placeholder="如：欢迎更多伙伴"></div>
              <div class="ag-field"><label>头图主标题（第二行 · 强调）</label><input v-model="cf.heroStrong" placeholder="如：咨询入驻与合作"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>头图副标题</label><textarea v-model="cf.heroDesc" rows="2" placeholder="如：欢迎更多电商平台、服务商与内容伙伴咨询入驻…"></textarea></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>服务时间<span class="req">*</span></label><input v-model="cf.serviceTime" placeholder="如：工作日 9:30–18:30"></div>
              <div class="ag-field"><label>官方网站<span class="req">*</span></label><input v-model="cf.site" placeholder="如：www.youweiai.net"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>客服微信二维码图片地址</label><input v-model="cf.kfQr" placeholder="https://…"></div>
              <div class="ag-field"><label>客服微信说明</label><input v-model="cf.kfNote" placeholder="如：扫码添加，备注「合作」"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>交流群二维码图片地址</label><input v-model="cf.groupQr" placeholder="https://…"></div>
              <div class="ag-field"><label>交流群说明</label><input v-model="cf.groupNote" placeholder="如：加入跨境卖家交流群"></div>
            </div>
            <div class="pt-qr-prev">
              <figure><img v-if="cf.kfQr.trim() && !cfKfErr" :src="cf.kfQr.trim()" alt="" @error="cfKfErr = true"><span v-else class="pt-qr-ph">{{ cf.kfQr.trim() ? '加载失败' : '未设置' }}</span><figcaption>客服微信预览</figcaption></figure>
              <figure><img v-if="cf.groupQr.trim() && !cfGroupErr" :src="cf.groupQr.trim()" alt="" @error="cfGroupErr = true"><span v-else class="pt-qr-ph">{{ cf.groupQr.trim() ? '加载失败' : '未设置' }}</span><figcaption>交流群预览</figcaption></figure>
            </div>
          </template>

          <!-- 合作方向 -->
          <template v-else-if="im.kind === 'direction'">
            <div class="ag-form-row">
              <div class="ag-field"><label>方向标题<span class="req">*</span></label><input v-model="df.title" placeholder="如：展会与活动合作"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>方向描述</label><textarea v-model="df.desc" rows="3" placeholder="一句话说明该合作方向面向的对象与合作内容"></textarea></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field">
                <label>图标</label>
                <div class="pt-icon-pick">
                  <button v-for="(it, k) in DIR_ICONS" :key="k" type="button" class="pt-icon-opt" :class="{ on: df.icon === k }" @click="df.icon = k">
                    <el-icon><component :is="it.comp" /></el-icon><span>{{ it.label }}</span>
                  </button>
                </div>
              </div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field">
                <label>展示状态</label>
                <div class="pt-radio-row">
                  <label class="pt-radio"><input v-model="df.enabled" type="radio" :value="true"><span>启用（前台展示）</span></label>
                  <label class="pt-radio"><input v-model="df.enabled" type="radio" :value="false"><span>停用（前台隐藏）</span></label>
                </div>
              </div>
            </div>
          </template>

          <!-- 合作流程 -->
          <template v-else-if="im.kind === 'step'">
            <div class="ag-form-row">
              <div class="ag-field"><label>步骤标题<span class="req">*</span></label><input v-model="sf.title" placeholder="如：方案确认"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field"><label>步骤描述</label><textarea v-model="sf.desc" rows="3" placeholder="一句话说明该步骤需要做什么"></textarea></div>
            </div>
            <div class="ag-rules">步骤号按当前顺序自动生成（01 / 02 / 03…），删除或调整顺序后自动重排。</div>
          </template>

          <!-- 覆盖平台 -->
          <template v-else-if="im.kind === 'platform'">
            <div class="ag-form-row">
              <div class="ag-field"><label>平台名称<span class="req">*</span></label><input v-model="pf.name" placeholder="如：1688 / 亚马逊"></div>
            </div>
            <div class="ag-form-row">
              <div class="ag-field">
                <label>Logo 地址</label>
                <input v-model="pf.logo" placeholder="https://…（留空时前台显示名称首字占位）">
                <div class="pt-logo-prev">
                  <span class="pt-logo">
                    <img v-if="pf.logo.trim() && !pfLogoErr" :src="pf.logo.trim()" alt="" @error="pfLogoErr = true">
                    <i v-else>{{ (pf.name.trim() || '平').slice(0, 1) }}</i>
                  </span>
                  <span>前台 logo 墙预览（24 × 24）</span>
                </div>
              </div>
            </div>
          </template>

          <div v-if="im.tip" class="pt-form-tip">{{ im.tip }}</div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closeIntroModal">取消</button>
          <button class="btn btn-primary" @click="saveIntroModal">确定</button>
        </div>
      </div>
    </div>

    <!-- ===== 轻提示 ===== -->
    <div class="track-toast" :class="{ show: !!toast }">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
/**
 * 合作管理（对齐前台 /partner「生态合作」页）：
 * - 合作商目录：左侧 7 个分组（可新增 / 编辑 / 排序 / 删除）+ 右侧合作商表（筛选 / 搜索 / 分页 / 导出EXCEL / 新增 / 编辑 / 停用启用 / 删除）；
 * - 合作介绍：页头文案与商务联系（页签副标题、头图文案、服务时间、官网、客服微信 / 交流群二维码）、合作方向（6 类）、
 *   合作流程（4 步，可上下移动）、开放合作对象（4 项）、覆盖平台（6 个），均支持新增 / 编辑 / 停用 / 删除。
 * 演示数据取自前台 PartnerPage 与 partnerDirectory.js（见 src/constants/partnerDemoData.ts），正式版接入真实合作管理接口后替换取数即可。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import type { Component } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Shop, EditPen, Link as LinkIcon, Calendar, Share, Lock } from '@element-plus/icons-vue'
import { createExcelBlob } from '@/utils/excel'
import {
  PARTNER_GROUP_SEEDS, PARTNER_SEEDS, PARTNER_DIRECTION_SEEDS, PARTNER_STEP_SEEDS,
  PARTNER_TARGET_SEEDS, PARTNER_PLATFORM_SEEDS, PARTNER_CONTACT_SEED, type PartnerContactSeed
} from '@/constants/partnerDemoData'

type PtTabKey = 'dir' | 'intro'
const ptTab = ref<PtTabKey>('dir')

const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string): void {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2600)
}
onBeforeUnmount(() => { if (toastTimer) clearTimeout(toastTimer) })

function pad2(n: number): string { return String(n).padStart(2, '0') }
function nowStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}
function stampStr(): string {
  const d = new Date()
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`
}

/* ---------- 合作商目录：分组 + 合作商演示数据（124 家 / 7 分组，取自前台 partnerDirectory.js） ---------- */
interface PtGroup { id: string; name: string; desc: string; sort: number; enabled: boolean }
interface PtPartner {
  id: number; groupId: string; name: string; desc: string; logo: string; href: string
  sort: number; enabled: boolean; updatedAt: string
}

const groups = reactive<PtGroup[]>(PARTNER_GROUP_SEEDS.map((g, i) => ({ ...g, sort: (i + 1) * 10, enabled: true })))
const partners = reactive<PtPartner[]>([])

/** 演示数据默认停用 2 家（前台目录不展示，用于演示「已停用」状态与启停切换） */
const DEFAULT_OFF = new Set(['LiliBrowser免费指纹浏览器', '锦品出海'])
let partnerSeq = 1000
function seedUpdatedAt(i: number): string {
  return `2026-12-${pad2(1 + (i % 27))} ${pad2(9 + (i % 9))}:${pad2((i * 7) % 60)}:${pad2((i * 13) % 60)}`
}
let seedIdx = 0
PARTNER_GROUP_SEEDS.forEach(g => {
  ;(PARTNER_SEEDS[g.id] || []).forEach((p, i) => {
    partners.push({
      id: ++partnerSeq, groupId: g.id, name: p.name, desc: p.desc, logo: p.logo, href: p.href,
      sort: i + 1, enabled: !DEFAULT_OFF.has(p.name), updatedAt: seedUpdatedAt(seedIdx++)
    })
  })
})

const sortedGroups = computed(() => [...groups].sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id)))
function groupName(id: string): string { return groups.find(g => g.id === id)?.name || '未分组' }
function groupCount(id: string): number { return partners.filter(p => p.groupId === id).length }
const enabledCount = computed(() => partners.filter(p => p.enabled).length)
const enabledRate = computed(() => (partners.length ? (enabledCount.value / partners.length * 100).toFixed(1) : '0.0'))

/* ---------- 合作商目录：筛选 / 分页 ---------- */
const filterGroup = ref('all')
const filterStatus = ref<'all' | 'on' | 'off'>('all')
const kwInput = ref('')
const kwApplied = ref('')
const page = ref(1)
const PAGE_SIZE = 10

const groupOrder = computed<Record<string, number>>(() => Object.fromEntries(sortedGroups.value.map((g, i) => [g.id, i])))
/** 与前台一致的展示顺序：先按分组排序，再按组内排序 */
const orderedPartners = computed(() => [...partners].sort((a, b) =>
  (groupOrder.value[a.groupId] ?? 99) - (groupOrder.value[b.groupId] ?? 99) || a.sort - b.sort || a.id - b.id))
const filteredPartners = computed(() => {
  const kw = kwApplied.value.trim().toLowerCase()
  return orderedPartners.value.filter(p => {
    if (filterGroup.value !== 'all' && p.groupId !== filterGroup.value) return false
    if (filterStatus.value === 'on' && !p.enabled) return false
    if (filterStatus.value === 'off' && p.enabled) return false
    if (kw && !`${p.name} ${p.desc} ${p.href}`.toLowerCase().includes(kw)) return false
    return true
  })
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredPartners.value.length / PAGE_SIZE)))
watch([filterGroup, filterStatus, kwApplied], () => { page.value = 1 })
watch(pageCount, n => { if (page.value > n) page.value = n })
const pagedPartners = computed(() => filteredPartners.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const pageItems = computed<(number | '…')[]>(() => {
  const n = pageCount.value
  if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1)
  const cur = page.value
  const nums = [...new Set([1, n, cur - 1, cur, cur + 1])].filter(x => x >= 1 && x <= n).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  nums.forEach((x, i) => {
    if (i && x - nums[i - 1] > 1) out.push('…')
    out.push(x)
  })
  return out
})
const filterSummary = computed(() => {
  const parts: string[] = []
  if (filterGroup.value !== 'all') parts.push(`分组：${groupName(filterGroup.value)}`)
  if (filterStatus.value !== 'all') parts.push(filterStatus.value === 'on' ? '仅已启用' : '仅已停用')
  if (kwApplied.value.trim()) parts.push(`关键词「${kwApplied.value.trim()}」`)
  return parts.length ? ` · 筛选：${parts.join(' / ')}` : ''
})
function goPage(n: number): void { page.value = Math.min(Math.max(1, n), pageCount.value) }
function pickGroup(id: string): void { filterGroup.value = id }
function applySearch(): void {
  kwApplied.value = kwInput.value.trim()
  showToast(kwApplied.value ? `已按关键词「${kwApplied.value}」筛选：共 ${filteredPartners.value.length} 家合作商` : `已刷新列表：共 ${filteredPartners.value.length} 家合作商`)
}
function resetFilter(): void {
  filterGroup.value = 'all'
  filterStatus.value = 'all'
  kwInput.value = ''
  kwApplied.value = ''
  showToast('已重置筛选条件')
}

/* ---------- 合作商目录：导出EXCEL（按当前筛选结果） ---------- */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
async function exportPartners(): Promise<void> {
  if (!filteredPartners.value.length) { ElMessage.warning('当前筛选条件下没有可导出的合作商'); return }
  const rows = filteredPartners.value.map(p => [
    groupName(p.groupId), p.sort, p.name, p.desc, p.logo, p.href, p.enabled ? '已启用' : '已停用', p.updatedAt
  ])
  const blob = await createExcelBlob('合作商目录', [
    { header: '所属分组', width: 14 }, { header: '排序', width: 8, kind: 'integer' }, { header: '合作商名称', width: 24 },
    { header: '简介', width: 42 }, { header: 'Logo 地址', width: 46 }, { header: '跳转链接', width: 42 },
    { header: '状态', width: 10 }, { header: '更新时间', width: 21, kind: 'datetime' }
  ], rows)
  const file = `合作商目录_${stampStr()}.xlsx`
  downloadBlob(blob, file)
  showToast(`已导出 ${rows.length} 家合作商：${file}`)
}

/* ---------- 合作商目录：行操作（停用 / 启用 / 删除） ---------- */
const logoErr = reactive<Record<number, boolean>>({})
function togglePartner(r: PtPartner): void {
  r.enabled = !r.enabled
  r.updatedAt = nowStr()
  showToast(r.enabled ? `已启用「${r.name}」，前台目录恢复展示` : `已停用「${r.name}」，前台目录不再展示该卡片`)
}
async function removePartner(r: PtPartner): Promise<void> {
  try {
    await ElMessageBox.confirm(`删除合作商「${r.name}」？删除后前台「${groupName(r.groupId)}」分组不再展示该卡片，且不可恢复。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  const i = partners.findIndex(p => p.id === r.id)
  if (i >= 0) partners.splice(i, 1)
  showToast(`已删除合作商「${r.name}」，前台「${groupName(r.groupId)}」分组同步移除该卡片`)
}

/* ---------- 合作商目录：新增 / 编辑合作商弹窗 ---------- */
const pm = reactive<{
  open: boolean; editId: number; groupId: string; name: string; desc: string; logo: string; href: string; sort: string; enabled: boolean; tip: string
}>({ open: false, editId: 0, groupId: '', name: '', desc: '', logo: '', href: '', sort: '', enabled: true, tip: '' })
const pmLogoErr = ref(false)
watch(() => pm.logo, () => { pmLogoErr.value = false })
watch(() => [pm.name, pm.groupId, pm.href, pm.logo, pm.sort], () => { if (pm.tip) pm.tip = '' })

function openPartnerModal(row?: PtPartner): void {
  pm.tip = ''
  pmLogoErr.value = false
  if (row) {
    pm.editId = row.id; pm.groupId = row.groupId; pm.name = row.name; pm.desc = row.desc; pm.logo = row.logo
    pm.href = row.href; pm.sort = String(row.sort); pm.enabled = row.enabled
  } else {
    // 新增：输入框默认全空（仅占位），所属分组默认带出左侧当前选中的分组
    pm.editId = 0
    pm.groupId = filterGroup.value !== 'all' ? filterGroup.value : (sortedGroups.value[0]?.id || '')
    pm.name = ''; pm.desc = ''; pm.logo = ''; pm.href = ''; pm.sort = ''; pm.enabled = true
  }
  pm.open = true
}
function closePartnerModal(): void { pm.open = false }
function savePartnerModal(): void {
  const name = pm.name.trim()
  const desc = pm.desc.trim()
  const logo = pm.logo.trim()
  const href = pm.href.trim()
  if (!name) { pm.tip = '请填写合作商名称'; return }
  if (!pm.groupId) { pm.tip = '请选择所属分组'; return }
  if (href && !/^https?:\/\//i.test(href)) { pm.tip = '跳转链接需以 http:// 或 https:// 开头（留空则前台卡片不可点击）'; return }
  if (logo && !/^https?:\/\//i.test(logo)) { pm.tip = 'Logo 地址需以 http:// 或 https:// 开头（留空则前台显示名称首字占位）'; return }
  if (partners.some(p => p.groupId === pm.groupId && p.name === name && p.id !== pm.editId)) {
    pm.tip = `「${groupName(pm.groupId)}」分组下已存在同名合作商「${name}」，请修改名称或更换分组`
    return
  }
  const sortNum = Number(pm.sort)
  const validSort = pm.sort.trim() !== '' && Number.isInteger(sortNum) && sortNum > 0
  const editing = pm.editId ? partners.find(p => p.id === pm.editId) : undefined
  if (editing) {
    editing.groupId = pm.groupId
    editing.name = name
    editing.desc = desc
    editing.logo = logo
    editing.href = href
    editing.enabled = pm.enabled
    if (validSort) editing.sort = sortNum
    editing.updatedAt = nowStr()
    logoErr[editing.id] = false
    pm.open = false
    ElMessage.success(`已保存合作商「${name}」：所属分组「${groupName(editing.groupId)}」、排序 ${editing.sort}、状态 ${editing.enabled ? '已启用' : '已停用'}`)
    return
  }
  const maxSort = Math.max(0, ...partners.filter(p => p.groupId === pm.groupId).map(p => p.sort))
  const row: PtPartner = {
    id: ++partnerSeq, groupId: pm.groupId, name, desc, logo, href,
    sort: validSort ? sortNum : maxSort + 1, enabled: pm.enabled, updatedAt: nowStr()
  }
  partners.push(row)
  logoErr[row.id] = false
  pm.open = false
  // 清掉可能遮挡新行的筛选条件，并翻到新合作商所在页
  kwInput.value = ''
  kwApplied.value = ''
  filterStatus.value = 'all'
  if (filterGroup.value !== 'all' && filterGroup.value !== row.groupId) filterGroup.value = 'all'
  void nextTick(() => {
    const idx = filteredPartners.value.findIndex(p => p.id === row.id)
    if (idx >= 0) page.value = Math.floor(idx / PAGE_SIZE) + 1
  })
  ElMessage.success(`已新增合作商「${name}」，排入「${groupName(row.groupId)}」第 ${row.sort} 位（${row.enabled ? '已启用，前台展示' : '已停用，前台不展示'}）`)
}

/* ---------- 合作商目录：新增 / 编辑分组弹窗 ---------- */
const gm = reactive<{ open: boolean; editId: string; id: string; name: string; desc: string; sort: string; enabled: boolean; tip: string }>({
  open: false, editId: '', id: '', name: '', desc: '', sort: '', enabled: true, tip: ''
})
watch(() => [gm.name, gm.id, gm.sort], () => { if (gm.tip) gm.tip = '' })
function openGroupModal(g?: PtGroup): void {
  gm.tip = ''
  if (g) {
    gm.editId = g.id; gm.id = g.id; gm.name = g.name; gm.desc = g.desc; gm.sort = String(g.sort); gm.enabled = g.enabled
  } else {
    gm.editId = ''; gm.id = ''; gm.name = ''; gm.desc = ''; gm.sort = ''; gm.enabled = true
  }
  gm.open = true
}
function closeGroupModal(): void { gm.open = false }
function saveGroupModal(): void {
  const name = gm.name.trim()
  const id = gm.id.trim().toLowerCase()
  if (!name) { gm.tip = '请填写分组名称'; return }
  if (!gm.editId) {
    if (!id) { gm.tip = '请填写分组标识（英文，如 logistics）'; return }
    if (!/^[a-z][a-z0-9-]*$/.test(id)) { gm.tip = '分组标识需以小写字母开头，仅可包含小写字母、数字与短横线'; return }
    if (groups.some(g => g.id === id)) { gm.tip = `分组标识「${id}」已存在，请更换`; return }
  }
  const sortNum = Number(gm.sort)
  const validSort = gm.sort.trim() !== '' && Number.isInteger(sortNum) && sortNum > 0
  if (gm.editId) {
    const g = groups.find(x => x.id === gm.editId)
    if (g) {
      g.name = name; g.desc = gm.desc.trim(); g.enabled = gm.enabled
      if (validSort) g.sort = sortNum
    }
    gm.open = false
    ElMessage.success(`已保存分组「${name}」：${gm.enabled ? '已启用，前台目录展示该分类' : '已停用，前台目录隐藏该分类'}`)
    return
  }
  const maxSort = Math.max(0, ...groups.map(g => g.sort))
  groups.push({ id, name, desc: gm.desc.trim(), sort: validSort ? sortNum : maxSort + 10, enabled: gm.enabled })
  gm.open = false
  ElMessage.success(`已新增分组「${name}」，前台目录左侧新增「${name}」分类入口`)
}
async function removeGroup(g: PtGroup): Promise<void> {
  const cnt = groupCount(g.id)
  if (cnt > 0) {
    ElMessage.warning(`「${g.name}」分组下还有 ${cnt} 家合作商，请先移出或删除合作商后再删除分组`)
    return
  }
  try {
    await ElMessageBox.confirm(`删除分组「${g.name}」？删除后前台目录左侧不再展示该分类入口。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  const i = groups.findIndex(x => x.id === g.id)
  if (i >= 0) groups.splice(i, 1)
  if (filterGroup.value === g.id) filterGroup.value = 'all'
  showToast(`已删除分组「${g.name}」`)
}

/* ---------- 合作介绍：页头文案与商务联系 / 合作方向 / 合作流程 / 开放合作对象 / 覆盖平台 ---------- */
interface PtDirection { id: number; icon: string; title: string; desc: string; enabled: boolean }
interface PtStep { id: number; title: string; desc: string }
interface PtPlatform { id: number; name: string; logo: string }

const directions = reactive<PtDirection[]>(PARTNER_DIRECTION_SEEDS.map((d, i) => ({ id: i + 1, ...d, enabled: true })))
const steps = reactive<PtStep[]>(PARTNER_STEP_SEEDS.map((s, i) => ({ id: i + 1, ...s })))
const targets = reactive<string[]>([...PARTNER_TARGET_SEEDS])
const platforms = reactive<PtPlatform[]>(PARTNER_PLATFORM_SEEDS.map((p, i) => ({ id: i + 1, ...p })))
const contact = reactive<PartnerContactSeed>({ ...PARTNER_CONTACT_SEED })

const DIR_ICONS: Record<string, { label: string; comp: Component }> = {
  store: { label: '入驻', comp: Shop },
  pen: { label: '投稿', comp: EditPen },
  link: { label: '友链', comp: LinkIcon },
  calendar: { label: '活动', comp: Calendar },
  share: { label: '渠道', comp: Share },
  shield: { label: '合规', comp: Lock }
}
function dirIcon(key: string): Component { return DIR_ICONS[key]?.comp ?? Shop }

let introSeq = 100
const im = reactive<{ open: boolean; kind: '' | 'contact' | 'direction' | 'step' | 'platform'; index: number; tip: string }>({
  open: false, kind: '', index: -1, tip: ''
})
const cf = reactive<PartnerContactSeed>({ ...PARTNER_CONTACT_SEED })
const df = reactive<{ icon: string; title: string; desc: string; enabled: boolean }>({ icon: 'store', title: '', desc: '', enabled: true })
const sf = reactive<{ title: string; desc: string }>({ title: '', desc: '' })
const pf = reactive<{ name: string; logo: string }>({ name: '', logo: '' })
const cfKfErr = ref(false)
const cfGroupErr = ref(false)
const pfLogoErr = ref(false)
const kfQrErr = ref(false)
const groupQrErr = ref(false)
watch(() => cf.kfQr, () => { cfKfErr.value = false })
watch(() => cf.groupQr, () => { cfGroupErr.value = false })
watch(() => pf.logo, () => { pfLogoErr.value = false })
watch(() => contact.kfQr, () => { kfQrErr.value = false })
watch(() => contact.groupQr, () => { groupQrErr.value = false })
watch(() => [cf.introSub, cf.serviceTime, cf.site, cf.kfQr, cf.groupQr, df.title, sf.title, pf.name, pf.logo], () => { if (im.tip) im.tip = '' })
const platErr = reactive<Record<number, boolean>>({})

const introTitle = computed(() => {
  const edit = im.index >= 0
  switch (im.kind) {
    case 'contact': return '编辑页头文案与商务联系'
    case 'direction': return edit ? '编辑合作方向' : '新增合作方向'
    case 'step': return edit ? '编辑合作流程' : '新增合作流程'
    case 'platform': return edit ? '编辑覆盖平台' : '新增覆盖平台'
    default: return ''
  }
})

function openContactModal(): void {
  Object.assign(cf, contact)
  cfKfErr.value = false
  cfGroupErr.value = false
  im.kind = 'contact'; im.index = -1; im.tip = ''; im.open = true
}
function openDirModal(i = -1): void {
  im.kind = 'direction'; im.index = i; im.tip = ''
  if (i >= 0) {
    const d = directions[i]
    df.icon = d.icon; df.title = d.title; df.desc = d.desc; df.enabled = d.enabled
  } else {
    df.icon = 'store'; df.title = ''; df.desc = ''; df.enabled = true
  }
  im.open = true
}
function openStepModal(i = -1): void {
  im.kind = 'step'; im.index = i; im.tip = ''
  if (i >= 0) {
    const s = steps[i]
    sf.title = s.title; sf.desc = s.desc
  } else {
    sf.title = ''; sf.desc = ''
  }
  im.open = true
}
function openPlatModal(i = -1): void {
  im.kind = 'platform'; im.index = i; im.tip = ''
  pfLogoErr.value = false
  if (i >= 0) {
    const p = platforms[i]
    pf.name = p.name; pf.logo = p.logo
  } else {
    pf.name = ''; pf.logo = ''
  }
  im.open = true
}
function closeIntroModal(): void { im.open = false }

function saveIntroModal(): void {
  if (im.kind === 'contact') {
    if (!cf.introSub.trim()) { im.tip = '请填写合作介绍页签副标题'; return }
    if (!cf.serviceTime.trim()) { im.tip = '请填写服务时间'; return }
    if (!cf.site.trim()) { im.tip = '请填写官方网站'; return }
    if ([cf.kfQr, cf.groupQr].some(u => u.trim() && !/^https?:\/\//i.test(u.trim()))) {
      im.tip = '二维码图片地址需以 http:// 或 https:// 开头'; return
    }
    Object.assign(contact, {
      introSub: cf.introSub.trim(), heroLead: cf.heroLead.trim(), heroStrong: cf.heroStrong.trim(), heroDesc: cf.heroDesc.trim(),
      serviceTime: cf.serviceTime.trim(), site: cf.site.trim(),
      kfQr: cf.kfQr.trim(), kfNote: cf.kfNote.trim(), groupQr: cf.groupQr.trim(), groupNote: cf.groupNote.trim()
    })
    im.open = false
    ElMessage.success('已保存页头文案与商务联系：前台「合作介绍」页签同步更新')
    return
  }
  if (im.kind === 'direction') {
    const title = df.title.trim()
    if (!title) { im.tip = '请填写方向标题'; return }
    if (im.index >= 0) {
      const d = directions[im.index]
      d.icon = df.icon; d.title = title; d.desc = df.desc.trim(); d.enabled = df.enabled
      im.open = false
      ElMessage.success(`已保存合作方向「${title}」：${df.enabled ? '已启用，前台展示' : '已停用，前台隐藏'}`)
    } else {
      directions.push({ id: ++introSeq, icon: df.icon, title, desc: df.desc.trim(), enabled: df.enabled })
      im.open = false
      ElMessage.success(`已新增合作方向「${title}」，前台合作方向区块现展示 ${directions.filter(d => d.enabled).length} 类`)
    }
    return
  }
  if (im.kind === 'step') {
    const title = sf.title.trim()
    if (!title) { im.tip = '请填写步骤标题'; return }
    if (im.index >= 0) {
      const s = steps[im.index]
      s.title = title; s.desc = sf.desc.trim()
      im.open = false
      ElMessage.success(`已保存合作流程第 ${im.index + 1} 步「${title}」`)
    } else {
      steps.push({ id: ++introSeq, title, desc: sf.desc.trim() })
      im.open = false
      ElMessage.success(`已新增合作流程「${title}」，当前为第 ${steps.length} 步（步骤号自动顺延）`)
    }
    return
  }
  if (im.kind === 'platform') {
    const name = pf.name.trim()
    const logo = pf.logo.trim()
    if (!name) { im.tip = '请填写平台名称'; return }
    if (logo && !/^https?:\/\//i.test(logo)) { im.tip = 'Logo 地址需以 http:// 或 https:// 开头'; return }
    if (platforms.some((p, i) => i !== im.index && p.name === name)) { im.tip = `覆盖平台「${name}」已存在`; return }
    if (im.index >= 0) {
      const p = platforms[im.index]
      p.name = name; p.logo = logo
      platErr[p.id] = false
      im.open = false
      ElMessage.success(`已保存覆盖平台「${name}」`)
    } else {
      platforms.push({ id: ++introSeq, name, logo })
      im.open = false
      ElMessage.success(`已新增覆盖平台「${name}」，前台 logo 墙现展示 ${platforms.length} 个平台`)
    }
  }
}

function toggleDirection(i: number): void {
  const d = directions[i]
  if (!d) return
  d.enabled = !d.enabled
  showToast(d.enabled ? `已启用合作方向「${d.title}」，前台恢复展示` : `已停用合作方向「${d.title}」，前台不再展示`)
}
async function removeDirection(i: number): Promise<void> {
  const d = directions[i]
  if (!d) return
  try {
    await ElMessageBox.confirm(`删除合作方向「${d.title}」？删除后前台「合作方向」区块不再展示该卡片。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  directions.splice(i, 1)
  showToast(`已删除合作方向「${d.title}」，前台合作方向现展示 ${directions.filter(x => x.enabled).length} 类`)
}
function moveStep(i: number, delta: number): void {
  const j = i + delta
  if (j < 0 || j >= steps.length) return
  const [row] = steps.splice(i, 1)
  steps.splice(j, 0, row)
  showToast(`已${delta < 0 ? '上移' : '下移'}「${row.title}」，当前为第 ${j + 1} 步（步骤号自动重排）`)
}
async function removeStep(i: number): Promise<void> {
  const s = steps[i]
  if (!s) return
  try {
    await ElMessageBox.confirm(`删除合作流程第 ${i + 1} 步「${s.title}」？删除后后续步骤号自动前移。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  steps.splice(i, 1)
  showToast(`已删除合作流程「${s.title}」，后续步骤号已自动重排`)
}

const newTarget = ref('')
function addTarget(): void {
  const t = newTarget.value.trim()
  if (!t) { ElMessage.warning('请输入要添加的合作对象'); return }
  if (targets.includes(t)) { ElMessage.warning(`合作对象「${t}」已存在`); return }
  if (targets.length >= 8) { ElMessage.warning('开放合作对象最多展示 8 项，请先移除不需要的项'); return }
  targets.push(t)
  newTarget.value = ''
  showToast(`已添加合作对象「${t}」，前台头图右侧清单同步展示`)
}
function removeTarget(i: number): void {
  const t = targets[i]
  if (t === undefined) return
  targets.splice(i, 1)
  showToast(`已移除合作对象「${t}」`)
}
async function removePlatform(i: number): Promise<void> {
  const p = platforms[i]
  if (!p) return
  try {
    await ElMessageBox.confirm(`删除覆盖平台「${p.name}」？删除后前台头图 logo 墙不再展示该平台。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  platforms.splice(i, 1)
  showToast(`已删除覆盖平台「${p.name}」`)
}
</script>
