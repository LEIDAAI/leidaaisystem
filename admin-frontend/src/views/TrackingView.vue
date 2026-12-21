<template>
  <div class="wb-page wb-track">
    <div class="sub-head">
      <p class="page-desc">记录前台 Agent 工作台的专家/技能使用、报告下载与表格导出行为。使用量以「开始查询」发送为准；对话内容仅管理员角色可见。</p>
      <span class="demo-tag">演示数据 · 正式版接入真实埋点 API</span>
    </div>

    <div class="tabs" style="margin-bottom:12px">
      <button class="tab" :class="{ active: trackTab === 'evt' }" @click="switchTrackTab('evt')">事件明细<span class="t-cnt">3,250 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'skl' }" @click="switchTrackTab('skl')">技能明细<span class="t-cnt">310 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'mcpd' }" @click="switchTrackTab('mcpd')">MCP明细<span class="t-cnt">128 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'rdl' }" @click="switchTrackTab('rdl')">报告明细<span class="t-cnt">23 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'exp' }" @click="switchTrackTab('exp')">专家明细<span class="t-cnt">402 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'rex' }" @click="switchTrackTab('rex')">导出明细<span class="t-cnt">17 条</span></button>
    </div>

    <div class="filter-bar">
      <div class="f-item"><label>用户类型</label><select v-model="trackFilters.userType"><option>全部</option><option>有维AI 用户</option><option>内部人员</option></select></div>
      <div class="f-item"><label>事件类型</label><select v-model="trackFilters.eventType"><option>全部</option><option>对话发送（使用量）</option><option>报告下载</option><option>表格导出</option><option>报告生成</option><option>MCP 接入操作</option><option>辅助漏斗事件</option></select></div>
      <div class="f-item"><label>页面</label><select v-model="trackFilters.page"><option>全部</option><option>Agent 工作台</option><option>MCP 接入页</option><option>定价页</option></select></div>
      <div class="f-item"><label>平台</label><select v-model="trackFilters.platform"><option>全部</option><option>全平台</option><option>1688</option><option>亚马逊</option><option>TEMU</option><option>TikTok</option><option>OZON</option></select></div>
      <div class="f-item"><label>专家</label><select v-model="trackFilters.expert"><option>全部</option><option>全平台选品总专家</option><option>1688 选品专家</option><option>亚马逊选品专家</option><option>TikTok 选品专家</option><option>TEMU 选品专家</option><option>OZON 选品专家</option></select></div>
      <div class="f-item"><label>用户</label><input v-model="trackFilters.user" placeholder="手机号 / 昵称 / ID"></div>
      <div class="f-item"><label>日期</label><input type="date" v-model="trackFilters.dateFrom"><span style="color:var(--muted)">至</span><input type="date" v-model="trackFilters.dateTo"></div>
      <span class="f-actions">
        <button class="btn btn-primary" @click="trackSearch">查询</button>
        <button class="btn btn-ghost" @click="trackReset">重置</button>
      </span>
    </div>
    <div class="filter-echo"><span class="fe-dot"></span><span><b>{{ echoPrefix }}</b>：{{ echoBody }} <span class="fe-sub">切换标签自动沿用上一标签的筛选条件并重新查询</span></span></div>

    <div class="kpi-row">
      <div class="kpi"><div class="k-label">今日事件数</div><div class="k-value">86</div><div class="k-sub">较昨日 <b class="up">+18%</b></div></div>
      <div class="kpi"><div class="k-label">活跃用户</div><div class="k-value">12</div><div class="k-sub">含内部 <b>3</b> 人</div></div>
      <div class="kpi"><div class="k-label">对话发送（使用量）</div><div class="k-value">41</div><div class="k-sub">较昨日 <b class="down">-6%</b></div></div>
      <div class="kpi"><div class="k-label">报告下载</div><div class="k-value">23</div><div class="k-sub">较昨日 <b class="up">+32%</b></div></div>
      <div class="kpi"><div class="k-label">表格导出</div><div class="k-value">17</div><div class="k-sub">共导出 <b>2,463</b> 条商品</div></div>
      <div class="kpi"><div class="k-label">导出成功率</div><div class="k-value">94%</div><div class="k-sub">失败 1 次（MCP 超时）</div></div>
    </div>

    <!-- ① 事件明细 -->
    <div class="table-panel" v-show="trackTab === 'evt'">
      <div class="panel-head"><h3>事件明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 3,250 条 · 当前筛选出 12 条</small></h3><span style="font-size:11px;color:var(--muted)">点击「对话」查看此次对话完整内容（仅管理员可见）</span></div>
      <div class="table-scroll">
        <table>
        <thead><tr><th>时间</th><th>用户</th><th>事件</th><th>对象 / 平台</th><th>页面</th><th>专家</th><th>对话内容 / 行为说明</th><th>操作</th></tr></thead>
        <tbody>
          <tr><td>12-18 11:02</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="evt-tag evt-mcp">复制密钥</span></td><td class="obj-cell"><span class="type-tag type-expert" style="background:#B95B1F">MCP</span><span class="plat-tag">全平台</span><span class="obj-name">访问密钥</span></td><td><span class="plat-tag">MCP 页</span></td><td>—</td><td class="qtext">复制访问密钥 m2_1p80ed…（全平台授权）</td><td><button class="link-btn" @click="openDrawer(0)">详情</button></td></tr>
          <tr class="internal"><td>12-18 10:48</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td class="obj-cell"><span class="type-tag" style="background:#B95B1F;color:#fff">MCP</span><span class="plat-tag">TikTok</span><span class="obj-name">平台接入地址</span></td><td><span class="plat-tag">MCP 页</span></td><td>—</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/tiktok</td><td><button class="link-btn" @click="openDrawer(1)">详情</button></td></tr>
          <tr><td>12-18 10:31</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td class="obj-cell"><span class="type-tag" style="background:#B95B1F;color:#fff">MCP</span><span class="plat-tag">全平台</span><span class="obj-name">聚合接入地址</span></td><td><span class="plat-tag">MCP 页</span></td><td>—</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/all</td><td><button class="link-btn" @click="openDrawer(2)">详情</button></td></tr>

          <tr><td>12-18 10:21</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="evt-tag evt-send">对话发送</span></td><td class="obj-cell"><span class="type-tag type-skill">技能</span><span class="plat-tag">TikTok</span><span class="obj-name">达人带货分析</span></td><td><span class="plat-tag">工作台</span></td><td>TikTok选品专家</td><td class="qtext">查一下TikTok美区达人 @tabitha 把这个账号的带货数据</td><td><button class="link-btn" @click="openDrawer(3)">对话</button></td></tr>
          <tr class="internal"><td>12-18 10:02</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="evt-tag evt-ex">表格导出</span></td><td class="obj-cell"><span class="type-tag type-report">报告</span><span class="plat-tag">TEMU</span><span class="obj-name">宠物用品选品报告</span></td><td><span class="plat-tag">工作台</span></td><td>TEMU选品专家</td><td class="qtext">导出 120 条商品（点击事件，接口成功）</td><td><button class="link-btn" @click="openDrawer(4)">对话</button></td></tr>
          <tr><td>12-18 09:58</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span><span style="background:#FBF3E4;color:#B9822B;font-size:10px;padding:1px 5px;border-radius:8px;margin-left:4px">内部</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="evt-tag evt-send">对话发送</span></td><td class="obj-cell"><span class="type-tag type-expert">专家</span><span class="plat-tag">亚马逊</span><span class="obj-name">直接输入</span></td><td><span class="plat-tag">工作台</span></td><td>亚马逊选品专家</td><td class="qtext">找30天宠物猫狗类目销量500-5000、近30天上架的品</td><td><button class="link-btn" @click="openDrawer(5)">对话</button></td></tr>
          <tr><td>12-18 09:47</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="evt-tag evt-dl">报告下载</span></td><td class="obj-cell"><span class="type-tag type-report">报告</span><span class="plat-tag">TikTok</span><span class="obj-name">达人带货分析报告</span></td><td><span class="plat-tag">工作台</span></td><td>TikTok选品专家</td><td class="qtext">下载格式 HTML（接口成功）</td><td><button class="link-btn" @click="openDrawer(3)">对话</button></td></tr>
          <tr><td>12-18 09:31</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="evt-tag evt-aux">选定专家</span></td><td class="obj-cell"><span class="type-tag type-skill">技能</span><span class="plat-tag">1688</span><span class="obj-name">图搜寻源</span></td><td><span class="plat-tag">工作台</span></td><td>1688选品专家</td><td class="qtext">（辅助事件，未发送）</td><td><button class="link-btn" @click="openDrawer(6)">对话</button></td></tr>
          <tr><td>12-18 09:25</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="evt-tag evt-mcp">查看套餐</span></td><td class="obj-cell"><span class="type-tag" style="background:#8A6D1D;color:#fff">套餐</span><span class="plat-tag">全平台</span><span class="obj-name">专业版套餐</span></td><td><span class="plat-tag">定价页</span></td><td>—</td><td class="qtext">查看专业版套餐详情（积分额度 / 模型权限 / 并发数）</td><td><button class="link-btn" @click="openDrawer(11)">详情</button></td></tr>
          <tr><td>12-18 09:20</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="evt-tag evt-mcp">升级点击</span></td><td class="obj-cell"><span class="type-tag" style="background:#8A6D1D;color:#fff">套餐</span><span class="plat-tag">全平台</span><span class="obj-name">专业版套餐</span></td><td><span class="plat-tag">定价页</span></td><td>—</td><td class="qtext">点击「立即升级」跳转支付页（未完成付款）</td><td><button class="link-btn" @click="openDrawer(12)">详情</button></td></tr>
          <tr><td>12-18 09:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="evt-tag evt-gen">报告生成</span></td><td class="obj-cell"><span class="type-tag type-report">报告</span><span class="plat-tag">亚马逊</span><span class="obj-name">高可调节书桌竞品报告</span></td><td><span class="plat-tag">工作台</span></td><td>亚马逊选品专家</td><td class="qtext">给我找一些高度可调节的书桌，但不能是图片所示的</td><td><button class="link-btn" @click="openDrawer(7)">对话</button></td></tr>
          <tr><td>12-18 08:55</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="evt-tag evt-ex">表格导出</span></td><td class="obj-cell"><span class="type-tag type-report">报告</span><span class="plat-tag">TikTok</span><span class="obj-name">直播家居选品报告</span></td><td><span class="plat-tag">工作台</span></td><td>TikTok选品专家</td><td class="qtext">导出 86 条商品（接口失败：MCP 超时）</td><td><button class="link-btn" @click="openDrawer(8)">对话</button></td></tr>
          <tr class="internal"><td>12-17 18:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span><span style="background:#FBF3E4;color:#B9822B;font-size:10px;padding:1px 5px;border-radius:8px;margin-left:4px">内部</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="evt-tag evt-send">对话发送</span></td><td class="obj-cell"><span class="type-tag type-skill">技能</span><span class="plat-tag">1688</span><span class="obj-name">供应商分析</span></td><td><span class="plat-tag">工作台</span></td><td>1688选品专家</td><td class="qtext">我是LOTMI跨境买家帮我在1688上找高客单价利润高的货品</td><td><button class="link-btn" @click="openDrawer(9)">对话</button></td></tr>
          <tr><td>12-17 17:22</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="evt-tag evt-dl">报告下载</span></td><td class="obj-cell"><span class="type-tag type-report">报告</span><span class="plat-tag">OZON</span><span class="obj-name">俄区店铺体检报告</span></td><td><span class="plat-tag">工作台</span></td><td>OZON选品专家</td><td class="qtext">下载格式 PDF（接口成功）</td><td><button class="link-btn" @click="openDrawer(10)">对话</button></td></tr>
        </tbody>
      </table>
      </div>
      <div class="table-foot"><span class="tf-info">共 3,250 条记录 · 当前筛选出 12 条</span><div class="pager"><span class="pg-total">共 1 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-btn" disabled title="下一页">›</button><button class="pg-btn" disabled title="末页">»</button></div></div>
    </div>

    <!-- ② 技能明细 -->
    <div v-show="trackTab === 'skl'">
      <div class="panel funnel" style="margin-bottom:12px">
        <div class="name-head">
          <h3>技能使用明细<small>近 14 天 · 按技能名称统计 · 共 310 次</small></h3>
          <span class="name-note">漏斗：点击「使用技能」310 · 弹窗选定专家 245 · 开始查询 256</span>
        </div>
        <div class="name-scroll">
          <div v-for="(s, si) in skillBreakdown" :key="s.name" class="name-row" :title="`${s.name} · ${s.expert} · ${s.count} 次`">
            <span class="name-idx">{{ si + 1 }}</span>
            <span class="name-title">{{ s.name }}<em>{{ s.expert }} · {{ s.platform }}</em></span>
            <div class="name-track"><div class="name-fill" :style="{ width: s.pct + '%', background: s.color }"></div></div>
            <span class="name-count">{{ s.count }} 次</span>
          </div>
        </div>
      </div>
      <div class="table-panel">
        <div class="panel-head"><h3>技能明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 310 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：技能名称 / 所属专家 / 平台 / 用户 / 行为 / 结果</span></div>
        <div class="table-scroll">
          <table>
          <thead><tr><th>时间</th><th>用户</th><th>技能名称</th><th>所属专家</th><th>平台</th><th>行为</th><th>结果</th></tr></thead>
          <tbody>
            <tr><td>12-18 10:21</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><b>达人带货分析</b></td><td>TikTok 选品专家</td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 10:20</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><b>达人带货分析</b></td><td>TikTok 选品专家</td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-aux">选定专家</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 10:19</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><b>达人带货分析</b></td><td>TikTok 选品专家</td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-dl">点击「使用技能」</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:31</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><b>图搜寻源</b></td><td>1688 选品专家</td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-aux">选定专家</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:30</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><b>图搜寻源</b></td><td>1688 选品专家</td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-dl">点击「使用技能」</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><b>竞品分析</b></td><td>亚马逊选品专家</td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-18 08:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><b>商品筛选</b></td><td>亚马逊选品专家</td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-17 18:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><b>供应商分析</b></td><td>1688 选品专家</td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
          </tbody>
        </table>
        </div>
        <div class="table-foot"><span class="tf-info">近 14 天共 310 次技能触达（点击 310 · 选定 245 · 开始查询 256）</span><div class="pager"><span class="pg-total">共 31 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">31</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ③ MCP明细 -->
    <div class="table-panel" v-show="trackTab === 'mcpd'">
      <div class="panel-head"><h3>MCP明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 128 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：平台 / 操作类型 / 接入方式 / 用户 / 说明 / 结果</span></div>
      <div class="table-scroll">
        <table>
        <thead><tr><th>时间</th><th>用户</th><th>平台</th><th>操作类型</th><th>接入方式</th><th>说明</th><th>结果</th></tr></thead>
        <tbody>
          <tr><td>12-18 11:02</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="plat-tag">全平台</span></td><td><span class="evt-tag evt-mcp">复制密钥</span></td><td>聚合接入</td><td class="qtext">复制访问密钥 m2_1p80ed…（全平台授权）</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 10:48</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td>单平台接入</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/tiktok</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 10:31</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="plat-tag">全平台</span></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td>聚合接入</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/all</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 09:55</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-mcp">复制配置</span></td><td>单平台接入</td><td class="qtext">复制 Claude Desktop 配置 JSON</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 09:34</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="plat-tag">TEMU</span></td><td><span class="evt-tag evt-aux">查看接入文档</span></td><td>—</td><td class="qtext">查看「Cursor 接入」指引</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 17:05</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="plat-tag">OZON</span></td><td><span class="evt-tag evt-mcp">生成密钥</span></td><td>单平台接入</td><td class="qtext">新建访问密钥 m2_7c31aa…</td><td><span class="stt-ok">成功</span></td></tr>
          <tr class="internal"><td>12-17 16:48</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="plat-tag">全平台</span></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td>聚合接入</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/all</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 15:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-aux">查看接入文档</span></td><td>—</td><td class="qtext">查看「Dify 接入」指引</td><td><span class="stt-ok">成功</span></td></tr>
        </tbody>
      </table>
      </div>
      <div class="table-foot"><span class="tf-info">近 14 天共 128 次 MCP 接入操作（复制密钥 36 · 复制地址 58 · 文档/配置 34）</span><div class="pager"><span class="pg-total">共 13 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">13</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
    </div>

    <!-- ④ 报告明细 -->
    <div class="table-panel" v-show="trackTab === 'rdl'">
      <div class="panel-head"><h3>报告明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 23 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：报告名称 / 平台 / 专家 / 下载人 / 格式 / 结果</span></div>
      <div class="table-scroll">
        <table>
        <thead><tr><th>时间</th><th>报告名称</th><th>平台</th><th>所属专家</th><th>下载人</th><th>行为</th><th>格式</th><th>状态</th></tr></thead>
        <tbody>
          <tr><td>12-18 09:47</td><td><b>达人带货分析报告</b></td><td><span class="plat-tag">TikTok</span></td><td>TikTok 选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="evt-tag evt-dl">下载</span></td><td>HTML</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 10:02</td><td><b>宠物用品选品报告</b></td><td><span class="plat-tag">TEMU</span></td><td>TEMU 选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="evt-tag evt-gen">生成</span></td><td>HTML</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 09:12</td><td><b>高可调节书桌竞品报告</b></td><td><span class="plat-tag">亚马逊</span></td><td>亚马逊选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="evt-tag evt-gen">生成</span></td><td>HTML</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 17:22</td><td><b>俄区店铺体检报告</b></td><td><span class="plat-tag">OZON</span></td><td>OZON 选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="evt-tag evt-dl">下载</span></td><td>PDF</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 16:20</td><td><b>TEMU 宠物用品选品报告</b></td><td><span class="plat-tag">TEMU</span></td><td>TEMU 选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="evt-tag evt-dl">下载</span></td><td>XLSX</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 15:05</td><td><b>亚马逊宠物用品趋势报告</b></td><td><span class="plat-tag">亚马逊</span></td><td>亚马逊选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="evt-tag evt-gen">生成</span></td><td>HTML</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-16 19:30</td><td><b>1688 供应商比价报告</b></td><td><span class="plat-tag">1688</span></td><td>1688 选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="evt-tag evt-dl">下载</span></td><td>PDF</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-16 14:12</td><td><b>TikTok 直播家居选品报告</b></td><td><span class="plat-tag">TikTok</span></td><td>TikTok 选品专家</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="evt-tag evt-dl">下载</span></td><td>HTML</td><td><span class="stt-fail">失败</span></td></tr>
        </tbody>
      </table>
      </div>
      <div class="table-foot"><span class="tf-info">近 14 天共 23 条（生成 9 · 下载 14）· 失败 1 次</span><div class="pager"><span class="pg-total">共 3 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
    </div>

    <!-- ⑤ 专家明细 -->
    <div v-show="trackTab === 'exp'">
      <div class="panel funnel" style="margin-bottom:12px">
        <div class="name-head">
          <h3>专家使用明细<small>近 14 天 · 按专家名称统计 · 共 402 次</small></h3>
          <span class="name-note">漏斗：点击专家卡片 402 · 点「立即使用」193 · 开始查询 217</span>
        </div>
        <div class="name-scroll">
          <div v-for="(s, si) in expertBreakdown" :key="s.name" class="name-row" :title="`${s.name} · ${s.count} 次`">
            <span class="name-idx">{{ si + 1 }}</span>
            <span class="name-title">{{ s.name }}<em>{{ s.platform }}</em></span>
            <div class="name-track"><div class="name-fill" :style="{ width: s.pct + '%', background: s.color }"></div></div>
            <span class="name-count">{{ s.count }} 次</span>
          </div>
        </div>
      </div>
      <div class="table-panel">
        <div class="panel-head"><h3>专家明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 402 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：专家名称 / 平台 / 用户 / 行为 / 说明 / 结果</span></div>
        <div class="table-scroll">
          <table>
          <thead><tr><th>时间</th><th>用户</th><th>专家名称</th><th>平台</th><th>行为</th><th>说明</th><th>结果</th></tr></thead>
          <tbody>
            <tr><td>12-18 10:21</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><b>TikTok 选品专家</b></td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">技能「达人带货分析」发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 10:02</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><b>TEMU 选品专家</b></td><td><span class="plat-tag">TEMU</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">直接输入发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-18 09:58</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><b>亚马逊选品专家</b></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">直接输入发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><b>亚马逊选品专家</b></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-aux">点「立即使用」</span></td><td class="qtext">从专家卡片进入</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:10</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><b>亚马逊选品专家</b></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-dl">点击专家卡片</span></td><td class="qtext">工作台推荐位</td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-17 18:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><b>1688 选品专家</b></td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">技能「供应商分析」发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-17 17:20</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><b>OZON 选品专家</b></td><td><span class="plat-tag">OZON</span></td><td><span class="evt-tag evt-aux">点「立即使用」</span></td><td class="qtext">从专家卡片进入</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-17 16:55</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><b>1688 选品专家</b></td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-dl">点击专家卡片</span></td><td class="qtext">工作台推荐位</td><td><span class="stt-ok">成功</span></td></tr>
          </tbody>
        </table>
        </div>
        <div class="table-foot"><span class="tf-info">近 14 天共 402 次专家触达（点击卡片 402 · 立即使用 193 · 开始查询 217）</span><div class="pager"><span class="pg-total">共 41 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">41</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ⑥ 导出明细 -->
    <div class="table-panel" v-show="trackTab === 'rex'">
      <div class="panel-head"><h3>导出明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 17 次导出 · 展示最近 6 次</small></h3><span style="font-size:11px;color:var(--muted)">导出文件名可点击下载 · 行尾「对话明细」跳转前台对应会话</span></div>
      <div class="table-scroll">
        <table>
        <thead><tr><th>导出时间</th><th>导出文件名</th><th>平台</th><th>所属专家</th><th>导出人</th><th>导出条数</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="(r, ri) in exportRows" :key="ri">
            <td>{{ r.time }}</td>
            <td>
              <button class="file-link" :class="{ 'is-failed': !r.ok }" :title="r.ok ? `点击下载 ${r.file}` : `导出失败（${r.status}），未生成文件`" @click="downloadExport(r)">
                <span class="file-ext" :class="r.ext">{{ r.ext.toUpperCase() }}</span>{{ r.file }}<span v-if="r.ok" class="file-dl">↓</span>
              </button>
            </td>
            <td><span class="plat-tag">{{ r.platform }}</span></td>
            <td>{{ r.expert }}</td>
            <td><div class="ucell"><div class="u-line1"><span class="uphone">{{ r.phone }}</span><span class="unick">{{ r.nick }}</span></div><div class="u-line2"><span class="uplan">{{ r.plan }}</span><span class="uexp" :class="r.expTone">{{ r.exp }}</span><span class="ucred">{{ r.cred }}</span></div></div></td>
            <td>{{ r.count }} 条</td>
            <td><span :class="r.ok ? 'stt-ok' : 'stt-fail'">{{ r.status }}</span></td>
            <td><button class="link-btn" title="跳转到前台对应会话的对话明细" @click="openExportChat(r)">对话明细 ↗</button></td>
          </tr>
        </tbody>
      </table>
      </div>
      <div class="table-foot"><span class="tf-info">近 14 天共导出 17 次 · 2,463 条商品（失败 1 次）</span><div class="pager"><span class="pg-total">共 3 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
    </div>
  

    <!-- ===== 对话内容追溯抽屉 ===== -->
    <div class="drawer-mask" :class="{ show: drawerOpen }" @click="closeDrawer"></div>
    <aside class="drawer" :class="{ open: drawerOpen }">
      <div class="drawer-head"><h3>对话内容追溯</h3><button class="drawer-close" @click="closeDrawer">×</button></div>
      <div class="drawer-body">
        <div class="d-meta">
          <span><b>时间：</b>{{ drawerView.time }}</span>
          <span><b>用户：</b>{{ drawerView.user }}</span>
          <span><b>事件：</b>{{ drawerView.event }}</span>
          <span><b>来源：</b>{{ drawerView.source }}</span>
        </div>
        <div v-if="drawerView.hasFlow" class="d-section">
          <h4>分析过程与结果</h4>
          <div class="d-flow">
            <div class="d-flow-inner">
              <template v-for="(st, si) in drawerView.flowItems" :key="si">
                <div v-if="st.user" class="fd-user-row">
                  <div class="fd-user">{{ st.text }}</div>
                  <button v-if="drawerView.canJump && si === 0" class="dialog-jump-btn" title="新标签页打开前台该用户这次对话，并定位到这条消息" @click="jumpToDialogMessage">对话跳转 ↗</button>
                </div>
                <div v-else class="fd-step"><span class="fd-no">✓</span><div class="fd-body"><b>分析：</b>{{ st.text }}</div></div>
              </template>
              <div v-if="drawerView.aiLines.length" class="fd-result">
                <div class="fr-h">分析结果</div>
                <div v-for="(line, li) in drawerView.aiLines" :key="li">{{ line }}</div>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="d-section">
          <h4>事件说明</h4>
          <div class="d-ai">{{ drawerView.eventText }}</div>
        </div>
        <div v-if="drawerView.timingItems.length" class="d-timebar">
          <div v-for="(tb, ti) in drawerView.timingItems" :key="ti" class="tb">
            <div class="t-label">{{ tb.label }}</div><div class="t-val">{{ tb.value }}</div>
          </div>
        </div>
        <div v-if="drawerView.hasReport" class="d-section">
          <h4>产出报告（可直接预览）</h4>
          <div class="report-card">
            <div class="rc-head"><span class="type-tag type-report">报告</span><span class="rc-title">{{ drawerView.reportName }}</span></div>
            <div style="font-size:11px;color:var(--muted)">{{ drawerView.reportMeta }}</div>
            <div style="font-size:12px;line-height:1.8;margin-top:6px;color:var(--text)">
              <div v-for="(line, li) in drawerView.reportPreview" :key="li">{{ line }}</div>
            </div>
            <div class="rc-actions">
              <button class="rc-btn primary" @click="openReport(drawerReport)">预览报告</button>
              <button class="rc-btn" @click="notify('正式版行为：下载报告原件，演示环境不真实下载')">下载原件</button>
            </div>
          </div>
        </div>
        <div v-if="drawerView.costRows.length" class="d-section">
          <h4>消耗积分明细</h4>
          <table class="cost-table">
            <thead><tr><th>类型 / 模型</th><th>工具</th><th>输入 Token</th><th>倍数</th><th>分摊积分</th><th>成本</th><th>折算金额</th></tr></thead>
            <tbody>
              <tr v-for="(c, ci) in drawerView.costRows" :key="ci"><td v-for="(x, xi) in c" :key="xi">{{ x }}</td></tr>
            </tbody>
          </table>
          <div class="cost-note">合计：{{ drawerView.costTotal }}。口径与「消耗明细」页一致；金额为模型/服务成本折算，非用户扣费。</div>
        </div>
        <div class="d-section">
          <h4>行为链路</h4>
          <div class="d-chain">
            <div v-for="(c, ci) in drawerView.chainItems" :key="ci" :class="c.ok ? 'c-ok' : 'c-no'">{{ c.ok ? '● ' : '○ ' }}{{ c.text }}</div>
          </div>
        </div>
        <div style="text-align:right">
          <button class="btn btn-ghost" @click="closeDrawer">关闭</button>
          <button class="btn btn-primary" @click="goFrontend">到前台查看完整会话 ↗</button>
        </div>
      </div>
    </aside>

    <!-- ===== 报告预览弹窗（仿前台报告样式） ===== -->
    <div v-if="reportView" class="rpt-mask show" @click.self="closeReport">
      <div class="rpt-modal" style="display:flex">
        <div class="rpt-modal-head">
          <span class="rt">{{ reportView.filename }}</span>
          <button class="drawer-close" @click="closeReport">×</button>
        </div>
        <div class="rpt-modal-body">
          <div class="rpt-title">{{ reportView.title }}</div>
          <div class="rpt-sub">{{ reportView.sub }}</div>
          <div class="rpt-tags"><span v-for="(t, ti) in reportView.tags" :key="ti" class="rpt-tag">{{ t }}</span></div>
          <div class="rpt-kpis">
            <div v-for="(k, ki) in reportView.kpis" :key="ki" class="rpt-kpi">
              <div class="rk-label">{{ k[0] }}</div>
              <div class="rk-value">{{ k[1] }}</div>
              <div class="rk-sub">{{ k[2] }}<template v-if="k[3]"><br>{{ k[3] }}</template></div>
            </div>
          </div>
          <div class="rpt-conclusion">
            <div class="rc-h">{{ reportView.conclHead }}</div>
            <div v-for="(t, ti) in reportView.tier" :key="ti" class="rc-tier"><b>{{ t[0] }}</b>：{{ t[1] }}</div>
          </div>
          <div class="rpt-sec-h">TOP 商品明细（节选 5 行）</div>
          <table class="rpt-table">
            <thead><tr><th v-for="(c, ci) in reportView.cols" :key="ci">{{ c }}</th></tr></thead>
            <tbody><tr v-for="(r, ri) in reportView.rows" :key="ri"><td v-for="(c, ci) in r" :key="ci">{{ c }}</td></tr></tbody>
          </table>
          <div style="text-align:center;margin-top:18px">
            <button class="btn btn-ghost" @click="closeReport">关闭预览</button>
            <button class="btn btn-primary" @click="notify('正式版行为：下载报告原件，演示环境不真实下载')">下载原件</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 轻提示 ===== -->
    <div class="track-toast" :class="{ show: !!toast }">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
/**
 * 功能埋点（从《功能埋点-后台效果演示.html》移植）：
 * 6 个明细 Tab（事件 / 技能 / MCP / 报告 / 专家 / 导出）+ 筛选条件跨 Tab 沿用回显；
 * 事件明细行可打开「对话内容追溯」抽屉，抽屉内可预览报告原文、查看积分明细与行为链路。
 * 当前为内嵌演示数据，正式版接入真实埋点 API 后替换取数即可。
 */
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { demoRecords, demoReportData, type DemoRecord, type DemoReport } from '@/constants/workbenchDemoData'
import { createExcelBlob } from '@/utils/excel'

type TrackTabKey = 'evt' | 'skl' | 'mcpd' | 'rdl' | 'exp' | 'rex'
const TRACK_TAB_NAMES: Record<TrackTabKey, string> = {
  evt: '事件明细', skl: '技能明细', mcpd: 'MCP明细', rdl: '报告明细', exp: '专家明细', rex: '导出明细'
}

const trackTab = ref<TrackTabKey>('evt')
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string): void {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2600)
}
onBeforeUnmount(() => { if (toastTimer) clearTimeout(toastTimer) })

/** 筛选条件（对齐演示稿：用户类型 / 事件类型 / 页面 / 平台 / 专家 5 个下拉 + 用户关键词 + 起止日期）；用户类型默认选中「有维AI 用户」 */
const DEFAULT_USER_TYPE = '有维AI 用户'
const trackFilters = reactive({
  userType: DEFAULT_USER_TYPE, eventType: '全部', page: '全部', platform: '全部', expert: '全部',
  user: '', dateFrom: '2026-12-04', dateTo: '2026-12-18'
})
const echoPrefix = ref('当前筛选')
const trackParts = computed<string[]>(() => {
  const f = trackFilters
  const parts: string[] = []
  if (f.userType !== '全部') parts.push('用户类型=' + f.userType)
  if (f.eventType !== '全部') parts.push('事件类型=' + f.eventType)
  if (f.page !== '全部') parts.push('页面=' + f.page)
  if (f.platform !== '全部') parts.push('平台=' + f.platform)
  if (f.expert !== '全部') parts.push('专家=' + f.expert)
  if (f.user.trim()) parts.push('用户=' + f.user.trim())
  if (f.dateFrom && f.dateTo) parts.push('日期 ' + f.dateFrom + ' ~ ' + f.dateTo)
  return parts
})
const echoBody = computed<string>(() => {
  const parts = trackParts.value
  return parts.length ? parts.join(' · ') : '全部条件'
})

function switchTrackTab(t: TrackTabKey): void {
  const prev = trackTab.value
  trackTab.value = t
  if (prev !== t) {
    echoPrefix.value = `已沿用「${TRACK_TAB_NAMES[prev]}」的筛选条件`
    showToast(`已沿用「${TRACK_TAB_NAMES[prev]}」的筛选条件，正在查询「${TRACK_TAB_NAMES[t]}」`)
  } else {
    echoPrefix.value = '当前筛选'
  }
}
function trackSearch(): void {
  echoPrefix.value = '已按筛选条件查询'
  const parts = trackParts.value
  showToast(`已按「${TRACK_TAB_NAMES[trackTab.value]}」筛选条件查询：${parts.length ? parts.join(' · ') : '全部条件'}`)
}
function trackReset(): void {
  trackFilters.userType = DEFAULT_USER_TYPE
  trackFilters.eventType = '全部'
  trackFilters.page = '全部'
  trackFilters.platform = '全部'
  trackFilters.expert = '全部'
  trackFilters.user = ''
  trackFilters.dateFrom = '2026-12-04'
  trackFilters.dateTo = '2026-12-18'
  echoPrefix.value = '当前筛选'
  showToast('已重置筛选条件')
}

/* ---------- 技能 / 专家使用明细（顶部面板：按名称统计，超出高度上下滚动） ---------- */
interface BreakdownRow { name: string; expert: string; platform: string; count: number; pct: number; color: string }
const BREAKDOWN_PALETTE = ['#0E5E52', '#1F7265', '#3E9084', '#5CA79B', '#7FB9AF', '#9BC8C0']
function withBar(items: Array<{ name: string; expert?: string; platform: string; count: number }>): BreakdownRow[] {
  const max = Math.max(...items.map((it) => it.count))
  return items.map((it, i) => ({
    name: it.name,
    expert: it.expert || '',
    platform: it.platform,
    count: it.count,
    pct: Math.max(4, Math.round((it.count / max) * 100)),
    color: BREAKDOWN_PALETTE[Math.min(i, BREAKDOWN_PALETTE.length - 1)]
  }))
}
/** 技能使用明细：近 14 天按技能名称聚合，合计 310 次（与漏斗「点击『使用技能』310」口径一致） */
const skillBreakdown = withBar([
  { name: '达人带货分析', expert: 'TikTok 选品专家', platform: 'TikTok', count: 86 },
  { name: '图搜寻源', expert: '1688 选品专家', platform: '1688', count: 64 },
  { name: '竞品分析', expert: '亚马逊选品专家', platform: '亚马逊', count: 52 },
  { name: '商品筛选', expert: '亚马逊选品专家', platform: '亚马逊', count: 47 },
  { name: '供应商分析', expert: '1688 选品专家', platform: '1688', count: 31 },
  { name: '店铺诊断', expert: 'OZON 选品专家', platform: 'OZON', count: 18 },
  { name: '热销榜', expert: 'TEMU 选品专家', platform: 'TEMU', count: 12 }
])
/** 专家使用明细：近 14 天按专家名称聚合，合计 402 次（与漏斗「点击专家卡片 402」口径一致） */
const expertBreakdown = withBar([
  { name: 'TikTok 选品专家', platform: 'TikTok', count: 96 },
  { name: '亚马逊选品专家', platform: '亚马逊', count: 84 },
  { name: '1688 选品专家', platform: '1688', count: 72 },
  { name: 'TEMU 选品专家', platform: 'TEMU', count: 61 },
  { name: 'OZON 选品专家', platform: 'OZON', count: 48 },
  { name: '全平台选品总专家', platform: '全平台', count: 41 }
])

/* ---------- 导出明细：导出文件下载 + 跳转前台对话明细 ---------- */
interface ExportRow {
  time: string; file: string; ext: 'xlsx' | 'csv'; platform: string; expert: string
  phone: string; nick: string; plan: string; exp: string; expTone: 'ok' | 'soon'; cred: string
  count: number; ok: boolean; status: string; failReason?: string; convId: string
}
const exportRows: ExportRow[] = [
  { time: '12-18 10:02', file: '宠物用品选品报告_TEMU_120条.xlsx', ext: 'xlsx', platform: 'TEMU', expert: 'TEMU 选品专家', phone: '13762429498', nick: '五尺二寸11', plan: '专业版', exp: '到期 2027-02-28', expTone: 'ok', cred: '剩余 8,420 积分', count: 120, ok: true, status: '成功', convId: 'conv-20261218-1002-temu' },
  { time: '12-18 08:55', file: '直播家居选品报告_TikTok_86条.xlsx', ext: 'xlsx', platform: 'TikTok', expert: 'TikTok 选品专家', phone: '17689946861', nick: '有维6861', plan: '运营赠送套餐', exp: '到期 2027-01-11（剩 24 天）', expTone: 'soon', cred: '剩余 51,709 积分', count: 86, ok: false, status: '失败（MCP 超时）', failReason: 'MCP 超时', convId: 'conv-20261218-0855-tiktok' },
  { time: '12-17 18:12', file: '达人带货分析_TikTok_47条.csv', ext: 'csv', platform: 'TikTok', expert: 'TikTok 选品专家', phone: '17689946861', nick: '有维6861', plan: '运营赠送套餐', exp: '到期 2027-01-11（剩 24 天）', expTone: 'soon', cred: '剩余 51,709 积分', count: 47, ok: true, status: '成功', convId: 'conv-20261218-1021-tiktok' },
  { time: '12-17 16:20', file: 'TEMU宠物用品_近30天热销_210条.xlsx', ext: 'xlsx', platform: 'TEMU', expert: 'TEMU 选品专家', phone: '13762429498', nick: '五尺二寸11', plan: '专业版', exp: '到期 2027-02-28', expTone: 'ok', cred: '剩余 8,420 积分', count: 210, ok: true, status: '成功', convId: 'conv-20261217-1620-temu' },
  { time: '12-17 11:05', file: '亚马逊宠物用品_销量500-5000_158条.csv', ext: 'csv', platform: '亚马逊', expert: '亚马逊选品专家', phone: '17607239024', nick: '施昌盛', plan: '内部测试套餐', exp: '到期 长期有效', expTone: 'ok', cred: '剩余 9,999 积分', count: 158, ok: true, status: '成功', convId: 'conv-20261218-0958-amazon' },
  { time: '12-16 20:41', file: '1688高客单价货源_96条.xlsx', ext: 'xlsx', platform: '1688', expert: '1688 选品专家', phone: '13722107654', nick: '栗子喵', plan: '专业版', exp: '到期 2026-12-31（剩 13 天）', expTone: 'soon', cred: '剩余 1,265 积分', count: 96, ok: true, status: '成功', convId: 'conv-20261217-1840-1688' }
]
const FRONTEND_CHAT_URL = 'https://www.youweiai.net/agent/draft'

/** 行尾「对话明细」：新标签页打开前台对应会话的对话明细并定位到导出该文件的对话 */
function openExportChat(r: ExportRow): void {
  window.open(`${FRONTEND_CHAT_URL}?conversationId=${r.convId}`, '_blank')
  showToast(`已在新标签页打开前台对话明细 ${r.convId}，并定位到导出该文件的对话`)
}

const EXPORT_COLS: Array<{ header: string; width: number; kind?: 'text' | 'integer' | 'money' }> = [
  { header: '序号', width: 8, kind: 'integer' },
  { header: '商品标题', width: 42 },
  { header: '平台', width: 10 },
  { header: '价格（元）', width: 12, kind: 'money' },
  { header: '近30天销量', width: 12, kind: 'integer' },
  { header: '评分', width: 8 },
  { header: '店铺 / 供应商', width: 24 },
  { header: '商品链接', width: 46 }
]
const EXPORT_TITLES: Record<string, string[]> = {
  TEMU: ['宠物自动喂食器 2.5L 智能定时定量', '可折叠宠物航空箱 加厚透气', '猫咪自动饮水机 静音循环', '宠物梳毛神器 一键除浮毛', '狗狗牵引绳套装 防爆冲', '宠物智能恒温窝 冬季保暖', '猫咪瓦楞纸抓板 耐磨加大', '宠物除臭喷雾 生物酶分解'],
  TikTok: ['桌面抽屉收纳盒 透明亚克力', '厨房水槽沥水架 不锈钢伸缩', '真空压缩收纳袋 加厚防漏', '车载后备箱收纳箱 折叠款', '衣柜悬挂式收纳袋 六格', '浴室免打孔置物架 太空铝', '旅行压缩收纳包 防水耐磨', '儿童玩具收纳架 多层落地'],
  亚马逊: ['可调节高度书桌 电动升降 120cm', '人体工学办公椅 网布透气', '宠物自动喂食器 APP 远程控制', '不锈钢保温杯 500ml 车载款', '无线蓝牙降噪耳机 40h 续航', '厨房多功能切菜器 12 件套', '瑜伽垫 加厚防滑 10mm', 'LED 化妆镜 三色调光'],
  '1688': ['高客单价不锈钢保温壶 2L 家用', '轻小件免 EAC 折叠收纳凳', '跨境专供硅胶厨具 12 件套', '源头工厂宠物梳毛刷 OEM', '加厚亚克力桌面收纳盒', '便携折叠露营椅 铝合金', '跨境爆款无线充电宝 10000mAh', '免认证轻小件硅胶折叠水杯'],
  全平台: ['多平台热销便携收纳好物', '跨平台爆款选品合集']
}
function productLink(platform: string, i: number): string {
  if (platform === '亚马逊') return `https://www.amazon.com/dp/DEMO${100000 + i}`
  if (platform === 'TEMU') return `https://www.temu.com/goods.html?goods_id=${600000000 + i}`
  if (platform === 'TikTok') return `https://shop.tiktok.com/view/product/${1000000 + i}`
  if (platform === '1688') return `https://detail.1688.com/offer/${700000000 + i}.html`
  return `https://www.youweiai.net/product/${1000 + i}`
}
/** 按文件名/平台/条数即时生成演示导出数据（列结构与前台导出的商品明细一致） */
function buildExportRows(r: ExportRow): unknown[][] {
  const pool = EXPORT_TITLES[r.platform] || EXPORT_TITLES['全平台']
  const out: unknown[][] = []
  for (let i = 0; i < r.count; i++) {
    const base = pool[i % pool.length]
    const title = i < pool.length ? base : `${base}（${Math.floor(i / pool.length) + 1}）`
    out.push([
      i + 1,
      title,
      r.platform,
      Number((19.9 + ((i * 37) % 480) / 10).toFixed(2)),
      200 + ((i * 53) % 4800),
      (4 + ((i * 7) % 10) / 10).toFixed(1),
      `${r.platform}优选卖家 ${String.fromCharCode(65 + (i % 26))}${(i % 97) + 1}号`,
      productLink(r.platform, i)
    ])
  }
  return out
}
function csvCell(v: unknown): string {
  const s = String(v ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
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
/** 点击导出文件名：演示版按文件名格式（xlsx / csv）与导出条数即时生成文件并触发浏览器下载；失败行提示无文件 */
async function downloadExport(r: ExportRow): Promise<void> {
  if (!r.ok) {
    showToast(`该次导出失败（${r.failReason || '未知原因'}），未生成文件，无法下载`)
    return
  }
  const rows = buildExportRows(r)
  try {
    if (r.ext === 'csv') {
      const lines = [EXPORT_COLS.map((c) => csvCell(c.header)).join(',')]
        .concat(rows.map((row) => row.map(csvCell).join(',')))
      downloadBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), r.file)
    } else {
      const blob = await createExcelBlob(`${r.platform}商品明细`, EXPORT_COLS, rows)
      downloadBlob(blob, r.file)
    }
    showToast(`已开始下载：${r.file}（${r.count} 条）`)
  } catch {
    showToast('生成演示文件失败，请稍后重试')
  }
}

/* ---------- 对话内容追溯抽屉 ---------- */
const drawerOpen = ref(false)
const activeRecord = ref<DemoRecord>(demoRecords[0])
function openDrawer(i: number): void {
  const d = demoRecords[i]
  if (!d) return
  activeRecord.value = d
  drawerOpen.value = true
}
function closeDrawer(): void { drawerOpen.value = false }
function goFrontend(): void {
  const { convId } = drawerView.value
  closeDrawer()
  if (convId) {
    window.open(`${FRONTEND_CHAT_URL}?conversationId=${convId}`, '_blank')
    showToast('已在新标签页打开前台完整会话')
  } else {
    ElMessage.info('正式版行为：新标签页打开前台会话深链 https://www.youweiai.net/agent/draft?conversationId=<该会话ID>（该事件无对话内容，无会话可跳转）')
  }
}

/** 抽屉视图模型：模板只读平铺后的字段，避免空值判断散落在模板里 */
const drawerView = computed(() => {
  const d = activeRecord.value
  return {
    time: d.t,
    user: d.u,
    event: d.e,
    source: (d.pg ? d.pg + ' · ' : '') + d.src,
    hasFlow: d.flow.length > 0,
    flowItems: d.flow.map((st) => ({ user: st[0] === '用户', text: st[1] || '' })),
    aiLines: d.ai,
    eventText: d.q,
    /** 有前台会话 ID 才显示「对话跳转」按钮（交互类事件无对话不可跳） */
    canJump: !!d.convId,
    convId: d.convId || '',
    msgId: d.msgId || '',
    timingItems: d.timing
      ? [
          { label: '分析开始', value: d.timing.start.slice(11) },
          { label: '分析结束', value: d.timing.end.slice(11) },
          { label: '总耗时', value: d.timing.dur },
          { label: '消耗积分', value: String(d.timing.credits) }
        ]
      : [],
    hasReport: !!d.report,
    reportName: d.report ? d.report.name : '',
    reportMeta: d.report ? d.report.meta : '',
    reportPreview: d.report ? d.report.preview : [],
    costRows: d.costs,
    costTotal: d.timing ? `${d.timing.credits} 积分（分摊 ${d.timing.credits}，按统一计价折算）` : '',
    chainItems: d.chain.map((l) => ({ ok: /使用量|成功|生成/.test(l), text: l }))
  }
})

/**
 * 「对话跳转」：新标签页打开前台该用户这次对话的深链，并通过 msgId 定位到用户发起这次对话的那条消息。
 * 深链格式（与前台约定）：/agent/draft?conversationId=<会话ID>&msgId=<消息ID>，前台打开后滚动到该消息并高亮。
 */
function jumpToDialogMessage(): void {
  const { convId, msgId } = drawerView.value
  if (!convId) return
  window.open(`${FRONTEND_CHAT_URL}?conversationId=${convId}&msgId=${msgId}`, '_blank')
  showToast(`已在新标签页打开前台对话 ${convId}，并定位到用户发起这次对话的消息`)
}
const drawerReport = computed<DemoReport | null>(() => activeRecord.value.report)

/* ---------- 报告预览弹窗 ---------- */
const activeReport = ref<DemoReport | null>(null)
const reportView = computed(() => {
  const rep = activeReport.value
  if (!rep) return null
  const detail = demoReportData[rep.filename]
  if (!detail) return null
  return { filename: rep.filename, ...detail }
})
function openReport(rep: DemoReport | null): void { if (rep) activeReport.value = rep }
function closeReport(): void { activeReport.value = null }
function notify(msg: string): void { ElMessage.info(msg) }
</script>
