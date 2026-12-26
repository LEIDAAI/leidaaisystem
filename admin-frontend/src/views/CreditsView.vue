<template>
  <div class="wb-page wb-credits">
    <div class="sub-head">
      <p class="page-desc">按后台任务的实时耗时统计，包含每次调用消耗的积分。对齐前台「Agent 消耗明细 / MCP 消耗明细」拆分，后台在此之上增加 <b>用户类型、成本价、积分折算金额、毛利率</b>。</p>
      <span class="demo-tag">演示数据 · 双 Tab：Agent 消耗明细 / MCP 消耗明细 · 后台含成本价</span>
    </div>

    <div class="tabs">
      <button class="tab" :class="{ active: costTab === 'agent' }" @click="costTab = 'agent'">Agent 消耗明细<span class="t-cnt">3,208 次</span></button>
      <button class="tab" :class="{ active: costTab === 'mcp' }" @click="costTab = 'mcp'">MCP 消耗明细<span class="t-cnt">18,406 次</span></button>
    </div>

    <!-- Agent 消耗明细 Tab -->
    <div v-show="costTab === 'agent'">
      <div class="filter-bar">
        <div class="f-item"><label>用户类型</label><select><option>有维AI 用户</option><option>内部人员</option><option>全部</option></select></div>
        <!-- v58 使用方向：用户是冲着 Agent（专家/技能对话）还是只用 MCP（工具接入） -->
        <div class="f-item"><label>使用方向</label><select><option>全部</option><option>Agent 用户</option><option>MCP 用户</option><option>Agent + MCP 用户</option></select></div>
        <div class="f-item"><label>结算日期</label><input type="date" value="2026-12-11"><span style="color:var(--muted)">至</span><input type="date" value="2026-12-18"></div>
        <div class="f-item"><label>专家</label><select><option>全部</option><option>全平台选品总专家</option><option>1688 选品专家</option><option>亚马逊选品专家</option><option>TikTok 选品专家</option><option>TEMU 选品专家</option><option>OZON 选品专家</option></select></div>
        <div class="f-item"><label>结算类型</label><select><option>全部</option><option>统一计价</option></select></div>
        <div class="f-item"><label>手机号</label><input placeholder="输入手机号"></div>
        <div class="f-item"><label>关键词</label><input placeholder="任务标题 / 任务内容"></div>
        <span class="f-actions">
          <button class="btn btn-primary">查询</button>
          <button class="btn btn-ghost">重置</button>
        </span>
      </div>

      <div class="chart-row" style="grid-template-columns:1fr 1fr">
        <div class="panel">
          <h3>各专家使用量对比<small>近 14 天 · 对话任务数 · 超出可上下滚动</small></h3>
          <div class="panel-scroll">
            <div class="hbar-row"><span class="pl" style="width:110px">全平台总专家</span><div class="hbar-track"><div class="hbar" style="width:100%;background:#2B5CA8"></div></div><span class="cnt">1,024 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">TikTok 专家</span><div class="hbar-track"><div class="hbar" style="width:64%;background:#2B5CA8"></div></div><span class="cnt">658 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">亚马逊专家</span><div class="hbar-track"><div class="hbar" style="width:58%;background:#2B5CA8"></div></div><span class="cnt">598 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">1688 专家</span><div class="hbar-track"><div class="hbar" style="width:46%;background:#2B5CA8"></div></div><span class="cnt">471 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">TEMU 专家</span><div class="hbar-track"><div class="hbar" style="width:30%;background:#2B5CA8"></div></div><span class="cnt">308 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">OZON 专家</span><div class="hbar-track"><div class="hbar" style="width:15%;background:#9BB6DA"></div></div><span class="cnt">149 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">虾皮专家</span><div class="hbar-track"><div class="hbar" style="width:9%;background:#9BB6DA"></div></div><span class="cnt">86 次</span></div>
            <div class="hbar-row"><span class="pl" style="width:110px">Lazada 专家</span><div class="hbar-track"><div class="hbar" style="width:6%;background:#9BB6DA"></div></div><span class="cnt">54 次</span></div>
          </div>
        </div>
        <div class="panel">
          <h3>Agent 消耗汇总<small>近 14 天</small></h3>
          <div class="hbar-row"><span class="pl" style="width:110px">扣减积分</span><div class="hbar-track"><div class="hbar" style="width:100%;background:#0E5E52"></div></div><span class="cnt">38,420</span></div>
          <div class="hbar-row"><span class="pl" style="width:110px">积分折算金额</span><div class="hbar-track"><div class="hbar" style="width:100%;background:#5BC4B2"></div></div><span class="cnt">¥1,883</span></div>
          <div class="hbar-row"><span class="pl" style="width:110px">成本</span><div class="hbar-track"><div class="hbar" style="width:72%;background:#B95B1F"></div></div><span class="cnt">¥1,519</span></div>
          <div class="hbar-row"><span class="pl" style="width:110px">毛利率</span><div class="hbar-track"><div class="hbar" style="width:38%;background:#2E7D57"></div></div><span class="cnt">19.3%</span></div>
          <div style="font-size:11px;color:var(--muted);margin-top:10px">条形长度按各指标占满分值比例展示，仅作视觉对比</div>
        </div>
      </div>

      <div class="table-panel">
        <div class="table-scroll">
        <table class="dense">
          <thead><tr><th>结算时间</th><th>用户</th><th>使用方向</th><th>用户类型</th><th>结算套餐</th><th>专家</th><th>任务标题</th><th>任务耗时</th><th>结算状态</th><th>扣减积分</th><th>成本</th><th>积分折算金额</th><th>毛利率</th><th>操作</th></tr></thead>
          <tbody id="agentTbody">
            
            <tr><td>2026-12-18 11:04:54</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18468155146</span><span class="unick">Cindy</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>全平台选品总专家</td><td class="qtext" style="max-width:220px">售卖分析TikTok美区「drawer organizer」相关热门商品和带货视频…</td><td>00:02:45</td><td><span class="stt-ok">已结算</span></td><td>40</td><td>¥2.376994</td><td>¥1.96</td><td class="neg">-21.28%</td><td><button class="link-btn" @click="openFee(0)">查看明细</button></td></tr>
            <tr><td>2026-12-18 10:49:00</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18468155146</span><span class="unick">Cindy</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>全平台选品总专家</td><td class="qtext" style="max-width:220px">售卖分析TikTok美区「drawer organizer」（同会话第二次执行）</td><td>00:04:35</td><td><span class="stt-ok">已结算</span></td><td>26</td><td>¥3.082096</td><td>¥1.272</td><td class="neg">-124.64%</td><td><button class="link-btn" @click="openFee(1)">查看明细</button></td></tr>
            <tr><td>2026-12-18 10:35:17</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>1688 选品专家</td><td class="qtext" style="max-width:220px">图搜</td><td>00:02:57</td><td><span class="stt-ok">已结算</span></td><td>19</td><td>¥0.834799</td><td>¥0.931</td><td class="pos">10.35%</td><td><button class="link-btn" @click="openFee(2)">查看明细</button></td></tr>
            <tr><td>2026-12-18 09:51:41</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13333927230</span><span class="unick">Leo</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-03-02</span><span class="ucred">剩余 3,180 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>OZON 选品专家</td><td class="qtext" style="max-width:220px">找一下Ozon当前前50的热销品</td><td>00:09:19</td><td><span class="stt-ok">已结算</span></td><td>109</td><td>¥5.011</td><td>¥5.341</td><td class="pos">6.18%</td><td><button class="link-btn" @click="openFee(3)">查看明细</button></td></tr>
            <tr><td>2026-12-17 21:10:35</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18907957740</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-internal">内部人员</span></td><td>统一计价</td><td>全平台选品总专家</td><td class="qtext" style="max-width:220px">帮我在各大平台近30天点赞的家居好物横向对比</td><td>00:06:06</td><td><span class="stt-ok">已结算</span></td><td>202</td><td>¥9.045205</td><td>¥9.898</td><td class="pos">8.62%</td><td><button class="link-btn" @click="openFee(4)">查看明细</button></td></tr>
            <tr><td>2026-12-17 20:36:01</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13827236267</span><span class="unick">郑桂锋</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-internal">内部人员</span></td><td>统一计价</td><td>全平台选品总专家</td><td class="qtext" style="max-width:220px">第一梯队「截图单、优先发货」</td><td>00:04:42</td><td><span class="stt-ok">已结算</span></td><td>81</td><td>¥3.035824</td><td>¥3.969</td><td class="pos">23.51%</td><td><button class="link-btn" @click="openFee(5)">查看明细</button></td></tr>
          
          
            <tr><td>2026-12-18 09:44:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15573092881</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="dir-tag dir-mcp" title="使用方向：MCP 用户">MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>亚马逊选品专家</td><td class="qtext" style="max-width:220px"><span class="type-tag type-skill">技能</span>商品筛选 · 筛选亚马逊宠物用品近30天销量上升且评论&lt;200 的品</td><td>00:05:48</td><td><span class="stt-ok">已结算</span></td><td>35</td><td>¥1.924</td><td>¥1.715</td><td class="neg">-12.19%</td><td><button class="link-btn" @click="openFee(1)">查看明细</button></td></tr>
          <tr><td>2026-12-18 09:18:06</td><td><div class="ucell"><div class="u-line1"><span class="uphone">19926563207</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="dir-tag dir-mcp" title="使用方向：MCP 用户">MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>OZON 选品专家</td><td class="qtext" style="max-width:220px"><span class="type-tag type-skill">技能</span>店铺诊断 · 诊断我的 OZON 店铺近90天经营状况，出体检报告</td><td>00:15:26</td><td><span class="stt-ok">已结算</span></td><td>38</td><td>¥1.908</td><td>¥1.862</td><td class="pos">2.30%</td><td><button class="link-btn" @click="openFee(3)">查看明细</button></td></tr>
          <tr><td>2026-12-18 09:47:18</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18468155146</span><span class="unick">Cindy</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>TikTok 选品专家</td><td class="qtext" style="max-width:220px">分析「drawer organizer」近7天带货视频与达人榜单，输出选品建议</td><td>00:03:12</td><td><span class="stt-ok">已结算</span></td><td>58</td><td>¥2.751</td><td>¥2.842</td><td class="pos">3.20%</td><td><button class="link-btn" @click="openFee(0)">查看明细</button></td></tr>
          <tr><td>2026-12-18 10:02:11</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>统一计价</td><td>TEMU 选品专家</td><td class="qtext" style="max-width:220px">对比 TEMU 宠物用品类目近30天热销榜，筛选可跟卖款</td><td>00:04:26</td><td><span class="stt-ok">已结算</span></td><td>47</td><td>¥2.012</td><td>¥2.303</td><td class="pos">12.64%</td><td><button class="link-btn" @click="openFee(1)">查看明细</button></td></tr>
          </tbody>
        </table>
      </div>
        <div class="table-foot"><span class="tf-info">本页 10 条 · 复计消耗 -128 积分</span><div class="pager"><span class="pg-total">共 3 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- MCP 消耗明细 Tab -->
    <div v-show="costTab === 'mcp'">
      <div class="mcp-hint"><b>对齐前台 MCP 消耗明细：</b>前台只给用户看「工具名 / 用户 / 时间 / 状态 / 消耗积分」。后台在此之上增加 <b>用户类型、成本价、积分折算金额、毛利率</b>，并按「平台 → 工具」两级统计调用量。</div>

      <div class="filter-bar">
        <div class="f-item"><label>用户类型</label><select><option>有维AI 用户</option><option>内部人员</option><option>全部</option></select></div>
        <!-- v58 使用方向：MCP 明细页签下用于区分「仅 MCP 用户」与「Agent + MCP 用户」 -->
        <div class="f-item"><label>使用方向</label><select><option>全部</option><option>Agent 用户</option><option>MCP 用户</option><option>Agent + MCP 用户</option></select></div>
        <div class="f-item"><label>MCP 服务</label><select><option>全部</option><option>youweiAI-TikTok</option><option>youweiAI-Amazon</option><option>youweiAI-TEMU</option><option>youweiAI-1688</option><option>youweiAI-OZON</option></select></div>
        <div class="f-item"><label>工具名</label><input placeholder="如 temu_query_detail"></div>
        <div class="f-item"><label>用户</label><input placeholder="手机号 / 微信昵称"></div>
        <div class="f-item"><label>调用日期</label><input type="date" value="2026-12-11"><span style="color:var(--muted)">至</span><input type="date" value="2026-12-18"></div>
        <div class="f-item"><label>状态</label><select><option>全部</option><option>成功</option><option>失败</option></select></div>
        <span class="f-actions">
          <button class="btn btn-primary">查询</button>
          <button class="btn btn-ghost">重置</button>
        </span>
      </div>

      <div class="chart-row" style="grid-template-columns:1fr 1fr">
        <div class="panel">
          <h3>MCP 平台调用量<small>近 14 天 · 按平台服务</small></h3>
          <div class="hbar-row"><span class="pl" style="width:120px">youweiAI-TikTok</span><div class="hbar-track"><div class="hbar" style="width:100%;background:#B95B1F"></div></div><span class="cnt" style="width:80px">6,842 次</span></div>
          <div class="hbar-row"><span class="pl" style="width:120px">youweiAI-Amazon</span><div class="hbar-track"><div class="hbar" style="width:76%;background:#B95B1F"></div></div><span class="cnt" style="width:80px">5,214 次</span></div>
          <div class="hbar-row"><span class="pl" style="width:120px">youweiAI-TEMU</span><div class="hbar-track"><div class="hbar" style="width:40%;background:#B95B1F"></div></div><span class="cnt" style="width:80px">2,733 次</span></div>
          <div class="hbar-row"><span class="pl" style="width:120px">youweiAI-1688</span><div class="hbar-track"><div class="hbar" style="width:34%;background:#B95B1F"></div></div><span class="cnt" style="width:80px">2,309 次</span></div>
          <div class="hbar-row"><span class="pl" style="width:120px">youweiAI-OZON</span><div class="hbar-track"><div class="hbar" style="width:19%;background:#E8C4A8"></div></div><span class="cnt" style="width:80px">1,308 次</span></div>
          <div class="hbar-row"><span class="pl" style="width:120px">合计</span><div class="hbar-track" style="background:transparent"><div style="font-size:12px;font-weight:bold;color:var(--green-deep)">18,406 次 · 成功 97.4% · 失败 2.6%（超时为主）</div></div><span class="cnt" style="width:80px"></span></div>
        </div>
        <div class="panel">
          <h3>平台内工具调用量 TOP<small>近 14 天 · 每平台取 TOP3 · 超出可上下滚动</small></h3>
          <div class="panel-scroll">
            <div style="font-size:11px;color:var(--muted);margin:2px 0 6px;font-weight:bold">youweiAI-TikTok</div>
            <div class="skill-rank"><span class="no">1</span><span class="nm" style="width:150px">tiktok_product_search</span><div class="tk"><div class="tki" style="width:100%;background:#B95B1F"></div></div><span class="ct">2,417</span></div>
            <div class="skill-rank"><span class="no">2</span><span class="nm" style="width:150px">tiktok_creator_detail</span><div class="tk"><div class="tki" style="width:52%;background:#D08A5C"></div></div><span class="ct">1,268</span></div>
            <div class="skill-rank"><span class="no">3</span><span class="nm" style="width:150px">tiktok_product_rank</span><div class="tk"><div class="tki" style="width:33%;background:#D08A5C"></div></div><span class="ct">803</span></div>
            <div style="font-size:11px;color:var(--muted);margin:10px 0 6px;font-weight:bold">youweiAI-Amazon</div>
            <div class="skill-rank"><span class="no">1</span><span class="nm" style="width:150px">amazon_product_search</span><div class="tk"><div class="tki" style="width:88%;background:#2B5CA8"></div></div><span class="ct">2,130</span></div>
            <div class="skill-rank"><span class="no">2</span><span class="nm" style="width:150px">amazon_category_products</span><div class="tk"><div class="tki" style="width:48%;background:#6E93C8"></div></div><span class="ct">1,166</span></div>
            <div class="skill-rank"><span class="no">3</span><span class="nm" style="width:150px">amazon_product_reviews_query</span><div class="tk"><div class="tki" style="width:29%;background:#6E93C8"></div></div><span class="ct">702</span></div>
            <div style="font-size:11px;color:var(--muted);margin:10px 0 6px;font-weight:bold">youweiAI-TEMU</div>
            <div class="skill-rank"><span class="no">1</span><span class="nm" style="width:150px">temu_query_detail</span><div class="tk"><div class="tki" style="width:64%;background:#0E5E52"></div></div><span class="ct">1,551</span></div>
            <div class="skill-rank"><span class="no">2</span><span class="nm" style="width:150px">temu_mall_search</span><div class="tk"><div class="tki" style="width:41%;background:#5BC4B2"></div></div><span class="ct">998</span></div>
            <div class="skill-rank"><span class="no gray">3</span><span class="nm" style="width:150px">temu_category_search</span><div class="tk"><div class="tki" style="width:12%;background:#5BC4B2"></div></div><span class="ct">184</span></div>
            <div style="font-size:11px;color:var(--muted);margin:10px 0 6px;font-weight:bold">youweiAI-1688</div>
            <div class="skill-rank"><span class="no">1</span><span class="nm" style="width:150px">ali_offer_sku_prices</span><div class="tk"><div class="tki" style="width:56%;background:#6A3DB8"></div></div><span class="ct">1,286</span></div>
            <div class="skill-rank"><span class="no">2</span><span class="nm" style="width:150px">ali_category_search</span><div class="tk"><div class="tki" style="width:37%;background:#A88BD4"></div></div><span class="ct">842</span></div>
            <div class="skill-rank"><span class="no gray">3</span><span class="nm" style="width:150px">ali_offer_realtime_detail</span><div class="tk"><div class="tki" style="width:18%;background:#A88BD4"></div></div><span class="ct">411</span></div>
            <div style="font-size:11px;color:var(--muted);margin:10px 0 6px;font-weight:bold">youweiAI-OZON</div>
            <div class="skill-rank"><span class="no">1</span><span class="nm" style="width:150px">ozon_query_list</span><div class="tk"><div class="tki" style="width:42%;background:#3C8C7E"></div></div><span class="ct">936</span></div>
            <div class="skill-rank"><span class="no">2</span><span class="nm" style="width:150px">ozon_spu_query_list</span><div class="tk"><div class="tki" style="width:27%;background:#7BB8AE"></div></div><span class="ct">598</span></div>
            <div class="skill-rank"><span class="no gray">3</span><span class="nm" style="width:150px">ozon_category_search</span><div class="tk"><div class="tki" style="width:11%;background:#7BB8AE"></div></div><span class="ct">247</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:8px">共 5 平台 · 每平台 TOP3 · 合计 15 个高耗工具，正式版点击平台行可下钻</div>
          </div>
        </div>
      </div>

      <div class="table-panel">
        <div class="table-scroll">
        <table class="dense">
          <thead><tr><th>工具名 / 服务</th><th>用户</th><th>使用方向</th><th>用户类型</th><th>调用时间</th><th>状态</th><th>消耗积分</th><th>成本价</th><th>积分折算金额</th><th>毛利率</th></tr></thead>
          <tbody id="mcpTbody">
            
            <tr><td>temu_mall_search<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:27:34</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_mall_search<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:24:23</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_mall_search<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:24:13</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_query_detail<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:24:08</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_query_detail<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-internal">内部人员</span></td><td>2026-12-18 09:24:02</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_query_detail<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:23:54</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_query_detail<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:23:44</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_query_detail<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:22:48</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_query_detail<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:22:44</td><td><span class="stt-ok">成功</span></td><td>-2</td><td>¥0.0520</td><td>¥0.098</td><td class="pos">47%</td></tr>
            <tr><td>temu_category_search<span class="plat-tag" style="margin-left:6px">youweiAI-TEMU</span></td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="utag u-normal">有维AI 用户</span></td><td>2026-12-18 09:22:26</td><td><span class="stt-ok">成功</span></td><td>-0</td><td>¥0.0000</td><td>¥0.000</td><td>—</td></tr>
          
          </tbody>
        </table>
      </div>
        <div class="table-foot"><span class="tf-info">本页 10 条 · 复计消耗 -18 积分</span><div class="pager"><span class="pg-total">共 2 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>
  

    <!-- ===== 费用明细弹窗（Agent 任务） ===== -->
    <div v-if="feeView" class="fee-mask show" @click.self="closeFee"></div>
    <div v-if="feeView" class="fee-modal" style="display:flex">
      <div class="fee-modal-head">
        <span class="ft">费用明细</span>
        <button class="drawer-close" @click="closeFee">×</button>
      </div>
      <div class="fee-modal-body">
        <div class="fee-task"><b>任务：</b>{{ feeView.title }}</div>
        <div class="fee-grid">
          <div v-for="(m, mi) in feeView.meta" :key="mi" class="fg">
            <div class="g-label">{{ m[0] }}</div>
            <div class="g-val plain" style="font-size:11px;word-break:break-all">
              <template v-if="m[0] === '用户类型'"><span class="utag" :class="m[1] === '内部人员' ? 'u-internal' : 'u-normal'">{{ m[1] }}</span></template>
              <template v-else>{{ m[1] }}</template>
            </div>
          </div>
        </div>
        <div class="fee-grid money">
          <div v-for="(m, mi) in feeView.money" :key="mi" class="fg">
            <div class="g-label">{{ m[0] }}</div>
            <div class="g-val" :class="m[0] === '毛利率' ? (m[1].startsWith('-') ? 'neg' : 'pos') : ''">{{ m[1] }}</div>
          </div>
        </div>
        <div class="rpt-sec-h">积分计价依据</div>
        <div class="fee-grid3">
          <div v-for="(m, mi) in feeView.price" :key="mi" class="fg">
            <div class="g-label">{{ m[0] }}</div>
            <div class="g-val">{{ m[1] }}</div>
          </div>
        </div>
        <div class="rpt-sec-h">模型与 MCP 调用</div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:6px">{{ feeView.mcpSec }}</div>
        <table class="cost-table">
          <thead><tr><th>类型</th><th>模型 / 服务</th><th>工具</th><th>输入 Token</th><th>输出 Token</th><th>调用次数</th><th>分摊积分</th><th>成本</th><th>折算金额</th></tr></thead>
          <tbody>
            <tr v-for="(c, ci) in feeView.costs" :key="ci" :class="{ 'mcp-hl': c[0] === 'MCP 服务' }"><td v-for="(x, xi) in c" :key="xi">{{ x }}</td></tr>
          </tbody>
        </table>
        <div class="fee-note">合计扣减 <b>{{ feeView.sumPoint }}</b> 积分。橙色行为 MCP 供应商调用成本；<b>毛利率 =（积分折算总金额 − 成本）÷ 积分折算总金额</b>，负值代表该单成本超过用户付费，需关注定价与配额。<template v-if="feeView.toolNote">{{ feeView.toolNote }}。</template></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 消耗明细（按《功能埋点-后台效果演示.html》双页签版重写，v56）：
 * - Tab 1 Agent 消耗明细：各专家使用量对比 / Agent 消耗汇总 / 明细表（含成本、积分折算金额、毛利率），行内「查看明细」弹出费用明细
 * - Tab 2 MCP 消耗明细：MCP 平台调用量 / 平台内工具调用量 TOP / 明细表（含成本价、折算金额、毛利率）
 * 原 v40–v53 单表版（credit:view 接口取数）下线；当前为内嵌演示数据，正式版接入真实消耗接口后替换取数即可。
 */
import { computed, ref } from 'vue'
import { feeData } from '@/constants/workbenchDemoData'

type CostTabKey = 'agent' | 'mcp'
const costTab = ref<CostTabKey>('agent')

/** 费用明细弹窗（Agent 任务）：openFee(i) 打开第 i 条任务的计价依据与模型 / MCP 调用明细 */
const feeIndex = ref<number | null>(null)
const feeView = computed(() => {
  const i = feeIndex.value
  if (i === null) return null
  const d = feeData[i]
  if (!d) return null
  const sumPoint = (d.meta.find((m) => m[0] === '扣减积分') || ['', ''])[1]
  return { index: i, ...d, sumPoint }
})
function openFee(i: number): void { feeIndex.value = i }
function closeFee(): void { feeIndex.value = null }
</script>
