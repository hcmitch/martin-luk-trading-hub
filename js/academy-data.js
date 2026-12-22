/* =========================================================
   Martin Luk Trading Academy — Complete Zero-to-Live Data
   ========================================================= */

window.MartinData = {
  modules: [
    {
      id: "m0",
      num: "00",
      shortTitle: "🌱 完全新手起跑線（必讀）",
      subtitle: "寫給嘗試多年仍未穩定嘅你：清零重啟 + 白話詞典",
      duration: "15 分鐘",
      chartKey: "renderBeginnerResetDiagram",
      intro:
        "如果你過去幾年試過睇新聞、跟財經 KOL、學過一堆技術指標（RSI/MACD/波浪理論）、又或者買過牛熊證期權但始終未能穩定賺錢——請放心，<strong>你絕唔係孤單，亦唔係你唔適合交易</strong>。連冠軍 Martin Luk 喺 2020/21 年都因為追高冇止損一次蝕掉一半積蓄。喺正式學任何策略前，我哋先用最白話方式幫你徹底「清零重啟」，打穩最安全嘅第一塊磚。",
      sections: [
        {
          heading: "1. 超白話翻譯字典（零術語壓力，一睇就明！）",
          body: "坊間教學成日拋出一堆英文縮寫嚇親新手。其實呢套系統用嚟用去只得以下 7 個概念，用日常生活比喻 2 分鐘就明：",
          rules: [
            "<strong>均線 9 EMA / 21 EMA / 50 EMA：</strong>就係「過去 9 日 / 21 日 / 50 日買家嘅平均成本價」。股價企喺均線上面＝最近買嘅人都賺錢（氣氛好）；跌穿 50 EMA＝大戶都開始蝕錢（要小心）。",
            "<strong>Anchored VWAP (AVWAP)：</strong>「由某個重要日子（例如波段最高點）開始計，計埋成交量嘅真正大戶平均成本線」。好多機構程式會喺呢條線附近托底買入。",
            "<strong>咩係 1R / 3R / 5R（最重要！）：</strong><strong>1R = 你呢一單最多肯蝕幾多錢</strong>（當佢係買門票）。例如你每次最多肯蝕 $20 USD，咁 1R = $20；如果最後賺 $100，就係 <strong>+5R</strong>！用 R 睇交易，就唔會被總銀碼嚇到腳震。",
            "<strong>ADR%（平均日內波幅）：</strong>「呢隻股每日平均行幾多個 %」。買 ADR 1% 嘅慢股好似坐塞車巴士，好難賺大錢；Martin 只揀 <strong>ADR ≥ 5%</strong> 嘅「跑車股」，先有機會行出 5R–10R。",
            "<strong>RS（相對強勢排名 1–99）：</strong>好似全班成績排名！RS 90 代表佢近期表現跑贏全市場 90% 嘅股票。我哋只揀全班頭 10%–20% 嘅「學霸股」，唔去撈成績包尾嘅平貨。",
            "<strong>回調 (Pullback) + 縮量 (Dry-Up)：</strong>強勢股急升完之後短暫回落 3–5 日，就好似跑完 100 米停低唞啖氣飲水；「縮量」代表冇大戶恐慌掟貨，唞完好易再衝！",
            "<strong>微止損 (Micro-Stop)：</strong>如果喺 $50 買、$49 止損，止損寬度就係 2%。止損越窄，蝕嘅時候痛感越細（紙割傷），賺嘅時候 R 倍數越驚人！"
          ]
        },
        {
          heading: "2. 給嘗試多年未成功嘅你：頭 90 日「減法保命鐵律」",
          body: "過往失敗通常唔係學得唔夠多，而係<strong>做得太雜、輸得太大</strong>。由今日開始，頭 90 日請嚴格執行「減法」：",
          rules: [
            "<strong>鐵律 ① 頭 90 日只練唯一一招：</strong>只學、只做 <strong>「Martin Luk 強勢股回調做多 (Setup A)」</strong>。暫時完全唔准做空、唔准買期權、唔准用槓桿 Margin！",
            "<strong>鐵律 ② 先模擬盤，後「迷你真錢倉」：</strong>第 1–4 週用模擬盤或紙上練習，確保跟足規則；第 5 週落真錢時，<strong>每筆 1R 風險先鎖死喺 $10–$20 USD（或帳戶 0.25%–0.3%）</strong>！目的唔係頭三個月發達，而係用唔心痛嘅細錢，練出「到止損即斬、未破 9 EMA 死揸」嘅肌肉記憶。",
            "<strong>鐵律 ③ 每日只睇雷達篩好嘅 3–5 隻股：</strong>唔使再盲目碌幾百隻股或睇財經群組。每日美東 6:00 PM（香港朝早）打開本網站 <strong>「📡 今日 Watchlist」</strong>，只揀最靚嗰 2–3 隻做功課，其餘全部忽略！",
            "<strong>鐵律 ④ 輸滿 50 筆之前唔准換策略：</strong>呢套策略勝率本身得 25%–35%，連輸 4–5 筆好正常！記住：每次嚴格跟表止損都係一場「好嘅交易」，只有亂追、唔止損先係壞交易。"
          ]
        }
      ],
      callout: {
        type: "tip",
        title: "放心，你唔使一日學晒全部 10 個單元！",
        text: "建議每日只抽 <strong>15–20 分鐘</strong> 讀 1 個單元（手機連屋企 Wi-Fi 或部署到 GitHub Pages 都可以喺通勤/睡前睇！）。讀完單元 00、01、02、04、07 你已經夠晒基礎開始用每日 Watchlist 做模擬練習！"
      },
      homework: "深呼吸，把你以前喺睇圖軟件裝過嘅花巧指標全部清零；然後撳下面「完成並進入單元 01」，認識點解 22% 勝率都能成為世界冠軍！"
    },
    {
      id: "m1",
      num: "01",
      shortTitle: "底層數學與冠軍思維",
      subtitle: "點解 22% 勝率都賺 +969.8%？",
      duration: "15 分鐘",
      chartKey: "renderAsymmetryDiagram",
      intro:
        "大部分新手學交易，第一步就問「邊個指標最準、勝率最高？」。Martin Luk（香港大學生背景、2025 年美國投資大賽 USIC 股票組冠軍 +969.8%、2026 年延續數千%回報）嘅成功徹底打破呢個迷思：佢全年約 940 筆交易入面，輸咗約 731 筆，勝率只有 22% 左右——但仍然打破歷史紀錄。",
      sections: [
        {
          heading: "1. 冠軍起源：由 2020/21 年 GME 慘蝕 50% 覺醒",
          body: "Martin 早期同樣犯過所有散戶都會犯嘅錯：喺盤前高位追入 GameStop (GME) 而且冇設止損，一次過虧掉一半積蓄。呢次痛擊令佢徹底放棄「靠預測方向賺錢」嘅幻想，轉而鑽研 Kristjan Qullamaggie、Mark Minervini、William O'Neil 及 Brian Shannon 嘅動能系統，建立一套只控制風險、唔預測回報嘅機械化打法。",
          rules: [
            "<strong>核心信念轉換：</strong>你永遠控制唔到一隻股升幾多，但你可以 100% 控制錯嘅時候蝕幾多。",
            "<strong>止損係「做生意嘅成本 (Cost of Doing Business)」：</strong>連續止損 5–10 次唔代表系統失效，只要每次虧損係極微細嘅「紙割傷 (Paper Cut)」，一隻真正龍頭股就足夠覆蓋全部成本兼大賺。",
            "<strong>不對稱期望值公式：</strong>EV = (勝率 × 平均盈利R) − (敗率 × 1R)。當勝率 = 22%、平均盈利 = 6R 時：EV = (0.22 × 6) − (0.78 × 1) = +0.54R（每筆交易長期正期望值極高）。"
          ]
        },
        {
          heading: "2. 點解 Martin 由「追突破」全面進化到「買回調 (>80%)」？",
          body: "傳統動能派（如經典突破交易）往往喺股價衝破前高嗰刻追入，好處係即時見效，但喺震盪市極易遇上假突破（Fakeout），而且止損距離往往要 4%–7%。Martin 透過大量實盤覆盤，將 <strong>80% 以上嘅交易改為「強勢趨勢回調 (Trend Pullback)」</strong>。",
          rules: [
            "<strong>更窄嘅止損 (Micro-Stop)：</strong>喺回調支撐共振位進場，止損往往只需要 <strong>1%–2%</strong>（平均 ~1.2%–1.5%），遠窄過追高突破。",
            "<strong>相同風險下，合理倉位更大：</strong>假設你每筆只肯蝕帳戶 0.5%，止損 1.5% 可以買到帳戶 33% 倉位；止損 6% 只可以買 8% 倉位。一旦大升，前者回報係後者嘅 4 倍！",
            "<strong>低成本試錯：</strong>回調位一旦跌穿，好快就知自己錯，即刻斬倉走人，唔會陷入「坐艇」心理折磨。"
          ]
        }
      ],
      callout: {
        type: "quote",
        title: "Martin Luk 實戰心法",
        text: "「散戶輸錢因為想每次都估中；冠軍賺錢因為輸得極細、贏得極大。你唔需要 70% 勝率，你需要嘅係喺對嘅時間，用極窄止損捉住幾隻 10R–30R 嘅超級領頭羊。」"
      },
      homework: "打開本學院嘅「微止損倉位 & 數學模擬器」，將勝率設為 22%、平均盈利設為 6R，親自體驗點解低勝率配合極致盈虧比可以跑出驚人複利曲線。"
    },
    {
      id: "m2",
      num: "02",
      shortTitle: "工具與極簡圖表設定",
      subtitle: "TradingView / Deepvue + 9/21/50 EMA + AVWAP",
      duration: "20 分鐘",
      chartKey: "renderChartSetupDiagram",
      intro:
        "由零開始學 Martin 嘅方法，第一步唔係急住落單，而係將你嘅睇圖軟件清理乾淨。Martin 嘅 TradingView 介面極度簡潔：冇 RSI、冇 MACD、冇布林通道、冇花巧指標，只保留機構真正睇嘅 4 條線同成交量。",
      sections: [
        {
          heading: "1. 新手必備軟件與券商配置",
          body: "你唔需要一開始就花大錢買昂貴系統，可以按階段升級工具：",
          rules: [
            "<strong>睇圖核心（必須）：</strong><strong>TradingView</strong>（免費版已可練習，進階版方便多時間框同 Anchored VWAP）。配合 <strong>Deepvue</strong>（專為美股成長股動能派設計，整合 RS Rating、ADR% 同板塊強弱）效率最高。",
            "<strong>執行券商：</strong>Martin 本人使用 <strong>Interactive Brokers (IBKR)</strong>，因為執行快、美股做空券源充足、支援 Portfolio Margin（但新手頭半年<strong>嚴禁使用槓桿 Margin</strong>，必須用現金或 1x 以下倉位練穩勝率與執行！）。",
            "<strong>雙時間框佈局：</strong>左邊／主畫面放 <strong>日線圖 (Daily) + 週線圖 (Weekly)</strong> 睇大結構；開市執行時切換或並排 <strong>1 分鐘 / 5 分鐘圖 (1m/5m)</strong> 搵精準微止損進場點。"
          ]
        },
        {
          heading: "2. 圖表 5 大必裝元素與具體作用",
          body: "喺 TradingView 打開任意美股日線圖，只加入以下指標並固定顏色，養成肌肉記憶：",
          rules: [
            "<strong>9 EMA（天藍色）：</strong>超短期動能線。強勢領袖股主升段會緊貼 9 EMA 運行；同時係 Martin <strong>移動止盈 (Trailing Stop)</strong> 嘅核心防線。",
            "<strong>21 EMA（紫色）：</strong>中期波段回調線。最強勢股首次深回調多數企穩喺 21 EMA 附近，亦係觀察大盤 QQQ 健康度嘅標準線。",
            "<strong>50 EMA（橙色）：</strong>機構生命線。大資金防守底線；強勢股回踩 50 EMA 出現縮量孕線可做多，<strong>一旦放量跌穿 50 EMA，就轉為做空雷達！</strong>",
            "<strong>200 SMA（灰虛線）：</strong>長期牛熊分界。做多原則上只揀股價企於上升中 50/200 均線之上嘅強勢股。",
            "<strong>Anchored VWAP（金黃色）：</strong>由 Brian Shannon 體系引入嘅核心武器！用滑鼠將 AVWAP <strong>錨定喺波段最高點、整理區起點、或者財報跳空日</strong>，直接睇穿機構由該事件以來嘅平均持倉成本。"
          ]
        }
      ],
      callout: {
        type: "tip",
        title: "新手即刻動手做（5 分鐘設定）",
        text: "立即打開 TradingView，將原有雜亂指標全部刪走，加入 EMA(9)、EMA(21)、EMA(50)、SMA(200) 及 Volume，再將工具列嘅「Anchored VWAP」加入收藏夾（星號）。儲存範本命名為「Martin Luk Clean」。"
      },
      homework: "隨便打開 10 隻近半年大升嘅強勢美股（如半導體、AI 基建股），試下喺每個階段性高點掛上一條 Anchored VWAP，觀察股價回調到 AVWAP + 9/21 EMA 重疊位時有咩反應。"
    },
    {
      id: "m3",
      num: "03",
      shortTitle: "5 層選股漏斗與觀察清單",
      subtitle: "如何由 6,000 隻股篩出 3–5 隻焦點股",
      duration: "20 分鐘",
      chartKey: "renderFunnelDiagram",
      intro:
        "再靚嘅技術形態，用錯喺一隻冇資金、冇題材、每日波幅得 1% 嘅死股身上都係徒勞。Martin 每日由香港收工／晚上時間，都會用「由上而下 (Top-Down)」嘅 5 層漏斗配合<strong>人工快速翻圖</strong>，只專注市場最有爆炸力嘅「馬群中心 (Horse Center)」。",
      sections: [
        {
          heading: "1. 精準選股篩選條件（TradingView / Deepvue 參數）",
          body: "你可以直接喺 TradingView Screener 或 Deepvue 建立以下 3 個核心掃描器（每日收市後跑一次）：",
          rules: [
            "<strong>爆發力濾網 — ADR% ≥ 5%：</strong>Average Daily Range（20日平均日內波幅）最少 5%。波幅太細嘅慢股（如公用股）就算看對方向都好難跑出 10R。",
            "<strong>相對強勢濾網 — RS Top 2%–10%（1M/3M/6M 強勢榜）：</strong>過往 1 個月、3 個月或 6 個月升幅超過 <strong>+30% 至 +50%+</strong>（Deepvue RS Rating > 85–90）。只做最強龍頭，唔買落後補漲股。",
            "<strong>流動性濾網 — 高日均成交額：</strong>股價 > $10–$20，日均成交量 > 50 萬–100 萬股以上（大型領袖股日均成交額更可達數千萬至 5 億美元+），確保微止損時唔會嚴重滑價。",
            "<strong>板塊主題共振 (Hot Themes)：</strong>同一板塊如果同時有 3–5 隻股票上榜（例如光通訊、半導體設備、AI 電源、量子、加密代理股），代表機構資金正在集體湧入，勝算倍增！"
          ]
        },
        {
          heading: "2. 為什麼 Martin 堅持「人工逐隻翻圖」？",
          body: "程式掃描只係初篩，真正練出盤感靠每日人工按方向鍵快速翻閱 100–300 張日線圖，並將佢哋分入 3 個觀察清單 (Watchlist Buckets)：",
          rules: [
            "<strong>清單 1 — 核心領袖池 (Theme Leaders)：</strong>當下市場最強 30–50 隻主流龍頭，哪怕未有買點都要每日盯住，感受大市強弱溫度。",
            "<strong>清單 2 — 正在回調觀察池 (Pullback Watch)：</strong>剛經歷大升、開始連續 2–5 日縮量回落向 9/21 EMA 或 AVWAP 靠近嘅股票。",
            "<strong>清單 3 — 明日焦點清單 (Focus List · 限 3–5 隻)：</strong>已經回踩到位、波動極度收窄（Inside Day / VCP）、聽晚美股開市準備直接落單嘅 A+ 候選股。"
          ]
        }
      ],
      callout: {
        type: "warn",
        title: "新手最大禁忌：同時盯住 30 隻股開市交易",
        text: "開市後節奏極快，如果你冇喺盤前濃縮到 3–5 隻 Focus List，開市一定會手忙腳亂、亂追 FOMO 股。記住：<strong>90% 嘅功課喺開市前已經做完</strong>。"
      },
      homework: "喺 TradingView 建立 3 個 Watchlist：「1-主題龍頭」、「2-回調觀察」、「3-開市焦點」，並設好 Screener（ADR% ≥ 5、3個月漲幅 ≥ 30%、股價 ≥ $15、日均量 ≥ 500K）。"
    },
    {
      id: "m4",
      num: "04",
      shortTitle: "王牌 Setup A：趨勢回調共振",
      subtitle: "佔 Martin >80% 交易的致勝核心",
      duration: "25 分鐘",
      chartKey: "renderPullbackConfluenceChart",
      intro:
        "呢一單元係全套課程嘅心臟！Martin 喺 TraderLion 專訪親口強調，佢超過 80% 嘅實戰交易都係<strong>趨勢回調 (Trend Pullback)</strong>。我哋唔買喺大家都興奮追高嘅陽線頂，而係買喺市場短暫恐慌洗盤、剛好踩正機構成本線重新轉強嗰一秒。",
      sections: [
        {
          heading: "1. 完整 5 步解剖「三重共振回調」結構",
          body: "一隻合格嘅 A+ 趨勢回調股，喺日線圖必須同時滿足以下 5 個條件（缺一不可）：",
          rules: [
            "<strong>條件 ① 前期強勢推升 (Prior Impulse)：</strong>股價剛走出一輪有力升浪（通常 +30% 以上），均線呈現標準多頭排列（9 EMA > 21 EMA > 50 EMA），最好配合成交量放大。",
            "<strong>條件 ② 波段高點錨定 AVWAP：</strong>將 Anchored VWAP 放喺呢輪推升嘅<strong>最高點 (Base High / Swing High)</strong>，或者前一個突破起點。",
            "<strong>條件 ③ 有秩序縮量回調 3–7 日 (Orderly Low-Vol Pullback)：</strong>股價開始陰跌回踩，但<strong>成交量必須明顯萎縮 (Dry-Up)</strong>。如果係放巨量長陰線暴跌，代表機構出貨，直接踢走！",
            "<strong>條件 ④ 三重支撐共振區 (Confluence Zone)：</strong>價格剛好回落到 <strong>上升中嘅 9 EMA / 21 EMA + AVWAP + 前期水平支撐</strong> 交匯嘅狹窄區域，並且出現止跌訊號（例如下影線、波幅收窄、Inside Day 孕線）。",
            "<strong>條件 ⑤ 唔好盲接飛刀（必須等轉強確認）：</strong>Martin 唔係掛定限價單喺均線盲買，而係等價格喺共振位出現<strong>日內反轉收回 (Reclaim)</strong> 先扣扳機！"
          ]
        },
        {
          heading: "2. 變體結構：Sub-50 EMA / Inside Day Handle 緊密突破",
          body: "除咗強勢股回踩 9/21 EMA，有時龍頭股會喺較深嘅整理期回落到 <strong>50 EMA 機構線附近</strong>：",
          rules: [
            "<strong>波動收縮 (VCP 特性)：</strong>股價貼近 50 EMA 時，每日高低波幅越縮越細，連續出現小實體 K 線甚至 <strong>Inside Day（孕線，今日高低點完全包喺昨日範圍內）</strong>。",
            "<strong>極窄止損優勢：</strong>一旦價格向上突破 Inside Day 頂部（同時站回短期均線或 AVWAP），止損可直接放喺孕線底部下方，風報比同樣高達 10R 以上。"
          ]
        }
      ],
      callout: {
        type: "tip",
        title: "一句口訣記住 A+ 回調",
        text: "<strong>「強勢股 + 急升後縮量回落 3–7 日 + 踩正 9/21 EMA 與 AVWAP 交匯 + 出現縮波幅止跌 + 等收回轉強才買」</strong>。"
      },
      homework: "去「5 大形態圖鑑」切換對比 Trend Pullback 同 Inside Day Handle，然後喺 TradingView 搵出 5 張過去 3 個月符合呢個條件嘅歷史成功案例並截圖做筆記。"
    },
    {
      id: "m5",
      num: "05",
      shortTitle: "日內 1m/5m 進場三式 & EP 跳空",
      subtitle: "點樣將止損壓到 1%–2% 精準扣扳機？",
      duration: "25 分鐘",
      chartKey: "renderIntradayTriggersChart",
      intro:
        "好多同學日線睇得好準，但一到開市落單就輸錢：一係買早咗被洗走，一係追太高止損變 6%。Martin 嘅獨門精準度，來自<strong>「日線定方向與位置，1 分鐘 / 5 分鐘圖定進場點與止損」</strong>，再配合催化劑跳空 Episodic Pivot (EP) 捕捉起爆大牛股。",
      sections: [
        {
          heading: "1. 日內 1m / 5m 三大扣扳機進場手法",
          body: "當你 Focus List 入面嘅股票已經回調到日線 9/21 EMA + AVWAP 共振區，晚上美股開市（香港 21:30 / 22:30）即刻切入 1m / 5m 圖，等以下三種觸發之一：",
          rules: [
            "<strong>手法 1 — 開盤洗盤掃底收回 (Opening Flush Undercut & Reclaim)：</strong>最經典！開市頭 5–30 分鐘股價刻意急跌穿昨日低點或 AVWAP，震走所有散戶止損，隨後放量迅速<strong>重新站回 AVWAP / 當日 VWAP 之上</strong> → 收回一刻即買，止損設喺剛才個洗盤針底下方（往往只需 1%–1.8%！）。",
            "<strong>手法 2 — 5 分鐘開盤高點 / 微下降趨勢線突破 (5m ORH / Micro-Wedge Break)：</strong>股價喺共振區高開企穩，形成緊密 5 分鐘整理或向下微楔形，當放量突破首 5 分鐘高點或微趨勢線 → 順勢買入，止損設喺當日最低價 (LOD) 或該 5 分鐘整理底下方。",
            "<strong>手法 3 — 孕線頂突破 (Inside Day Breakout)：</strong>前一日已經形成極窄 Inside Day，今日一開市放量越過昨日高點 → 直接觸發買入，止損放喺昨日低點或當日低點（以較窄且合理者為準，原則不超 2%–3%）。"
          ]
        },
        {
          heading: "2. 核心 Setup B：催化劑跳空 Episodic Pivot (EP)",
          body: "源自 Qullamaggie 體系，專門捕捉財報大超預期、重大合約、政策利好引發嘅機構重估行情（詳見「形態圖鑑」Setup B 圖解）：",
          rules: [
            "<strong>跳空條件：</strong>股價前期處於橫盤築底（未過度暴升），因重大催化劑開盤<strong>跳空高開 +10% 以上</strong>，而且開盤首 15–30 分鐘成交量已達到平日全日嘅數倍。",
            "<strong>EP 進場與止損：</strong>開市頭 1 分鐘或 5 分鐘若冇即刻崩盤，喺突破 1m / 5m 開盤高點 (ORH) 進場，止損嚴格設於當日最低價 (LOD)。",
            "<strong>EP 特別管理：</strong>EP 股首日波幅極大，如果開盤幾小時內就飆升至 3R–5R 甚至拋物線衝高，Martin 會先喺強勢中分批減倉鎖定利潤，避免利好出盡倒跌。"
          ]
        }
      ],
      callout: {
        type: "warn",
        title: "止損寬度硬規定：如果 LOD 距離超過 3% 點算？",
        text: "如果一隻股開市急抽，買入價距離當日低點已經超過 3%–4%，<strong>寧願錯過都唔好硬追</strong>！或者等佢喺 5 分鐘圖形成一個新嘅高底點 (Higher Low) 收窄區，再用該微結構低點設窄止損。永遠唔好為咗買入而放寬止損規則。"
      },
      homework: "去「5 大形態圖鑑」細看 Setup B（Episodic Pivot）完整圖解，並喺模擬盤 (Paper Trading) 練習喺美股開市首 30 分鐘用 5 分鐘圖標記出 Opening Flush & Reclaim 位置。"
    },
    {
      id: "m6",
      num: "06",
      shortTitle: "雙向武器：跌破 50 EMA 做空策略",
      subtitle: "大市轉熊點樣唔坐以待斃、反手大賺？",
      duration: "20 分鐘",
      chartKey: "renderShort50EmaChart",
      intro:
        "傳統美股動能派（如多數只做多嘅成長股交易員）喺熊市或回調市只能空倉捱打。但 Martin Luk 喺 2025 下半年及 2026 年能夠繼續大幅拋離對手，關鍵武器之一就係佢果斷嘅<strong>「雙向劇本 (Two-Sided Playbook)」</strong>——當領頭羊崩潰，佢會直接反手做空單一過熱個股。",
      sections: [
        {
          heading: "1. 幾時由「做多模式」切換到「做空模式」？",
          body: "做空唔係靠感覺覺得「升太多應該要跌」，而係睇客觀市場訊號：",
          rules: [
            "<strong>大盤與廣度轉弱：</strong>QQQ / SPY / IWM 跌穿 21 EMA，強勢領漲板塊（如半導體 SOXX、AI 龍頭）陸續失守關鍵均線，你手頭嘅做多單連續被止損。",
            "<strong>為什麼直接做空個股，而非只買反向 ETF？</strong>Martin 喺專訪指出，槓桿反向 ETF 存在波動損耗 (Volatility Decay)，震盪市會慢慢蝕錢；直接做空過度炒作、泡沫破裂嘅<strong>單一拋物線股</strong>，下跌速度更快、結構更清晰。"
          ]
        },
        {
          heading: "2. 鐵律：絕不猜頂！等「跌破 50 EMA + 首個弱反彈」",
          body: "新手做空死得最慘就係喺一隻妖股垂直暴升時估頂做空，結果被軋空 (Short Squeeze) 爆倉。Martin 嘅標準做空劇本（見上圖）極度克制：",
          rules: [
            "<strong>步驟 ① 等機構棄守（Structural Crack）：</strong>必須親眼見到該股<strong>放量跌破 50 EMA</strong>，證明大資金已經唔再托底，上升趨勢結構正式破壞。",
            "<strong>步驟 ② 等首個無力反彈（First Weak Relief Rally）：</strong>跌破後唔好喺最低位追空！耐心等佢縮量反彈返去上方阻力區（<strong>9 EMA / 21 EMA / 跌穿咗嘅 50 EMA 天花板 / 破位 AVWAP</strong>）。",
            "<strong>步驟 ③ 阻力受阻進場 + 極窄止損：</strong>喺 5m / 日線見到反彈乏力（例如出現上影線、跌破當日微上升線、無法收復 50 EMA）時做空，止損嚴格放喺<strong>反彈高點上方 1.5%–2.5%</strong>。一旦軋空上破即刻投降！"
          ]
        }
      ],
      callout: {
        type: "warn",
        title: "給零基礎新手嘅誠懇警告",
        text: "做空嘅理論虧損無限，且要面臨借券費同突發收購/軋空跳空風險。如果你係初學者，<strong>頭 6 個月請先 100% 專注學熟「做多回調 (Setup A)」</strong>；當大市跌穿 21/50 EMA 時，對新手而言「100% 現金空倉保護利潤」已經贏過市場 90% 嘅人！熟練後先用 0.25% 超小風險練習做空。"
      },
      homework: "搵出過去一年任何 3 隻曾經暴升數倍後泡沫爆破嘅熱門股（例如前期爆炒嘅 AI/加密/細價概念股），喺日線圖標記佢哋「第一次放量跌破 50 EMA」及「隨後首次縮量反彈遇阻」嘅位置。"
    },
    {
      id: "m7",
      num: "07",
      shortTitle: "倉位計算、減倉與 9 EMA 移動止盈",
      subtitle: "點樣由 +3R 順利揸到 +20R 大魚？",
      duration: "25 分鐘",
      chartKey: "renderExitLifecycleChart",
      intro:
        "「識買係徒弟，識賣先係師父。」好多交易員捉中超級大牛股，卻喺賺 +2R 就嚇到全清，眼白白睇住佢再升 100%。Martin 嘅倉位管理同賣出系統經過多次實戰進化，完美解決「驚利潤回吐」同「太早賣飛」嘅兩難。",
      sections: [
        {
          heading: "1. 數學化倉位計算公式（永遠按止損定股數）",
          body: "Martin 永遠唔會話「每隻股買 $5,000」——咁樣做會導致波幅大嘅股蝕死你、波幅細嘅股賺唔到錢。正確方法永遠用公式倒推：",
          rules: [
            "<strong>標準倉位公式：</strong><code>買入股數 = (帳戶總資金 × 單筆風險%) ÷ (進場價 − 止損價)</code>。",
            "<strong>單筆風險上限：</strong>Martin 喺經歷大回撤教訓後，將每筆交易風險壓到極低：<strong>0.3% 至 1.0%</strong>（新手建議固定 <strong>0.5%</strong>，連輸 10 次都只係蝕 5%，心理完全頂得順）。",
            "<strong>動態槓桿「先賺後加 (Earned Cushion)」：</strong>新手禁止用 Margin。當你進階後，Margin 亦絕非長期開滿 200%–350%，而係靠已有浮盈做安全墊——手頭第一批單已經升到 +3R 並推高止損到保本位（零風險）時，先有資格用新資金加開新倉。"
          ]
        },
        {
          heading: "2. 賣出與移動止盈 4 階段生命週期（詳見上圖）",
          body: "從進場嗰一秒開始，按以下 4 個明確階段執行，零主觀猜測：",
          rules: [
            "<strong>階段 ① 進場後即時掛硬止損 (-1R)：</strong>成交即刻落 Stop Order，絕唔容許「睇下收市點先」而變成 -5R 災難。",
            "<strong>階段 ② 達 +3R 至 +5R → 只減倉 10%–15%（Finance the Stop）：</strong>Martin 早期曾經喺 +2R/+3R 賣走 30%–50%，後來發現嚴重拖累大贏家複利！改為只賣出 <strong>10%–15%</strong> 收回原本嘅 1R 止損成本，保留 85%–90% 重倉食大浪。",
            "<strong>階段 ③ 9 EMA 升穿買入價 → 餘倉止損移至保本位 (Breakeven)：</strong>此時呢筆交易已經變成「免費彩票」，最多打和，向上空間無限！",
            "<strong>階段 ④ 騎浪與最終出場：</strong>只要股價<strong>收市企穩喺上升中嘅 9 EMA 之上</strong>就死揸唔放（特大趨勢或震盪較大時可參考 21 EMA）。只有兩個情況出場：(A) 股價垂直拋物線急拉遠離均線出現散戶狂熱高潮（分批賣入強勢）；(B) 日線收盤正式跌破 9 EMA，無條件平倉鎖定利潤！"
          ]
        }
      ],
      callout: {
        type: "tip",
        title: "即刻試用微止損計算機",
        text: "去「微止損倉位 & 數學模擬器」輸入你嘅真實資金（例如 $10,000 USD）、風險 0.5%、進場價 $50.20、止損價 $49.30，系統會自動幫你計出精準股數、+3R/+5R 減倉 15% 嘅股數同目標價！"
      },
      homework: "為自己設定一條不可違背嘅「單筆風險鐵律」（例如學習期一律 0.25%–0.5%），並每次落單前強制用計算機計股數。"
    },
    {
      id: "m8",
      num: "08",
      shortTitle: "心理紀律、回撤防禦與香港作息",
      subtitle: "從 2025 年 12 月 -26.6% 學識如何長存市場",
      duration: "20 分鐘",
      chartKey: "renderFunnelDiagram",
      intro:
        "技術只佔交易成功嘅 30%，其餘 70% 係如何喺連續止損同暴賺後嘅狂妄之中保住條命。Martin 最值得敬佩嘅地方，係佢喺訪問同直播從不隱瞞自己嘅大回撤與失誤。",
      sections: [
        {
          heading: "1. 冠軍嘅真實傷疤：2025 年 12 月 74 戰僅 9 勝 (-26.6%)",
          body: "即使喺奪冠創紀錄嘅 2025 年，12 月份震盪絞肉市依然令 Martin 喺短短幾週內回撤 26.6%（74 筆交易只贏 9 筆）。此外佢亦坦承犯過兩大心理毛病：<strong>大賺後嘅紀律鬆懈 (Behavioral Slippage)</strong>（因為亢奮而開始買入 B/C 級雜質股）以及<strong>過早微觀管理賣飛大牛股（例如 ARM）</strong>。",
          rules: [
            "<strong>防禦鐵律 ① 資金曲線反饋 (Equity Curve Feedback)：</strong>當你連續止損、帳戶出現回撤時，代表「市場環境唔啱你套系統」——<strong>立即縮減單筆風險一半（例如由 0.5% 降到 0.25%）甚至空倉</strong>，絕對唔可以加大注碼想「一鋪翻本」！",
            "<strong>防禦鐵律 ② 加倉速度慢過帳戶增長 (Size Up Slower Than Account Grows)：</strong>帳戶剛暴升 30%–50% 時，唔好即刻將每筆倉位等比放大，先用舊倉位穩陣行多幾週，防止喺回調頂部食重倉回吐。",
            "<strong>防禦鐵律 ③ 里程碑出金鎖定利潤：</strong>每當帳戶創下重大里程碑，定期抽走部分利潤去安全戶口，令自己心理壓力大幅下降，交易自然更冷靜。"
          ]
        },
        {
          heading: "2. 香港時區獨有優勢（HKT 實戰每日時間表）",
          body: "Martin 喺香港炒美股反而擁有天然優勢：日間可以專心工作/返學，完全唔會望住盤面手癢；夜晚精神飽滿做功課同盯開市頭一小時！",
          rules: [
            "<strong>20:00 – 21:00 HKT（盤前功課）：</strong>檢查大盤 QQQ/SPY/IWM、跑掃描器、人工翻圖、定出 3–5 隻 Focus List、畫好 AVWAP 與進場價/止損價，計定股數。",
            "<strong>21:30 – 22:30 HKT（夏令開市黃金一小時 · 冬令為 22:30 – 23:30）：</strong>80% 嘅 A+ 進場訊號（Opening Flush & Reclaim / 5m ORH / EP）都會喺首 60 分鐘出現！嚴格執行計劃、掛好止損單。",
            "<strong>22:30 後（無需通宵熬夜！）：</strong>因為我哋做嘅係 <strong>Swing Trading 波段動能</strong>而非高頻炒單，只要已經掛好硬止損同價位提示 (Alerts)，完全可以安心瞓覺，避免半夜精神唔集中亂改單！",
            "<strong>翌日早上 / 傍晚（15 分鐘覆盤）：</strong>檢查昨日收盤有冇跌破 9 EMA、更新交易日誌（記錄情緒、有冇跟足規則、R 倍數結果）。"
          ]
        }
      ],
      callout: {
        type: "quote",
        title: "結業前最重要嘅一句話",
        text: "「如果你連 0.5% 風險嘅小帳戶都未可以穩定執行止損同 9 EMA 追蹤，放大資金只會放大你嘅虧損。先用 8 週走完我哋嘅模擬→迷你實盤訓練路線，過程比一兩筆盈虧重要一百倍。」"
      },
      homework: "前往「實戰睇圖測驗 & 8週路線」完成 6 題實戰測驗，或者先讀埋最新加嘅單元 09（2026 年 12 月 TraderLion 最新專訪）！"
    },
    {
      id: "m9",
      num: "09",
      shortTitle: "🔥 2026.12 TraderLion 新訪精髓",
      subtitle: "+2,115% 冠軍進化論：點解放棄追突破、壓低風險至 0.3%？",
      duration: "20 分鐘",
      chartKey: "renderDec2026EvolutionDiagram",
      intro:
        "2026 年 12 月 20 日，<strong>TraderLion 主持人 Richard Moglen</strong> 發佈咗最新一期 Martin Luk 深度專訪（<em>+2115% Return In 1 Year - Trading Pullbacks & Shorts over Breakouts</em>）。喺奪得 2025 USIC 冠軍 (+969.8%) 後，Martin 喺 2026 年截至 10 月已經狂賺 <strong>+2,115%</strong>！呢一課將佢最新專訪入面最值錢嘅進化心法、實戰名局同新手避坑指南全部拆解俾你。",
      sections: [
        {
          heading: "1. 點解佢喺 2026 年進一步減少傳統突破，>80% 轉做回調與做空？",
          body: "好多睇住 Qullamaggie 學交易嘅人會問：「傳統突破唔係已經好勁咩？」Martin 喺最新專訪道出殘酷現實：喺輪動極快、機構演算法橫行嘅現代美股，<strong>直接追高突破極易遇上假突破 (Fakeout) 被即時掃止損</strong>，而且止損位往往偏寬。",
          rules: [
            "<strong>回調提供無可比擬嘅「止損幾何優勢」：</strong>喺強勢領袖股（例如佢喺 2026 年做多嘅 <strong>Dell、Corning (GLW)</strong>）回落至 9/21 EMA 或 AVWAP 支撐位進場，止損距離極短，令佢就算只冒極低帳戶風險，依然可以買入足夠有效倉位。",
            "<strong>雙向靈活切換（唔死守做多）：</strong>當某個板塊或商品出現極端散戶狂熱泡沫，佢會果斷切換做空。例如 2026 年 1 月做空拋物線見頂嘅<strong>黃金與白銀</strong>、7 月捕捉<strong>半導體板塊</strong>轉弱做空、以及 10 月做空暴升超過 8,000% 後見頂崩潰嘅 <strong>SanDisk</strong>！",
            "<strong>做空工具選擇：</strong>對於高風險拋物線商品（如金銀）或借券困難嘅標的，靈活運用高流動性工具可減少個股借券費同突發隔夜風險；而個股做空一定等待動能衰竭與關鍵均線（如 50 EMA）破位後反彈受阻。"
          ]
        },
        {
          heading: "2. 專訪最震撼嘅 3 條「2026 保命風控進化鐵律」",
          body: "Martin 喺最新專訪非常坦誠地剖析自己點樣喺連續大賺之後出現「紀律鬆懈 (Behavioral Slippage)」同過早賣飛（如 ARM），於是立下 3 條硬規定保護自己：",
          rules: [
            "<strong>最新鐵律 ① 單筆風險壓到極致 — 0.3% per trade！</strong>你冇睇錯，連年賺 +2,115% 嘅冠軍都唔係每單賭 3%–5%，而係將基準風險壓低至 <strong>0.3%</strong>！因為配合日內 1m/5m 1%–1.5% 超窄止損，0.3% 風險已經對應 20%–30% 帳戶倉位，即使連輸 10 次都只蝕 3%，心理完全唔會崩潰！",
            "<strong>最新鐵律 ② 加倉速度必須「慢過」帳戶增長速度：</strong>當帳戶突然大賺 50%–100%，絕唔可以即時等比放大注碼，要故意留一段緩衝期，防止喺市場轉向頂部用最大倉位食巨額回撤。",
            "<strong>最新鐵律 ③ 大勝後強制「定期出金」鎖定利潤：</strong>將部分賺返嚟嘅錢直接轉出交易戶口！一方面保住真實財富，另一方面強制降低自己大賺後嘅亢奮心態，回歸冷靜執行。"
          ]
        },
        {
          heading: "3. 給完全新手嘅「抄功課清單」（邊啲即學、邊啲暫時咪學！）",
          body: "睇完高手專訪最怕盲目模仿錯誤嘅部分。作為新手，請嚴格分清楚：",
          rules: [
            "<strong>✅ 今日即刻照抄（100% 適合新手）：</strong>① 單筆風險壓低至 <strong>0.3%（或 $10–$20 迷你倉）</strong>；② 專注 <strong>強勢股回調 (Setup A)</strong> 而唔係追高；③ 接受 20%–30% 低勝率，用 9 EMA 留住贏家；④ 賺錢後慢慢加大倉位、絕不衝動膨脹。",
            "<strong>🚫 頭一年絕對唔好學（留待穩定盈利後）：</strong>① 唔好模仿佢做空黃金/白銀/SanDisk 拋物線；② 唔好模仿佢開 200%–300% Portfolio Margin（新手必須 100% 現金無槓桿！）。"
          ]
        }
      ],
      callout: {
        type: "quote",
        title: "2026.12 TraderLion 專訪最核心一句",
        text: "「你唔需要冒高風險去賺高回報——恰恰相反，將單筆風險壓低到 <strong>0.3%</strong>、專注回調微止損、活過連敗震盪期，當大行情來臨時自然會跑出驚人複利。」"
      },
      homework: "打開本網站嘅「⊞ 倉位 & 數學模擬器」，試下將單筆風險調到 Martin 最新嘅 0.3%，睇下當止損寬度得 1.5% 時，0.3% 風險其實已經可以買到幾大倉位！"
    }
  ],

  atlas: [
    {
      id: "setup_a",
      name: "Setup A：趨勢回調三重共振 (>80% 核心)",
      badge: "做多王牌",
      badgeClass: "badge-emerald",
      chartKey: "renderPullbackConfluenceChart",
      when: "大盤 QQQ 企穩 21 EMA，主流強勢股大升 30%+ 後開始縮量回調 3–7 日。",
      trigger: "股價觸及 9 EMA / 21 EMA + 波段高點 AVWAP 共振區，日內出現洗盤收回 (Reclaim) 或站上微趨勢線。",
      stop: "當日洗盤最低價 (LOD) 下方，寬度嚴格控制在 1.0%–2.5%（絕不超 3%）。",
      exit: "+3R~+5R 減倉 10–15% 鎖定止損成本 → 9 EMA 上穿成本移止損至保本 → 沿 9 EMA 騎大浪至收破 9 EMA 或拋物線高潮分批賣。",
      avoid: "放巨量長陰線急跌、股價離 9 EMA 仲好遠（半空買入）、大盤處於明確下跌通道。"
    },
    {
      id: "setup_intraday",
      name: "日內三式：1m / 5m 微止損進場手法",
      badge: "精準扳機",
      badgeClass: "badge-cyan",
      chartKey: "renderIntradayTriggersChart",
      when: "日線已到位（Focus List 候選股），美股開市首 5–60 分鐘內尋找極窄止損切入點。",
      trigger: "① Opening Flush 洗盤破低後放量收回 AVWAP；② 突破 5m ORH / 微下降線；③ 突破 Inside Day 孕線頂。",
      stop: "洗盤針底 / 日內微結構低點下方（通常僅 0.9%–1.8%），令相同 0.5% 風險可配置高效率部位。",
      exit: "若開市 30 分鐘內即刻跌破觸發針底，果斷止損；若順勢拉出強勢陽線，轉回日線級別持倉管理。",
      avoid: "開盤 1 分鐘垂直衝高 +6% 後盲目追入（此時止損距 LOD 過寬，極易被回抽掃死）。"
    },
    {
      id: "setup_b",
      name: "Setup B：催化劑跳空 Episodic Pivot (EP)",
      badge: "起爆捉妖",
      badgeClass: "badge-amber",
      chartKey: "renderEpisodicPivotChart",
      when: "長期橫盤冷門股或剛築底龍頭，突然因爆表財報、重磅合約或行業利好盤前跳空 +10% 以上。",
      trigger: "開市爆量（首 15–30 分鐘已達平日數倍量），價格突破 1m / 5m 開盤高點 (ORH) 確認機構掃貨。",
      stop: "當日最低價 (LOD) 下方（如過寬則縮減股數確保帳戶風險 ≤ 0.5%–1%）。",
      exit: "EP 首幾日波動極大，衝高時先分批落袋鎖盈，餘倉以跳空日 AVWAP 及 9 EMA 追蹤大波段。",
      avoid: "消息出爐前股價已提前暴漲 80%（極易變成利好出貨 Buy the rumor, sell the news）。"
    },
    {
      id: "setup_c",
      name: "Setup C：跌破 50 EMA 首個弱反彈做空",
      badge: "熊市雙向",
      badgeClass: "badge-crimson",
      chartKey: "renderShort50EmaChart",
      when: "大市轉弱跌穿 21 EMA，過熱板塊或暴升數倍嘅拋物線領漲股正式放量失守 50 EMA。",
      trigger: "跌破 50 EMA 後耐心等首個縮量無力反彈，股價觸及上方 9/21/50 EMA 阻力區受阻轉跌時做空。",
      stop: "嚴格設於反彈高點上方 1.5%–2.5%，絕不與軋空硬扛。",
      exit: "下跌急加速時逢低分批平倉（做空回補速度極快，唔好過度貪婪），或站回 9 EMA 全清。",
      avoid: "股價仍在 9/21/50 EMA 之上強勢拉升時「估頂做空」——呢個係做空者爆倉頭號元兇！"
    },
    {
      id: "setup_exit",
      name: "賣出生命週期：Finance the Stop + 9 EMA 追蹤",
      badge: "鎖盈騎浪",
      badgeClass: "badge-violet",
      chartKey: "renderExitLifecycleChart",
      when: "所有成功發動並脫離成本區嘅波段多單通用管理藍圖。",
      trigger: "+3R–+5R 先減倉 10%–15% 覆蓋初始止損；當 9 EMA 升穿買入價即刻移動止損至保本位。",
      stop: "初期為微止損 → 升破後為保本止損 → 主升段為「日線收市價跌破 9 EMA」（強大波段可留部分參考 21 EMA）。",
      exit: "雙重出場機制：拋物線急升遠離 9 EMA 時分批主動減倉；正常趨勢則等收盤破 9 EMA 機械化清倉。",
      avoid: "賺少少 +1.5R 就驚回吐全部賣光，或者跌破 9 EMA/21 EMA 仲抱住幻想唔肯走。"
    }
  ],

  checklist: [
    { id: "c1", weight: "critical", title: "大盤環境配合 (Market Regime)", desc: "做多時 QQQ / SPY 企穩或重上 21 EMA；若大市明顯弱勢已縮減風險或只做空頭結構。" },
    { id: "c2", weight: "critical", title: "屬於主流熱門主題 (Hot Theme)", desc: "股票屬於當下資金集中嘅領漲板塊（AI、半導體、光通訊、量子等），同板塊有多隻強股呼應。" },
    { id: "c3", weight: "normal", title: "爆發力與流動性達標 (ADR ≥ 5% + 高成交額)", desc: "ADR ≥ 5% 確保有波幅潛力，且日均成交量足夠大，微止損進出無明顯滑價。" },
    { id: "c4", weight: "normal", title: "相對強勢領袖 (RS Top 10%)", desc: "前期具備明顯升浪（如近 1–3 個月 +30%+），做多單企於 50/200 均線之上。" },
    { id: "c5", weight: "critical", title: "健康縮量回調 / 緊密收窄", desc: "回調過程連續 3–7 日縮量或出現 Inside Day 孕線，冇出現巨量長陰派發。" },
    { id: "c6", weight: "critical", title: "多重支撐共振區 (Confluence)", desc: "進場位靠近 9 EMA / 21 EMA（或 50 EMA）與波段高點 Anchored VWAP 交匯區。" },
    { id: "c7", weight: "critical", title: "已見日內轉強觸發訊號", desc: "唔係盲接飛刀！已於 1m/5m 見到洗盤收回 AVWAP、突破 5m ORH 或微趨勢線。" },
    { id: "c8", weight: "critical", title: "極窄止損位清晰（≤ 2%–3%）", desc: "止損設於清晰技術低點（LOD / 針底），距離進場價盡量 ≤ 2%（最寬不超 3%）。" },
    { id: "c9", weight: "critical", title: "已用公式計準股數（單筆風險 ≤ 0.5%–1%）", desc: "嚴格按帳戶風險上限反推股數，唔受情緒影響隨意重倉；冇業績公佈前夕賭博風險。" },
    { id: "c10", weight: "normal", title: "情緒平靜且寫定賣出劇本", desc: "唔係剛大賺亢奮、亦唔係剛止損想報復；已記低 +3R/+5R 減倉價及 9 EMA 追蹤規則。" }
  ],

  hkRoutine: [
    { time: "20:00 – 20:30 HKT", phase: "盤前 Step 1：大盤與板塊掃描", tasks: "檢查 QQQ / SPY / IWM 日線位置與 9/21/50 EMA 關係；觀察哪些板塊 ETF 領漲或破位，決定今日進攻定防守。" },
    { time: "20:30 – 21:10 HKT", phase: "盤前 Step 2：跑掃描器 & 人工翻圖", tasks: "更新 TradingView / Deepvue（ADR ≥ 5%、RS Top 10%），人工翻閱觀察池，挑選 3–5 隻踩正 9/21 EMA + AVWAP 嘅 Focus List。" },
    { time: "21:10 – 21:25 HKT", phase: "盤前 Step 3：畫線、設提示與計股數", tasks: "喺 Focus List 標好波段高點 AVWAP、預計觸發價、微止損價，並預先計好每隻股嘅股數，寫入進場計劃（零臨場思考）。" },
    { time: "21:30 – 22:30 HKT (夏令)", phase: "開市黃金 1 小時：精準執行", tasks: "冬令為 22:30–23:30。切換 1m/5m 盯緊 3–5 隻焦點股，等 Opening Flush & Reclaim 或 5m ORH 觸發，成交後即秒掛硬止損單！" },
    { time: "22:30 – 23:00 HKT", phase: "盤中管理與安心離場", tasks: "檢查持倉有冇到達 +3R/+5R 減倉位；其餘所有持倉確認硬止損與價格警報已掛妥，即可關電腦休息，無需通宵睇市。" },
    { time: "翌日日間 (15 分鐘)", phase: "盤後覆盤與交易日誌", tasks: "記錄昨日進出點截圖、是否嚴格遵守檢核表、有無衝動犯規；檢查收市價有否跌破 9 EMA 需要於今晚處理。" }
  ],

  quiz: [
    {
      id: "q1",
      chartKey: "q1_pullback",
      question: "睇圖實戰 1：一隻 AI 主流領袖股過去 3 週急升 +45%，連續 4 日縮量回踩 9 EMA 與波段高點 AVWAP 交匯區；今日開盤短暫向下插針洗盤後，放量收回 AVWAP 之上，距離洗盤低點僅 1.6%。你應該點做？",
      options: [
        "A. 呢個係標準 Martin Luk 王牌 Setup A！按 0.5% 帳戶風險計好股數買入，止損設於洗盤針底下方 1.6%。",
        "B. 等佢再大升 +10% 創歷史新高之後先追入，咁樣穩陣啲。",
        "C. 既然連跌 4 日代表轉熊，即刻反手做空。",
        "D. 唔設止損直接買入一半身家，博佢升一倍。"
      ],
      correct: 0,
      explain: "完全正確！強勢領袖股 + 縮量回調 3–7 日 + 9 EMA 與高點 AVWAP 共振 + 開盤洗盤收回（Flush & Reclaim）+ 1.6% 極窄微止損，呢個正正係 Martin Luk 佔 80%+ 嘅 A+ 黃金買點！"
    },
    {
      id: "q2",
      chartKey: "q2_extended_short",
      question: "睇圖實戰 2：一隻熱門概念股連升 6 支大陽線，現價遠離 9 EMA 與 50 EMA 並剛創波段新高，好多散戶都話「升太多一定會大跌」。根據 Martin Luk 規則，你應該點做？",
      options: [
        "A. 即刻重倉做空估頂，賺佢暴跌嗰浸。",
        "B. 立刻市價追高做多，唔買怕執輸 (FOMO)。",
        "C. 堅決觀望 (PASS)！既唔喺遠離均線處追多，亦絕唔喺 50 EMA 之上猜頂做空。",
        "D. 買入 3 倍反向 ETF 擺喺度等佢跌。"
      ],
      correct: 2,
      explain: "滿分紀律！Martin 兩大鐵律同時生效：(1) 遠離 9/21 EMA 追高會令止損過寬；(2) 絕對唔喺強勢上升期（企穩 50 EMA 之上）猜頂做空，否則極易被軋空爆倉。正確做法係放進觀察清單，等佢健康回調（做多機會）或未來放量跌破 50 EMA（做空雷達）。"
    },
    {
      id: "q3",
      chartKey: "q3_short_50ema",
      question: "睇圖實戰 3：大盤 QQQ 已跌破 21 EMA 轉弱。一隻前期暴漲 300% 嘅主題股上週放巨量跌破 50 EMA，近 3 日出現縮量弱反彈，剛好掂到 50 EMA 下緣並收出長上影陰線。最佳策略係？",
      options: [
        "A. 跌咁多好抵買，撈底博佢重返歷史高位。",
        "B. 標準 Setup C 做空結構！可於受阻確認時輕倉做空，止損嚴格設於反彈高點上方 1.5%–2.5%。",
        "C. 重倉做空而且唔設止損，因為佢已經跌破 50 EMA 必死無疑。",
        "D. 等佢再暴跌 25% 之後先喺最低位追空。"
      ],
      correct: 1,
      explain: "精準命中！Martin 做空唔靠估頂，而係等「放量跌破 50 EMA 確認機構棄守」→「首個縮量弱反彈遇 50 EMA 阻力受阻」先切入做空，並用反彈高點設極窄止損保護自己！"
    },
    {
      id: "q4",
      chartKey: "q4_chase_breakout",
      question: "睇圖實戰 4：你睇中嘅股票昨日突破後，今日又再大升，兩日累計已升 +26%，現價距離 9 EMA 高達 12%，距離當日低點亦超過 7%。你錯過咗買點，依家應該？",
      options: [
        "A. 照追！強者恆強，止損放 10% 咪得囉。",
        "B. 放過呢一浸！將佢留喺「回調觀察池」，喺波段高點掛好 AVWAP，耐心等佢未來縮量回踩 9/21 EMA 先再出手。",
        "C. 立即買入同一板塊最落後、仲喺 200 均線下面嘅平價股補漲。",
        "D. 用 3 倍槓桿追入博聽日再高開。"
      ],
      correct: 1,
      explain: "正確！放寬止損到 10% 會徹底破壞 Martin 系統嘅倉位數學同高 R 倍數優勢。錯過一隻股永遠唔會令你破產，但喺延伸位亂追高先會。放落觀察清單等下一次健康回調先買！"
    },
    {
      id: "q5",
      chartKey: null,
      question: "倉位與賣出管理題：你用 $20,000 帳戶、單筆風險 0.5% ($100)，喺 $50.00 買入一隻股，止損 $49.00（即 1R = $1.00，買咗 100 股）。幾日後股價升至 $54.00 (+4R)，9 EMA 升至 $51.20。按 Martin Luk 最新進化版規則應該點處理？",
      options: [
        "A. 賺咗 4R 好開心，即刻 100 股全部清倉離場！",
        "B. 賣走 50% (50 股)，其餘止損繼續擺喺 $49.00。",
        "C. 減倉約 10%–15% (15 股) 先「Finance the Stop」收回風險成本；因為 9 EMA ($51.20) 已高於買入價，將餘下 85 股止損移至保本位 $50.00，並沿日線 9 EMA 追蹤大趨勢！",
        "D. 唔止盈、亦唔推止損，直接加倉 300% 賭佢變十倍股。"
      ],
      correct: 2,
      explain: "100 分！Martin 明確分享過早期賣 30%–50% 太易切斷大牛股複利；進化後只喺 +3R~+5R 減倉 10%–15% 覆蓋初始止損，一旦 9 EMA 上穿成本位即移至保本，保留 85%+ 核心倉位沿 9 EMA 食盡 10R–20R+ 主升浪！"
    },
    {
      id: "q6",
      chartKey: null,
      question: "心理與風控題：呢個月份美股處於極端震盪市，你跟足策略做咗 15 筆交易，連續止損 11 筆（帳戶回撤 -5.5%），心情開始焦躁想追返條數。Martin Luk 喺 2025 年 12 月經歷回撤後嘅標準應對係？",
      options: [
        "A. 將單筆風險由 0.5% 提高到 2%，只要中一筆就可以一次追返全部虧損。",
        "B. 承認市場環境轉差，立即將單筆風險減半（如降至 0.25%）或暫停交易改為純觀察，只等最高質素 A+ 共振且大市回穩先慢慢恢復倉位。",
        "C. 放棄微止損系統，改為買完唔設止損做長線價值投資。",
        "D. 每日增加交易次數到 20 筆，加快搵返感覺。"
      ],
      correct: 1,
      explain: "正確！Martin 強調「資金曲線反饋 (Equity Curve Feedback)」：連輸唔係叫你加大注碼賭博，而係市場俾你嘅即時紅燈！減半風險、收縮戰線、保住本金，等下一波主流趨勢啟動時你先有子彈賺大錢。"
    }
  ],

  roadmap: [
    { week: "第 1 週", phase: "地基建立", goal: "完成極簡圖表設定與歷史覆盤", tasks: "閱讀單元 M1–M2；設定 TradingView（9/21/50 EMA + 200 SMA + AVWAP）；每日翻閱 50 張過去一年大牛股，標記出 30 個「回調至 9/21 EMA + AVWAP」成功案例截圖。" },
    { week: "第 2 週", phase: "選股漏斗", goal: "建立香港時間每日掃描習慣", tasks: "閱讀單元 M3；設定 ADR ≥ 5% / RS Top 10% 掃描器；連續 5 個交易日於香港晚上 20:30 整理出翌日 3–5 隻 Focus List，不落真錢，純記錄翌日表現。" },
    { week: "第 3 週", phase: "微止損扳機", goal: "模擬盤練習 1m/5m 精準進場", tasks: "閱讀單元 M4–M5；開市首小時用 Paper Trading 練習 Opening Flush & Reclaim 及 5m ORH 進場，強制每筆止損 ≤ 2.5%，並記錄有冇犯追高毛病。" },
    { week: "第 4 週", phase: "賣出與持倉", goal: "模擬盤跑通完整 +3R 減倉與 9 EMA 追蹤", tasks: "閱讀單元 M7；在模擬盤嚴格執行「+3R–5R 減倉 15% + 保本止損 + 收破 9 EMA 出場」，完成至少 20 筆模擬交易並統計勝率與平均 R 值。" },
    { week: "第 5 週", phase: "迷你實盤期", goal: "真金白銀 0.25% 超小風險試水溫", tasks: "只使用帳戶 0.25% 單筆風險（絕不用 Margin！），克服真實金錢下單與執行微止損嘅心理阻力。每筆交易前必須填寫「10 項檢核表」。" },
    { week: "第 6 週", phase: "深度覆盤", goal: "檢討首 20 筆實盤數據與過濾 B/C 級雜訊單", tasks: "閱讀單元 M8；回顧所有實盤截圖，找出邊類交易最易蝕錢（通常係追高或大盤弱勢硬做多），寫出屬於自己嘅「禁做清單」。" },
    { week: "第 7 週", phase: "標準風險期", goal: "勝率與紀律達標後升至標準 0.5% 風險", tasks: "若首 20–30 筆實盤嚴格遵守止損且期望值為正，可將單筆風險提升至 0.5%（仍保持 1x 現金倉位，不開槓桿），開始練習辨識 EP 跳空機會。" },
    { week: "第 8 週+", phase: "系統成熟", goal: "引入防守與進階雙向思維", tasks: "閱讀單元 M6；先學會大盤破 21 EMA 時果斷降風險/空倉保護成果；在累積至少 3 個月穩定盈利數據後，再視乎個人熟練度用 0.25% 風險謹慎測試 50 EMA 做空劇本。" }
  ]
};
