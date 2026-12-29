<template>
  <div class="wb-page wb-agent">
    <div class="sub-head">
      <p class="page-desc">为达人/KOL/服务商创建代理推荐链接：被推荐人注册成为<b>免费用户</b>、购买<b>套餐 / 积分加油包</b>时按配置产生<b>返佣积分</b>给推荐人、<b>折扣与赠送积分</b>给被推荐人。有维AI 为<b>统一积分模式</b>（MCP 与 Agent 共用积分），店雷达双轨点数在此合并为单积分口径。</p>
      <span class="demo-tag">演示数据 · 规则对齐店雷达后台「代理邀请管理」</span>
    </div>

    <div class="ag-subtabs">
      <button class="ag-subtab" :class="{ active: agTab === 'main' }" @click="agTab = 'main'">代理主名单<span class="t-cnt">86 人</span></button>
      <button class="ag-subtab" :class="{ active: agTab === 'reg' }" @click="agTab = 'reg'">代理邀请注册<span class="t-cnt">312 条</span></button>
      <button class="ag-subtab" :class="{ active: agTab === 'order' }" @click="agTab = 'order'">代理邀请下单<span class="t-cnt">168 单</span></button>
      <button class="ag-subtab" :class="{ active: agTab === 'cash' }" @click="agTab = 'cash'">代理邀请提现<span class="t-cnt">57 笔</span></button>
    </div>


    <!-- ===== 代理主名单 ===== -->
    <div v-show="agTab === 'main'">
      <div class="filter-bar ag-filter">
        <div class="f-item"><label>链接创建时间</label><div class="f-ctrl"><input type="date" value="2026-11-01"><span class="f-sep">至</span><input type="date" value="2026-12-18"></div></div>
        <div class="f-item"><label>邀请注册数</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>邀请付费数</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>返佣金额</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>可提现金额</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>邀请方式</label><div class="f-ctrl"><select><option>全部</option><option>通用模式</option><option>其他</option></select></div></div>
        <div class="f-item"><label>链接来源</label><div class="f-ctrl"><select><option>全部</option><option>后台创建</option><option>前台分享</option></select></div></div>
        <div class="f-item"><label>搜索</label><div class="f-ctrl"><input placeholder="手机号 / 微信昵称 / 邀请码"></div></div>
        <span class="f-actions">
          <button class="btn btn-ghost">重置</button>
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-ghost">导出EXCEL</button>
          <button class="btn btn-primary" @click="openAgModal(false)">创建代理模式</button>
        </span>
      </div>

      <div class="table-panel">
        <div class="table-scroll">
        <table class="dense">
          <thead><tr><th>手机号</th><th>微信昵称</th><th>推荐码</th><th>邀请模式</th><th>比例类型</th><th>类型说明</th><th>返佣比例</th><th>被推荐人折扣 %</th><th>被推荐人赠送积分</th><th>免费用户注册赠送积分</th><th>备注</th><th>邀请注册数<span style="color:#B7C0BE">&#8597;</span></th><th>邀请付费数<span style="color:#B7C0BE">&#8597;</span></th><th>返佣积分<span style="color:#B7C0BE">&#8597;</span></th><th>已提现金额<span style="color:#B7C0BE">&#8597;</span></th><th>待提现金额<span style="color:#B7C0BE">&#8597;</span></th><th>提现中金额<span style="color:#B7C0BE">&#8597;</span></th><th>创建时间<span style="color:#B7C0BE">&#8595;</span></th><th>推荐链接</th><th class="op-col">操作</th></tr></thead>
          <tbody>
            <tr v-for="r in agentMainRows" :key="r.phone">
              <td class="link-a">{{ r.phone }}</td>
              <td>{{ r.nick }}</td>
              <td><span class="code-tag">{{ r.code }}</span></td>
              <td>{{ r.mode }}</td>
              <td>{{ r.ratioType }}</td>
              <td class="type-note">{{ r.typeNote }}</td>
              <td>{{ r.rebate }}</td>
              <td>
                <el-tooltip v-if="r.tiers.length" placement="top" effect="light" popper-class="ag-tier-popper" :show-after="100">
                  <template #content>
                    <div class="ag-tier-tip">
                      <div class="ag-tier-tip-h">被推荐人折扣配置 · 共 {{ r.tiers.length }} 档（默认展示首档）</div>
                      <div v-for="(t, i) in r.tiers" :key="t.name" class="ag-tier-tip-row" :class="{ first: i === 0 }">
                        <span class="nm">{{ t.name }}</span><span class="dc">折扣 {{ t.discount }}</span><span class="gp">赠 {{ t.giftPoints }}</span>
                      </div>
                    </div>
                  </template>
                  <span class="tier-val">{{ tierFirstDiscount(r) }}<em v-if="r.tiers.length > 1" class="tier-more">等 {{ r.tiers.length }} 档</em></span>
                </el-tooltip>
                <el-tooltip v-else content="仅配置免费用户，未配置套餐 / 加油包折扣" placement="top" effect="light" popper-class="ag-tier-popper" :show-after="100">
                  <span class="tier-none">—</span>
                </el-tooltip>
              </td>
              <td>
                <el-tooltip v-if="r.tiers.length" placement="top" effect="light" popper-class="ag-tier-popper" :show-after="100">
                  <template #content>
                    <div class="ag-tier-tip">
                      <div class="ag-tier-tip-h">被推荐人赠送积分配置 · 共 {{ r.tiers.length }} 档（默认展示首档）</div>
                      <div v-for="(t, i) in r.tiers" :key="t.name" class="ag-tier-tip-row" :class="{ first: i === 0 }">
                        <span class="nm">{{ t.name }}</span><span class="dc">折扣 {{ t.discount }}</span><span class="gp">赠 {{ t.giftPoints }}</span>
                      </div>
                    </div>
                  </template>
                  <span class="tier-val">{{ tierFirstGift(r) }}<em v-if="r.tiers.length > 1" class="tier-more">等 {{ r.tiers.length }} 档</em></span>
                </el-tooltip>
                <el-tooltip v-else content="仅配置免费用户，未配置套餐 / 加油包赠送积分" placement="top" effect="light" popper-class="ag-tier-popper" :show-after="100">
                  <span class="tier-none">—</span>
                </el-tooltip>
              </td>
              <td>{{ r.freeReg }}</td>
              <td>{{ r.remark }}</td>
              <td>{{ r.regCnt }}</td>
              <td>{{ r.payCnt }}</td>
              <td>{{ r.rebatePts.toLocaleString('en-US') }}</td>
              <td>{{ r.withdrawn.toLocaleString('en-US') }}</td>
              <td>{{ r.pending.toLocaleString('en-US') }}</td>
              <td>{{ r.withdrawing.toLocaleString('en-US') }}</td>
              <td class="ctime">{{ r.createdAt }}</td>
              <td class="ctime"><span class="link-a">https://www.youweiai.net/?rc={{ r.code }}</span></td>
              <td class="op-col"><button class="op-btn" @click="openAgModal(true)">编辑</button></td>
            </tr>
          </tbody>
        </table>
      </div>
        <div class="table-foot"><span class="tf-info">本页 8 条 · 共 86 人 · 累计返佣 ¥42,600.00</span><div class="pager"><span class="pg-total">共 4 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><button class="pg-num">4</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ===== 代理邀请注册 ===== -->
    <div v-show="agTab === 'reg'">
      <div class="filter-bar ag-filter">
        <div class="f-item"><label>注册时间</label><div class="f-ctrl"><input type="date" value="2026-11-01"><span class="f-sep">至</span><input type="date" value="2026-12-18"></div></div>
        <div class="f-item"><label>邀请方式</label><div class="f-ctrl"><select><option>全部</option><option>推荐码</option><option>邀请链接</option></select></div></div>
        <div class="f-item"><label>搜索</label><div class="f-ctrl"><input placeholder="手机号 / 微信昵称 / 邀请码"></div></div>
        <span class="f-actions">
          <button class="btn btn-ghost">重置</button>
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-ghost">导出EXCEL</button>
        </span>
      </div>
      <div class="table-panel">
        <div class="table-scroll">
        <table class="dense">
          <thead><tr><th>被推荐人手机号</th><th>被推荐人微信昵称</th><th>邀请方式</th><th>推荐码</th><th>注册时间<span style="color:#B7C0BE">↕</span></th><th>推荐人手机号</th><th>推荐人微信昵称</th><th>邀请模式</th><th>比例类型</th><th>返佣比例</th><th>被推荐人折扣 %</th><th>免费用户注册赠送积分</th></tr></thead>
          <tbody>
            <tr><td class="link-a">13507445525</td><td>13013</td><td>推荐码</td><td><span class="code-tag">07K6V2</span></td><td class="ctime">2026-12-17 23:59:44</td><td class="link-a">17724725675</td><td>【商务合作】海多客（欧晔跨境）</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>200 积分</td></tr>
            <tr><td class="link-a">18520746096</td><td>文汉</td><td>邀请链接</td><td><span class="code-tag">07K4FW</span></td><td class="ctime">2026-12-17 22:50:15</td><td class="link-a">15271276446</td><td>【kol合作】小杜（跨境选品星球）</td><td>通用模式</td><td>自定义比例</td><td>15%</td><td>5%</td><td>200 积分</td></tr>
            <tr><td class="link-a">17144236840</td><td>静静</td><td>推荐码</td><td><span class="code-tag">07K6V2</span></td><td class="ctime">2026-12-17 11:00:35</td><td class="link-a">17724725675</td><td>【商务合作】海多客（欧晔跨境）</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>200 积分</td></tr>
            <tr><td class="link-a">18346398769</td><td>华丰印刷</td><td>推荐码</td><td><span class="code-tag">07K6V2</span></td><td class="ctime">2026-12-16 20:16:23</td><td class="link-a">17724725675</td><td>【商务合作】海多客（欧晔跨境）</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>200 积分</td></tr>
            <tr><td class="link-a">15019083339</td><td>Lu Rong</td><td>邀请链接</td><td><span class="code-tag">006NGR</span></td><td class="ctime">2026-12-16 19:45:00</td><td class="link-a">17689946861</td><td>【内部】郑桂锋（紫鸟）</td><td>其他</td><td>自定义比例</td><td>30%</td><td>20%</td><td>500 积分</td></tr>
            <tr><td class="link-a">13570441399</td><td>Kohoo</td><td>邀请链接</td><td><span class="code-tag">KJGIS8</span></td><td class="ctime">2026-12-16 00:49:25</td><td class="link-a">13538120395</td><td>【kol合作】反正（跨境工具说）</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>200 积分</td></tr>
          </tbody>
        </table>
      </div>
        <div class="table-foot"><span class="tf-info">本页 6 条 · 共 312 条</span><div class="pager"><span class="pg-total">共 52 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">52</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ===== 代理邀请下单 ===== -->
    <div v-show="agTab === 'order'">
      <div class="filter-bar ag-filter">
        <div class="f-item"><label>创建时间</label><div class="f-ctrl"><input type="date" value="2026-11-01"><span class="f-sep">至</span><input type="date" value="2026-12-18"></div></div>
        <div class="f-item"><label>交易金额</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>订单状态</label><div class="f-ctrl"><select><option>全部</option><option>已支付</option><option>未支付</option><option>已退款</option></select></div></div>
        <div class="f-item"><label>订单来源</label><div class="f-ctrl"><select><option>全部</option><option>线上订单</option><option>后台补单</option></select></div></div>
        <div class="f-item"><label>邀请方式</label><div class="f-ctrl"><select><option>全部</option><option>推荐码</option><option>邀请链接</option></select></div></div>
        <div class="f-item"><label>返佣金额</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>搜索</label><div class="f-ctrl"><input placeholder="订单号 / 手机号 / 微信昵称"></div></div>
        <span class="f-actions">
          <button class="btn btn-ghost">重置</button>
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-ghost">导出EXCEL</button>
        </span>
      </div>
      <div class="table-panel">
        <div class="table-scroll">
        <table class="dense">
          <thead><tr><th>订单号</th><th>被推荐人手机号</th><th>被推荐人微信昵称</th><th>交易金额<span style="color:#B7C0BE">&#8597;</span></th><th>订单状态</th><th>创建时间<span style="color:#B7C0BE">&#8597;</span></th><th>推荐人手机号</th><th>推荐人微信昵称</th><th>推荐人身份</th><th>邀请模式</th><th>比例类型</th><th>返佣比例</th><th>被推荐人折扣 %</th><th>被推荐人赠送积分</th><th>返佣积分<span style="color:#B7C0BE">&#8597;</span></th></tr></thead>
          <tbody>
            <tr><td class="link-a">202612172359436418</td><td class="link-a">13507445525</td><td>13013</td><td>¥39</td><td><span class="stt-ok">已支付</span></td><td class="ctime">2026-12-17 23:59:44</td><td class="link-a">17724725675</td><td>【商务合作】海多客（欧晔跨境）</td><td>-</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>1,000 积分</td><td class="pos">+7.8</td></tr>
            <tr><td class="link-a">202612172250159871</td><td class="link-a">18520746096</td><td>文汉</td><td>¥39</td><td><span class="stt-ok">已支付</span></td><td class="ctime">2026-12-17 22:50:15</td><td class="link-a">15271276446</td><td>【kol合作】小杜（跨境选品星球）</td><td>-</td><td>通用模式</td><td>自定义比例</td><td>15%</td><td>5%</td><td>1,000 积分</td><td class="pos">+5.9</td></tr>
            <tr><td class="link-a">202612171100359424</td><td class="link-a">17144236840</td><td>静静</td><td>¥599</td><td><span class="stt-ok">已支付</span></td><td class="ctime">2026-12-17 11:00:35</td><td class="link-a">17724725675</td><td>【商务合作】海多客（欧晔跨境）</td><td>-</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>1,000 积分</td><td class="pos">+119.8</td></tr>
            <tr><td class="link-a">202612162016233815</td><td class="link-a">18346398769</td><td>华丰印刷</td><td>¥39</td><td><span class="stt-ok">已支付</span></td><td class="ctime">2026-12-16 20:16:23</td><td class="link-a">17724725675</td><td>【商务合作】海多客（欧晔跨境）</td><td>-</td><td>通用模式</td><td>自定义比例</td><td>20%</td><td>10%</td><td>1,000 积分</td><td class="pos">+7.8</td></tr>
            <tr><td class="link-a">202612161945008433</td><td class="link-a">15019083339</td><td>Lu Rong</td><td>¥1,299</td><td><span class="stt-ok">已支付</span></td><td class="ctime">2026-12-16 19:45:00</td><td class="link-a">17689946861</td><td>【内部】郑桂锋（紫鸟）</td><td>其他</td><td>其他</td><td>自定义比例</td><td>30%</td><td>20%</td><td>2,000 积分</td><td class="pos">+389.7</td></tr>
            <tr><td class="link-a">202612161944435360</td><td class="link-a">15019083339</td><td>Lu Rong</td><td>¥199</td><td><span class="stt-fail">已退款</span></td><td class="ctime">2026-12-16 19:44:35</td><td class="link-a">17689946861</td><td>【内部】郑桂锋（紫鸟）</td><td>其他</td><td>其他</td><td>自定义比例</td><td>30%</td><td>20%</td><td>2,000 积分</td><td>0</td></tr>
          </tbody>
        </table>
      </div>
        <div class="table-foot"><span class="tf-info">本页 6 条 · 共 168 单 · 累计返佣 ¥12,340.60</span><div class="pager"><span class="pg-total">共 28 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">28</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ===== 代理邀请提现 ===== -->
    <div v-show="agTab === 'cash'">
      <div class="filter-bar ag-filter">
        <div class="f-item"><label>提现时间</label><div class="f-ctrl"><input type="date" value="2026-11-01"><span class="f-sep">至</span><input type="date" value="2026-12-18"></div></div>
        <div class="f-item"><label>提现金额</label><div class="f-ctrl"><input placeholder="开始值"><span class="f-sep">~</span><input placeholder="结束值"></div></div>
        <div class="f-item"><label>订单状态</label><div class="f-ctrl"><select><option>全部</option><option>提现成功</option><option>提现中</option><option>已驳回</option></select></div></div>
        <div class="f-item"><label>邀请方式</label><div class="f-ctrl"><select><option>全部</option><option>推荐码</option><option>邀请链接</option></select></div></div>
        <div class="f-item"><label>到账时间</label><div class="f-ctrl"><input type="date" value="2026-11-01"><span class="f-sep">至</span><input type="date" value="2026-12-18"></div></div>
        <div class="f-item"><label>搜索</label><div class="f-ctrl"><input placeholder="订单号 / 手机号 / 微信昵称"></div></div>
        <span class="f-actions">
          <button class="btn btn-ghost">重置</button>
          <button class="btn btn-primary">搜索</button>
          <button class="btn btn-ghost">导出EXCEL</button>
        </span>
      </div>
      <div class="table-panel">
        <div class="table-scroll">
        <table class="dense">
          <thead><tr><th>推荐人手机号</th><th>推荐人微信昵称</th><th>推荐码</th><th>申请时间</th><th>提现金额<span style="color:#B7C0BE">↕</span></th><th>折算金额</th><th>提现渠道</th><th>提现状态</th><th>审核状态</th><th>审核意见</th><th>审核人</th><th>提现流水号</th><th>三方提现流水号</th><th class="op-col">操作</th></tr></thead>
          <tbody>
            <tr v-for="(r, ri) in cashRows" :key="ri">
              <td class="link-a">{{ r.phone }}</td>
              <td>{{ r.nick }}</td>
              <td><span class="code-tag">{{ r.code }}</span></td>
              <td class="ctime">{{ r.applyTime }}</td>
              <td>{{ r.cashAmount }}</td>
              <td>{{ r.amount }}</td>
              <td>{{ r.channel }}</td>
              <td><span :class="r.cashTone">{{ r.cashStatus }}</span></td>
              <td><span :class="r.auditTone">{{ r.auditStatus }}</span></td>
              <td>{{ r.auditNote }}</td>
              <td>{{ r.auditor }}</td>
              <td class="ctime">{{ r.flowNo }}</td>
              <td class="ctime">{{ r.thirdNo }}</td>
              <td v-if="r.pending" class="op-col"><button class="op-btn" @click="auditAgent(true, ri)">同意</button><button class="op-btn warn" @click="auditAgent(false, ri)">拒绝</button></td>
              <td v-else class="op-col op-none">—</td>
            </tr>
          </tbody>
        </table>
      </div>
        <div class="table-foot"><span class="tf-info">本页 6 条 · 共 57 笔 · 累计折算提现 ¥11,864.20</span><div class="pager"><span class="pg-total">共 10 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">10</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>
  

    <!-- ===== 创建 / 编辑代理模式弹窗 ===== -->
    <div v-if="agModal.open" class="ag-modal" style="display:flex" @click.self="closeAgModal">
      <div class="ag-modal-box ag-modal-wide">
        <div class="ag-modal-head">
          <span class="tt">{{ agModal.edit ? '编辑代理模式' : '创建代理模式' }}</span>
          <button class="drawer-close" @click="closeAgModal">×</button>
        </div>
        <div class="ag-modal-body">
          <div class="ag-form-row">
            <div class="ag-field"><label>推荐人手机号<span class="req">*</span></label><input placeholder="必填，用于关联推荐人账户"></div>
            <div class="ag-field"><label>推荐码</label><input placeholder="英文+数字六位，留空自动生成（查重）"></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field ag-field-half"><label>推荐人返佣 %</label><input placeholder="如 20"></div>
          </div>
          <div class="ag-rtabs">
            <button class="ag-rtab" :class="{ active: agModal.tab === 'free' }" @click="agModal.tab = 'free'">免费用户</button>
            <button class="ag-rtab" :class="{ active: agModal.tab === 'member' }" @click="agModal.tab = 'member'">套餐（会员）<span class="ag-rtab-cnt">{{ agModal.memberRows.length }}</span></button>
            <button class="ag-rtab" :class="{ active: agModal.tab === 'credit' }" @click="agModal.tab = 'credit'">积分加油包<span class="ag-rtab-cnt">{{ agModal.creditRows.length }}</span></button>
          </div>

          <!-- 免费用户：仅配置一项「被推荐人注册赠送积分」（被推荐人注册后未购买套餐 / 加油包时的赠送口径） -->
          <div v-show="agModal.tab === 'free'" class="ag-gift-pane">
            <div class="ag-pkg-head">
              <span class="ag-pkg-title">免费用户<em>被推荐人通过推荐码 / 邀请链接注册后即为免费用户，此处仅配置被推荐人注册赠送积分</em></span>
            </div>
            <div class="ag-free-panel">
              <label class="ag-bulk-f ag-free-f"><span>被推荐人注册赠送积分</span><input v-model="agModal.freeRegPoints" inputmode="numeric" placeholder="如 200"></label>
              <p class="ag-free-tip">被推荐人注册成功即一次性发放该积分；留空按 0 处理，不影响其后续升级套餐 / 购买积分加油包时按对应行发放的折扣与赠送积分。</p>
            </div>
          </div>

          <!-- 套餐（会员）：按套餐区分月付 / 年付，可多选 + 已选套餐赠送配置列表 -->
          <div v-show="agModal.tab === 'member'" class="ag-gift-pane">
            <div class="ag-pkg-head">
              <span class="ag-pkg-title">选择套餐<em>月付 / 年付分别勾选，可多选，勾选后在下方按不同套餐分别配置赠送</em></span>
              <span class="ag-pkg-cnt">已选 {{ agModal.memberRows.length }} / {{ memberPlanTotal }}</span>
            </div>
            <div class="ag-plan-pick">
              <div v-for="p in planDefs" :key="p.id" class="ag-plan-card" :class="{ 'has-on': planPickCount(p.id) > 0 }">
                <div class="ag-plan-top">
                  <span class="ag-plan-nm">{{ p.name }}<em v-if="p.badge">{{ p.badge }}</em></span>
                  <span class="ag-plan-cred">{{ p.credits }}</span>
                </div>
                <div class="ag-plan-cycs">
                  <label class="ag-cyc-pill" :class="{ on: isMemberPicked(p.id, 'MONTHLY') }">
                    <input type="checkbox" :checked="isMemberPicked(p.id, 'MONTHLY')" @change="toggleMemberPlan(p.id, 'MONTHLY')">
                    <span class="ag-pkg-tick">✓</span>
                    <span class="ag-cyc-nm">月付</span>
                    <b class="ag-cyc-price">¥{{ p.monthly }}/月</b>
                  </label>
                  <label class="ag-cyc-pill" :class="{ on: isMemberPicked(p.id, 'YEARLY') }">
                    <input type="checkbox" :checked="isMemberPicked(p.id, 'YEARLY')" @change="toggleMemberPlan(p.id, 'YEARLY')">
                    <span class="ag-pkg-tick">✓</span>
                    <span class="ag-cyc-nm">年付</span>
                    <b class="ag-cyc-price">¥{{ fmtMoney(p.yearly) }}/年</b>
                    <i class="ag-cyc-save">省{{ fmtMoney(p.monthly * 12 - p.yearly) }}</i>
                  </label>
                </div>
              </div>
            </div>
            <div class="ag-list-head">
              <span class="ag-list-title">已选套餐 · 赠送配置列表</span>
              <span class="ag-list-tools">
                <span class="ag-list-sub">按所选套餐（月付 / 年付）分别生效，留空按 0 处理</span>
                <button v-if="agModal.memberRows.length" class="ag-bulk-trigger" :class="{ on: isBulkOpen('member') }" @click="toggleBulk('member')">
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M2 4h6.5M12 4h2M2 8h2M7.5 8h6.5M2 12h4.5M9 12h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="10.2" cy="4" r="1.7" stroke="currentColor" stroke-width="1.4" fill="none"/><circle cx="5.7" cy="8" r="1.7" stroke="currentColor" stroke-width="1.4" fill="none"/><circle cx="7.2" cy="12" r="1.7" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
                  批量设置
                </button>
              </span>
            </div>
            <!-- 批量设置（套餐）：把同一组赠送值一键写入全部已选套餐（月付 / 年付），留空的项保持原值不变 -->
            <div v-if="isBulkOpen('member') && agModal.memberRows.length" class="ag-bulk-panel">
              <div class="ag-bulk-head">
                <span class="ag-bulk-title">批量设置<em>填写后一键应用到全部已选套餐，留空的项保持原值不变</em></span>
                <button class="ag-bulk-close" @click="closeBulk">收起</button>
              </div>
              <div class="ag-bulk-fields">
                <label class="ag-bulk-f"><span>被推荐人折扣 %</span><input v-model="bulk.discount" inputmode="numeric" placeholder="如 10"></label>
                <label class="ag-bulk-f"><span>被推荐人赠送积分</span><input v-model="bulk.giftPoints" inputmode="numeric" placeholder="如 1000"></label>
              </div>
              <div class="ag-bulk-foot">
                <span class="ag-bulk-hint">将应用到当前已选的 <b>{{ agModal.memberRows.length }}</b> 项（含月付 / 年付），应用后仍可逐行微调</span>
                <button class="ag-bulk-link" @click="fillBulkFromFirst('member')">取首行值</button>
                <button class="ag-bulk-link" @click="clearBulk">清空</button>
                <button class="ag-bulk-apply" @click="applyBulk('member')">应用到全部 {{ agModal.memberRows.length }} 项</button>
              </div>
            </div>
            <div v-if="agModal.memberRows.length" class="ag-gift-list">
              <div class="ag-gift-head ag-gift-grid-member">
                <span>套餐 / 周期 · 规格</span><span>被推荐人折扣 %</span><span>被推荐人赠送积分</span><span>操作</span>
              </div>
              <div v-for="r in agModal.memberRows" :key="r.key" class="ag-gift-row ag-gift-grid-member">
                <span class="ag-gift-name">
                  <b>{{ planName(r.planId) }}<i class="ag-cyc-tag" :class="r.cycle === 'YEARLY' ? 'year' : 'month'">{{ cycleLabel(r.cycle) }}</i></b>
                  <em>{{ planSpec(r.planId, r.cycle) }}</em>
                </span>
                <input v-model="r.discount" inputmode="numeric" placeholder="如 10">
                <input v-model="r.giftPoints" inputmode="numeric" placeholder="如 1000">
                <button class="ag-gift-del" @click="removeMemberRow(r.key)">移除</button>
              </div>
            </div>
            <div v-else class="ag-gift-empty">尚未选择套餐 —— 请在上方勾选需要配置赠送的套餐（月付 / 年付），勾选后在列表中按套餐分别填写赠送</div>
          </div>

          <!-- 积分加油包：多选加油包 + 已选加油包赠送配置列表 -->
          <div v-show="agModal.tab === 'credit'" class="ag-gift-pane">
            <div class="ag-pkg-head">
              <span class="ag-pkg-title">选择积分加油包<em>可多选当前加油包，勾选后在下方按不同加油包分别配置赠送</em></span>
              <span class="ag-pkg-cnt">已选 {{ agModal.creditRows.length }} / {{ creditPackOpts.length }}</span>
            </div>
            <div class="ag-pkg-pick">
              <label v-for="p in creditPackOpts" :key="p.id" class="ag-pkg-chip" :class="{ on: isCreditPicked(p.id) }">
                <input type="checkbox" :checked="isCreditPicked(p.id)" @change="toggleCreditPack(p.id)">
                <span class="ag-pkg-tick">✓</span>
                <span class="ag-pkg-nm">{{ p.name }}<em v-if="p.badge">{{ p.badge }}</em></span>
                <span class="ag-pkg-spec">{{ p.price }} · {{ p.credits }}</span>
              </label>
            </div>
            <div class="ag-list-head">
              <span class="ag-list-title">已选加油包 · 赠送配置列表</span>
              <span class="ag-list-tools">
                <span class="ag-list-sub">按所选加油包分别生效，留空按 0 处理</span>
                <button v-if="agModal.creditRows.length" class="ag-bulk-trigger" :class="{ on: isBulkOpen('credit') }" @click="toggleBulk('credit')">
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M2 4h6.5M12 4h2M2 8h2M7.5 8h6.5M2 12h4.5M9 12h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="10.2" cy="4" r="1.7" stroke="currentColor" stroke-width="1.4" fill="none"/><circle cx="5.7" cy="8" r="1.7" stroke="currentColor" stroke-width="1.4" fill="none"/><circle cx="7.2" cy="12" r="1.7" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
                  批量设置
                </button>
              </span>
            </div>
            <!-- 批量设置（加油包）：把同一组赠送值一键写入全部已选加油包，留空的项保持原值不变 -->
            <div v-if="isBulkOpen('credit') && agModal.creditRows.length" class="ag-bulk-panel">
              <div class="ag-bulk-head">
                <span class="ag-bulk-title">批量设置<em>填写后一键应用到全部已选加油包，留空的项保持原值不变</em></span>
                <button class="ag-bulk-close" @click="closeBulk">收起</button>
              </div>
              <div class="ag-bulk-fields ag-bulk-fields-credit">
                <label class="ag-bulk-f"><span>被推荐人折扣 %</span><input v-model="bulk.discount" inputmode="numeric" placeholder="如 10"></label>
                <label class="ag-bulk-f"><span>被推荐人赠送积分</span><input v-model="bulk.giftPoints" inputmode="numeric" placeholder="如 500"></label>
              </div>
              <div class="ag-bulk-foot">
                <span class="ag-bulk-hint">将应用到当前已选的 <b>{{ agModal.creditRows.length }}</b> 项，应用后仍可逐行微调</span>
                <button class="ag-bulk-link" @click="fillBulkFromFirst('credit')">取首行值</button>
                <button class="ag-bulk-link" @click="clearBulk">清空</button>
                <button class="ag-bulk-apply" @click="applyBulk('credit')">应用到全部 {{ agModal.creditRows.length }} 项</button>
              </div>
            </div>
            <div v-if="agModal.creditRows.length" class="ag-gift-list">
              <div class="ag-gift-head ag-gift-grid-credit">
                <span>加油包 / 规格</span><span>被推荐人折扣 %</span><span>被推荐人赠送积分</span><span>操作</span>
              </div>
              <div v-for="r in agModal.creditRows" :key="r.packId" class="ag-gift-row ag-gift-grid-credit">
                <span class="ag-gift-name"><b>{{ packName(r.packId) }}</b><em>{{ packSpec(r.packId) }}</em></span>
                <input v-model="r.discount" inputmode="numeric" placeholder="如 10">
                <input v-model="r.giftPoints" inputmode="numeric" placeholder="如 500">
                <button class="ag-gift-del" @click="removeCreditRow(r.packId)">移除</button>
              </div>
            </div>
            <div v-else class="ag-gift-empty">尚未选择加油包 —— 请在上方勾选需要配置赠送的加油包，勾选后在列表中按加油包分别填写赠送</div>
          </div>

          <div class="ag-rules">
            <b>规则说明</b><br>
            1. 推荐人返佣比例不能超过 <b>70%</b>；<br>
            2. 返佣 / 免费用户注册赠送 / 套餐与加油包赠送至少必选一项填写，才能创建推荐链接；<br>
            3. 推荐码未填写时系统自动生成，生成后需判断是否重复；<br>
            4. 有维AI 为<b>统一积分模式</b>：MCP 与 Agent 共用积分，原店雷达「MCP 点数 / API 点数」双轨配置在此合并为单积分口径；<br>
            5. <b>免费用户</b>仅配置「被推荐人注册赠送积分」；<b>套餐（会员）</b>区分月付 / 年付，同一套餐的月付与年付可分别勾选、分别配置被推荐人折扣 % 与被推荐人赠送积分；<b>积分加油包</b>按所选加油包分别配置被推荐人折扣 % 与被推荐人赠送积分；被推荐人命中免费用户、哪个套餐（月付 / 年付）或加油包，就按对应配置发放。
          </div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closeAgModal">取消</button>
          <button class="btn btn-primary" @click="saveAgModal">确定</button>
        </div>
      </div>
    </div>

    <!-- ===== 提现审核弹窗（同意 / 拒绝） ===== -->
    <div v-if="audit.open && auditView" class="ag-modal" style="display:flex" @click.self="closeAudit">
      <div class="ag-modal-box" style="width:520px">
        <div class="ag-modal-head">
          <span class="tt">{{ auditView.title }}</span>
          <button class="drawer-close" @click="closeAudit">×</button>
        </div>
        <div class="ag-modal-body">
          <div class="audit-info">
            <div v-for="(it, ii) in auditView.info" :key="ii" class="ai-item">
              <span class="ai-l">{{ it.label }}</span>
              <span class="ai-v" :style="it.plain ? 'font-weight:normal' : ''">{{ it.value }}</span>
            </div>
          </div>
          <div class="ag-field">
            <label>{{ auditView.label }}</label>
            <textarea ref="auditTextarea" v-model="audit.comment" rows="3" :placeholder="auditView.placeholder"></textarea>
            <div class="audit-tip">{{ audit.tip }}</div>
          </div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closeAudit">取消</button>
          <button class="btn" :class="auditView.btnClass" @click="confirmAudit">{{ auditView.btnText }}</button>
        </div>
      </div>
    </div>

    <!-- ===== 轻提示 ===== -->
    <div class="track-toast" :class="{ show: !!toast }">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
/**
 * 代理模式（从《功能埋点-后台效果演示.html》移植，规则对齐店雷达后台「代理邀请管理」）：
 * 4 个子页签：代理主名单 / 代理邀请注册 / 代理邀请下单 / 代理邀请提现；
 * - 主名单：「创建代理模式 / 编辑」弹出配置弹窗（推荐码、推荐人返佣 %，免费用户 / 套餐与积分加油包三套被推荐人赠送口径）
 * - 提现：待审核行「同意 / 拒绝」弹出审核弹窗，确认后行内状态同步更新（拒绝必须填写原因）
 * 当前为内嵌演示数据，正式版接入真实代理接口后替换取数即可。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

type AgTabKey = 'main' | 'reg' | 'order' | 'cash'
const agTab = ref<AgTabKey>('main')

const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string): void {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2600)
}
onBeforeUnmount(() => { if (toastTimer) clearTimeout(toastTimer) })

/* ---------- 代理主名单演示数据 ---------- */
/** 被推荐人赠送档位：与创建 / 编辑弹窗里的配置一一对应；顺序固定为 套餐在前（标准版月付 → 标准版年付 → 高级版月付 → 高级版年付 → 旗舰版月付 → 旗舰版年付）、加油包在后（体验包 → 常用包 → 专业包） */
interface AgentGiftTier { name: string; discount: string; giftPoints: string }
interface AgentMainRow {
  phone: string
  nick: string
  code: string
  mode: string
  ratioType: string
  typeNote: string
  rebate: string
  tiers: AgentGiftTier[]
  freeReg: string
  remark: string
  regCnt: number
  payCnt: number
  rebatePts: number
  withdrawn: number
  pending: number
  withdrawing: number
  createdAt: string
}
/**
 * 主名单「被推荐人折扣 %」「被推荐人赠送积分」两列默认展示规则（方案 A）：
 * 1) 多档：默认展示首档值（套餐优先取排序后第一行，无套餐取加油包首行），值后加「等 N 档」角标，hover 展示全部档位明细（首档高亮并标注默认展示）；
 * 2) 单档：直接展示该档值，不加角标，hover 同样可看档位来源；
 * 3) 仅配置免费用户（tiers 为空）：两列显示「—」，由「免费用户注册赠送积分」列单独展示，hover 提示未配置套餐 / 加油包。
 */
const agentMainRows: AgentMainRow[] = [
  {
    phone: '17724725675', nick: '【商务合作】海多客（欧晔跨境）', code: '07K6V2', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '20%返佣 + 被推荐人折扣 10% + 赠 1,000 积分 + 免费注册赠 200 积分（共 3 档）', rebate: '20%',
    tiers: [
      { name: '标准版 · 月付', discount: '10%', giftPoints: '1,000 积分' },
      { name: '标准版 · 年付', discount: '15%', giftPoints: '3,000 积分' },
      { name: '高级版 · 年付', discount: '15%', giftPoints: '2,000 积分' }
    ],
    freeReg: '200 积分', remark: '—', regCnt: 89, payCnt: 23, rebatePts: 4280, withdrawn: 1920, pending: 1360, withdrawing: 1000, createdAt: '2026-10-15 15:24:35'
  },
  {
    phone: '15271276446', nick: '【kol合作】小杜（跨境选品星球）', code: '07K4FW', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '15%返佣 + 被推荐人折扣 5% + 赠 1,000 积分 + 免费注册赠 200 积分（共 2 档）', rebate: '15%',
    tiers: [
      { name: '标准版 · 月付', discount: '5%', giftPoints: '1,000 积分' },
      { name: '常用包', discount: '5%', giftPoints: '500 积分' }
    ],
    freeReg: '200 积分', remark: '—', regCnt: 64, payCnt: 18, rebatePts: 3150, withdrawn: 1410, pending: 1240, withdrawing: 500, createdAt: '2026-10-02 11:20:08'
  },
  {
    phone: '13538120395', nick: '【kol合作】反正（跨境工具说）', code: 'KJGIS8', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '20%返佣 + 被推荐人折扣 10% + 赠 1,000 积分 + 免费注册赠 200 积分（共 3 档）', rebate: '20%',
    tiers: [
      { name: '标准版 · 月付', discount: '10%', giftPoints: '1,000 积分' },
      { name: '标准版 · 年付', discount: '15%', giftPoints: '3,000 积分' },
      { name: '常用包', discount: '10%', giftPoints: '500 积分' }
    ],
    freeReg: '200 积分', remark: 'TikTok 方向重点合作', regCnt: 51, payCnt: 15, rebatePts: 2890, withdrawn: 1255, pending: 1135, withdrawing: 500, createdAt: '2026-09-28 14:45:38'
  },
  {
    phone: '17689946861', nick: '【内部】郑桂锋（紫鸟）', code: '006NGR', mode: '其他', ratioType: '自定义比例',
    typeNote: '30%返佣 + 被推荐人折扣 20% + 赠 2,000 积分 + 免费注册赠 500 积分（共 2 档）', rebate: '30%',
    tiers: [
      { name: '高级版 · 月付', discount: '20%', giftPoints: '2,000 积分' },
      { name: '专业包', discount: '20%', giftPoints: '1,200 积分' }
    ],
    freeReg: '500 积分', remark: '内部测试链路', regCnt: 38, payCnt: 12, rebatePts: 2140, withdrawn: 0, pending: 2140, withdrawing: 0, createdAt: '2026-09-22 09:30:12'
  },
  {
    phone: '15395056910', nick: '【商务合作】科灯导航', code: '0ZK9P1', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '10%返佣 + 被推荐人折扣 5% + 赠 1,000 积分 + 免费注册赠 200 积分', rebate: '10%',
    tiers: [
      { name: '标准版 · 月付', discount: '5%', giftPoints: '1,000 积分' }
    ],
    freeReg: '200 积分', remark: '—', regCnt: 27, payCnt: 9, rebatePts: 1480, withdrawn: 860, pending: 420, withdrawing: 200, createdAt: '2026-09-10 16:42:55'
  },
  {
    phone: '16675180064', nick: '彭', code: 'QW8RT3', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '15%返佣 + 被推荐人折扣 10% + 赠 1,000 积分 + 免费注册赠 200 积分（共 2 档）', rebate: '15%',
    tiers: [
      { name: '标准版 · 月付', discount: '10%', giftPoints: '1,000 积分' },
      { name: '标准版 · 年付', discount: '15%', giftPoints: '3,000 积分' }
    ],
    freeReg: '200 积分', remark: '—', regCnt: 19, payCnt: 6, rebatePts: 1120, withdrawn: 640, pending: 380, withdrawing: 100, createdAt: '2026-09-03 10:43:34'
  },
  {
    phone: '13922885025', nick: '【kol合作】时习咨询·paul（tk解锁机构）', code: 'M2K4X9', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '20%返佣 + 月结 + 免费注册赠 200 积分（仅配置免费用户）', rebate: '20%',
    tiers: [],
    freeReg: '200 积分', remark: '月结', regCnt: 15, payCnt: 5, rebatePts: 980, withdrawn: 0, pending: 780, withdrawing: 200, createdAt: '2026-08-25 19:08:59'
  },
  {
    phone: '18520746096', nick: '文汉', code: 'B3N7QT', mode: '通用模式', ratioType: '自定义比例',
    typeNote: '10%返佣 + 被推荐人折扣 5% + 赠 1,000 积分 + 免费注册赠 200 积分', rebate: '10%',
    tiers: [
      { name: '标准版 · 月付', discount: '5%', giftPoints: '1,000 积分' }
    ],
    freeReg: '200 积分', remark: '—', regCnt: 8, payCnt: 3, rebatePts: 640, withdrawn: 410, pending: 180, withdrawing: 50, createdAt: '2026-08-14 13:27:46'
  }
]
function tierFirstDiscount(r: AgentMainRow): string { return r.tiers[0]?.discount ?? '—' }
function tierFirstGift(r: AgentMainRow): string { return r.tiers[0]?.giftPoints ?? '—' }

/* ---------- 创建 / 编辑代理模式弹窗 ---------- */
/** 计费周期：月付 / 年付（对齐「套餐管理」billingCycles） */
type Cycle = 'MONTHLY' | 'YEARLY'
/** 套餐定义（对齐「套餐管理」当前在售三档：标准版 / 高级版 / 旗舰版，月付与年付分别报价；年付优惠价见「省 ¥X」） */
interface PlanDef { id: string; name: string; credits: string; monthly: number; yearly: number; badge?: string }
const planDefs: PlanDef[] = [
  { id: 'plan_2', name: '标准版', credits: '5,600 积分/月', monthly: 99, yearly: 949 },
  { id: 'plan_3', name: '高级版', credits: '22,000 积分/月', monthly: 299, yearly: 2870, badge: '最受欢迎' },
  { id: 'plan_4', name: '旗舰版', credits: '52,500 积分/月', monthly: 499, yearly: 4788 }
]
/** 套餐可选项总数 = 3 档 × 月付 / 年付 */
const memberPlanTotal = planDefs.length * 2
/** 可选积分加油包（对齐「积分加油包」当前在售：体验包 / 常用包 / 专业包） */
interface CreditPackOpt { id: string; name: string; price: string; credits: string; badge?: string }
const creditPackOpts: CreditPackOpt[] = [
  { id: 'pack_1', name: '体验包', price: '¥45', credits: '500 积分' },
  { id: 'pack_2', name: '常用包', price: '¥168', credits: '2,000 积分' },
  { id: 'pack_3', name: '专业包', price: '¥600', credits: '8,000 积分', badge: '超值' }
]
/** 已选套餐行：同一套餐的月付 / 年付各占一行（key = planId:cycle），分别配置被推荐人折扣 % 与被推荐人赠送积分 */
interface MemberGiftRow { key: string; planId: string; cycle: Cycle; discount: string; giftPoints: string }
/** 已选加油包行：按所选加油包分别配置被推荐人折扣 % 与被推荐人赠送积分 */
interface CreditGiftRow { packId: string; discount: string; giftPoints: string }

const agModal = reactive<{
  open: boolean
  edit: boolean
  tab: 'free' | 'member' | 'credit'
  /** 免费用户页签：被推荐人注册赠送积分（唯一配置项） */
  freeRegPoints: string
  memberRows: MemberGiftRow[]
  creditRows: CreditGiftRow[]
}>({ open: false, edit: false, tab: 'free', freeRegPoints: '', memberRows: [], creditRows: [] })

function memberKey(planId: string, cycle: Cycle): string { return `${planId}:${cycle}` }
function fmtMoney(n: number): string { return '¥' + n.toLocaleString('en-US') }
function cycleLabel(c: Cycle): string { return c === 'MONTHLY' ? '月付' : '年付' }
function defaultMemberRow(planId: string, cycle: Cycle): MemberGiftRow {
  return { key: memberKey(planId, cycle), planId, cycle, discount: '', giftPoints: '' }
}
function defaultCreditRow(packId: string): CreditGiftRow {
  return { packId, discount: '', giftPoints: '' }
}
function planName(id: string): string { return planDefs.find(p => p.id === id)?.name ?? '' }
function planSpec(id: string, cycle: Cycle): string {
  const p = planDefs.find(x => x.id === id)
  if (!p) return ''
  return cycle === 'MONTHLY'
    ? `¥${p.monthly}/月 · ${p.credits} · 30 天`
    : `¥${p.yearly.toLocaleString('en-US')}/年 · ${p.credits} · 365 天`
}
function packName(id: string): string { return creditPackOpts.find(p => p.id === id)?.name ?? '' }
function packSpec(id: string): string {
  const p = creditPackOpts.find(x => x.id === id)
  return p ? `${p.price} · ${p.credits}` : ''
}
function isMemberPicked(planId: string, cycle: Cycle): boolean { return agModal.memberRows.some(r => r.key === memberKey(planId, cycle)) }
function planPickCount(planId: string): number { return agModal.memberRows.filter(r => r.planId === planId).length }
function isCreditPicked(id: string): boolean { return agModal.creditRows.some(r => r.packId === id) }
/** 多选套餐（月付 / 年付分别勾选）：勾选即追加一行赠送配置，取消勾选即从列表移除（按套餐顺序、同套餐月付在前年付在后排序） */
function toggleMemberPlan(planId: string, cycle: Cycle): void {
  const key = memberKey(planId, cycle)
  const i = agModal.memberRows.findIndex(r => r.key === key)
  if (i >= 0) { agModal.memberRows.splice(i, 1); closeBulkIfEmpty(); return }
  if (!planDefs.some(p => p.id === planId)) return
  agModal.memberRows.push(defaultMemberRow(planId, cycle))
  const order = (r: MemberGiftRow): number => planDefs.findIndex(p => p.id === r.planId) * 2 + (r.cycle === 'MONTHLY' ? 0 : 1)
  agModal.memberRows.sort((a, b) => order(a) - order(b))
}
function removeMemberRow(key: string): void {
  const i = agModal.memberRows.findIndex(r => r.key === key)
  if (i >= 0) agModal.memberRows.splice(i, 1)
  closeBulkIfEmpty()
}
/** 多选积分加油包：勾选即追加一行赠送配置，取消勾选即从列表移除（保持加油包展示顺序） */
function toggleCreditPack(id: string): void {
  const i = agModal.creditRows.findIndex(r => r.packId === id)
  if (i >= 0) { agModal.creditRows.splice(i, 1); closeBulkIfEmpty(); return }
  if (!creditPackOpts.some(p => p.id === id)) return
  agModal.creditRows.push(defaultCreditRow(id))
  agModal.creditRows.sort((a, b) => creditPackOpts.findIndex(p => p.id === a.packId) - creditPackOpts.findIndex(p => p.id === b.packId))
}
function removeCreditRow(id: string): void {
  const i = agModal.creditRows.findIndex(r => r.packId === id)
  if (i >= 0) agModal.creditRows.splice(i, 1)
  closeBulkIfEmpty()
}

/* ---------- 批量设置：把同一组赠送值一键写入当前已选的全部行（留空的项保持原值不变） ---------- */
type BulkTab = 'member' | 'credit'
const bulk = reactive<{ open: boolean; tab: BulkTab; discount: string; giftPoints: string }>({
  open: false, tab: 'member', discount: '', giftPoints: ''
})
function isBulkOpen(tab: BulkTab): boolean { return bulk.open && bulk.tab === tab }
function resetBulkFields(): void { bulk.discount = ''; bulk.giftPoints = '' }
function toggleBulk(tab: BulkTab): void {
  if (bulk.open && bulk.tab === tab) { closeBulk(); return }
  bulk.tab = tab
  bulk.open = true
  resetBulkFields()
}
function closeBulk(): void { bulk.open = false; resetBulkFields() }
function clearBulk(): void { resetBulkFields() }
/** 当前页签已选行为空时自动收起批量设置面板 */
function closeBulkIfEmpty(): void {
  if (!bulk.open) return
  if ((bulk.tab === 'member' && !agModal.memberRows.length) || (bulk.tab === 'credit' && !agModal.creditRows.length)) closeBulk()
}
/** 取首行值：把第一行的当前配置填入批量输入框（不自动应用，便于在首行基础上微调后统一） */
function fillBulkFromFirst(tab: BulkTab): void {
  if (tab === 'member') {
    const f = agModal.memberRows[0]
    if (!f) return
    bulk.discount = f.discount; bulk.giftPoints = f.giftPoints
  } else {
    const f = agModal.creditRows[0]
    if (!f) return
    bulk.discount = f.discount; bulk.giftPoints = f.giftPoints
  }
}
/** 应用到全部：只写入已填写的项，留空的项保持各行原值 */
function applyBulk(tab: BulkTab): void {
  const dc = bulk.discount.trim(); const gp = bulk.giftPoints.trim()
  if (tab === 'member') {
    const n = agModal.memberRows.length
    if (!n) return
    const parts: string[] = []
    if (dc) parts.push(`被推荐人折扣 ${dc}%`)
    if (gp) parts.push(`被推荐人赠送积分 ${gp}`)
    if (!parts.length) { ElMessage.warning('请至少填写一项要批量设置的内容'); return }
    agModal.memberRows.forEach(r => {
      if (dc) r.discount = dc
      if (gp) r.giftPoints = gp
    })
    ElMessage.success(`已批量设置全部 ${n} 项（含月付 / 年付）：${parts.join('、')}`)
    return
  }
  const n = agModal.creditRows.length
  if (!n) return
  const parts: string[] = []
  if (dc) parts.push(`被推荐人折扣 ${dc}%`)
  if (gp) parts.push(`被推荐人赠送积分 ${gp}`)
  if (!parts.length) { ElMessage.warning('请至少填写一项要批量设置的内容'); return }
  agModal.creditRows.forEach(r => {
    if (dc) r.discount = dc
    if (gp) r.giftPoints = gp
  })
  ElMessage.success(`已批量设置全部 ${n} 项：${parts.join('、')}`)
}

function openAgModal(edit = false): void {
  agModal.edit = edit
  agModal.tab = 'free'
  agModal.freeRegPoints = edit ? '200' : ''
  closeBulk()
  // 编辑：回显多选套餐（同一套餐月付 / 年付各一行、分别配置折扣与赠送积分）与加油包；创建：默认带出标准版·月付，所有输入框默认为空（仅占位提示），加油包为空（展示空态）
  agModal.memberRows = edit
    ? [
        { key: 'plan_2:MONTHLY', planId: 'plan_2', cycle: 'MONTHLY', discount: '10', giftPoints: '1000' },
        { key: 'plan_2:YEARLY', planId: 'plan_2', cycle: 'YEARLY', discount: '15', giftPoints: '3000' },
        { key: 'plan_3:YEARLY', planId: 'plan_3', cycle: 'YEARLY', discount: '15', giftPoints: '2000' }
      ]
    : [defaultMemberRow('plan_2', 'MONTHLY')]
  agModal.creditRows = edit
    ? [
        { packId: 'pack_2', discount: '5', giftPoints: '500' },
        { packId: 'pack_3', discount: '10', giftPoints: '1200' }
      ]
    : []
  agModal.open = true
}
function closeAgModal(): void { agModal.open = false; closeBulk() }
function saveAgModal(): void {
  const f = agModal.freeRegPoints.trim() || '0'
  const m = agModal.memberRows.length
  const c = agModal.creditRows.length
  closeAgModal()
  ElMessage.success(`已保存：免费用户注册赠送积分 ${f}、套餐配置 ${m} 项（含月付 / 年付）、加油包配置 ${c} 项（被推荐人折扣与赠送积分按所选套餐 / 周期 / 加油包分别生效）；推荐码未填写时自动生成并查重；返佣比例 ≤ 70% 校验通过`)
}

/* ---------- 代理邀请提现（待审核行可同意 / 拒绝） ---------- */
type Tone = 'stt-ok' | 'stt-warn' | 'stt-fail'
/** 提现金额（本次申请提现的积分数量，与表格「提现金额」列同口径）；amount 为折算金额（¥，按 100 积分 = ¥4.90 折算） */
interface CashRow {
  phone: string; nick: string; code: string; applyTime: string; cashAmount: string; amount: string; channel: string
  cashStatus: string; cashTone: Tone; auditStatus: string; auditTone: Tone
  auditNote: string; auditor: string; flowNo: string; thirdNo: string
  /** 是否待审核（待审核行展示 同意 / 拒绝 操作） */
  pending: boolean
}
const cashRows = reactive<CashRow[]>([
  { phone: '13922885025', nick: '【kol合作】时习咨询·paul（tk解锁机构）', code: 'M2K4X9', applyTime: '2026-12-17 16:29:19', cashAmount: '2,820', amount: '¥138.40', channel: '微信', cashStatus: '提现成功', cashTone: 'stt-ok', auditStatus: '同意', auditTone: 'stt-ok', auditNote: '同意', auditor: '陆彤', flowNo: '202611011629194576', thirdNo: '13100041001750158058416206112…', pending: false },
  { phone: '13922885025', nick: '【kol合作】时习咨询·paul（tk解锁机构）', code: 'M2K4X9', applyTime: '2026-12-17 16:29:12', cashAmount: '10,204', amount: '¥500.00', channel: '微信', cashStatus: '提现成功', cashTone: 'stt-ok', auditStatus: '同意', auditTone: 'stt-ok', auditNote: '同意', auditor: '陆彤', flowNo: '2026110116291234508', thirdNo: '13100061005890158058416206112…', pending: false },
  { phone: '15395056910', nick: '【商务合作】科灯导航', code: '0ZK9P1', applyTime: '2026-12-16 14:28:07', cashAmount: '2,041', amount: '¥100.00', channel: '微信', cashStatus: '提现成功', cashTone: 'stt-ok', auditStatus: '同意', auditTone: 'stt-ok', auditNote: '同意', auditor: '陆彤', flowNo: '202610031428065833', thirdNo: '13100000910060158058416206101…', pending: false },
  { phone: '16675180064', nick: '彭', code: 'QW8RT3', applyTime: '2026-12-15 16:10:51', cashAmount: '9,917', amount: '¥485.92', channel: '微信', cashStatus: '提现成功', cashTone: 'stt-ok', auditStatus: '同意', auditTone: 'stt-ok', auditNote: '同意', auditor: '曹佩珊', flowNo: '202607231610512774', thirdNo: '13100020609410158058416206072…', pending: false },
  { phone: '15395056910', nick: '【商务合作】科灯导航', code: '0ZK9P1', applyTime: '2026-12-14 11:36:57', cashAmount: '2,645', amount: '¥129.62', channel: '微信', cashStatus: '提现中', cashTone: 'stt-warn', auditStatus: '待审核', auditTone: 'stt-warn', auditNote: '-', auditor: '-', flowNo: '202607011136576077', thirdNo: '-', pending: true },
  { phone: '16675180064', nick: '彭', code: 'QW8RT3', applyTime: '2026-12-13 10:40:38', cashAmount: '7,419', amount: '¥363.52', channel: '微信', cashStatus: '提现成功', cashTone: 'stt-ok', auditStatus: '同意', auditTone: 'stt-ok', auditNote: '同意', auditor: '曹佩珊', flowNo: '202605201040377587', thirdNo: '13100060408160158058416206052…', pending: false }
])

const audit = reactive<{ open: boolean; ok: boolean; rowIndex: number; comment: string; tip: string }>({
  open: false, ok: true, rowIndex: -1, comment: '', tip: ''
})
const auditTextarea = ref<HTMLTextAreaElement | null>(null)
const auditView = computed(() => {
  const r = audit.rowIndex >= 0 ? cashRows[audit.rowIndex] : undefined
  if (!r) return null
  const ok = audit.ok
  return {
    title: ok ? '提现审核 · 同意' : '提现审核 · 拒绝',
    label: ok ? '审核意见（选填）' : '拒绝原因（必填）',
    placeholder: ok ? '如：资料核对无误，同意打款' : '请填写拒绝原因，将展示给推荐人',
    btnText: ok ? '确认同意' : '确认拒绝',
    btnClass: ok ? 'btn-primary' : 'btn-danger',
    info: [
      { label: '推荐人', value: r.phone + ' · ' + r.nick, plain: false },
      { label: '申请时间', value: r.applyTime, plain: false },
      { label: '提现金额', value: r.cashAmount, plain: false },
      { label: '折算金额', value: r.amount, plain: false },
      { label: '提现渠道', value: r.channel, plain: false },
      { label: '提现流水号', value: r.flowNo, plain: true }
    ]
  }
})
function auditAgent(ok: boolean, rowIndex: number): void {
  audit.ok = ok
  audit.rowIndex = rowIndex
  audit.comment = ''
  audit.tip = ''
  audit.open = true
  void nextTick(() => { auditTextarea.value?.focus() })
}
function closeAudit(): void { audit.open = false }
function confirmAudit(): void {
  const c = audit.comment.trim()
  if (!audit.ok && !c) {
    audit.tip = '拒绝提现需填写拒绝原因'
    auditTextarea.value?.focus()
    return
  }
  const row = cashRows[audit.rowIndex]
  if (row) {
    if (audit.ok) {
      row.auditStatus = '同意'
      row.auditTone = 'stt-ok'
      row.auditNote = c || '同意'
    } else {
      row.cashStatus = '已驳回'
      row.cashTone = 'stt-fail'
      row.auditStatus = '已拒绝'
      row.auditTone = 'stt-fail'
      row.auditNote = c
    }
    row.auditor = '郑桂锋'
    row.pending = false
  }
  const approved = audit.ok
  closeAudit()
  showToast(approved ? '已同意提现申请，进入打款流程' : '已拒绝提现申请，积分退回推荐人可提现余额')
}
</script>
