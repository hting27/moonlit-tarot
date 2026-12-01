# 桌景素材與生成紀錄

## 水晶球施法姿勢與動畫

- 新增素材：`assets/moonlit-casting.png`
- 使用內建 image_gen 編輯原背景，保留房間與角色，將原本平放的雙手改為環繞水晶球的施法姿勢。
- 光霧、掌心光流、星點與旋轉光環由原創 SVG 與 CSS 動畫呈現；正常動態模式約 3.8 秒後才展開卡牌，減少動態效果模式採短暫靜態光暈。
- 初始牌堆以 22 層紙張邊緣與燙金封面呈現厚度，持續橫放於桌面。

### 施法姿勢的最終編輯提示

Use case: precise-object-edit. Edit target: the attached moonlit tarot room illustration. Create an aligned alternate animation frame for this exact website background. Change ONLY the seated veiled woman's hands and forearms: she now holds both hands hovering gracefully beside and slightly above the crystal ball, palms directed inward toward it, fingers relaxed and elegantly separated as if gently casting a calming spell. Left hand near x=580 y=425 and right hand near x=955 y=425 in the 1536x1024 canvas; wrists lead naturally from the same black sleeves. Both hands must be clearly visible framing the glowing orb without covering it. EXACTLY two anatomically correct hands, five fingers on each; remove the original resting hands from the tabletop by moving them into the new pose. Add a subtle warm lavender reflection of the orb onto fingertips, understated light only; leave magical rings and particles out because they will be animated in code. Preserve the woman's identity and completely veiled face, black robe, jewelry style, chair, velvet curtains, all candles, flowers, moon and celestial arc, the crystal ball center x768 y487, its exact size and stand, the empty lower tabletop, camera, framing, colors and all other object positions. Keep the image the exact same 1536x1024 composition with pixel-aligned background wherever possible. Mysterious, peaceful and reassuring, no horror. No cards, no text, no logos, no watermark.


本次使用內建 image_gen 工具產生背景，無使用 CLI 或 API 金鑰。

- 專案素材：`assets/moonlit-sanctuary.png`
- 牌背的燙金效果由原創 SVG 金屬色階、壓印陰影、絨面顆粒與滑過高光呈現。
- 每輪先洗勻全副 78 張牌，再以占卜師一側為扇形中心，分成三層、每層 26 張，在同頁顯示。所選卡牌先標記並保持牌背，可取消重選；確認後才翻面，其他卡牌保持位置。日誌也保存原桌面位置。

## 最終生成提示

Use case: stylized-concept. Asset type: immersive tarot room background illustration for a website, landscape 1536x1024. First-person view sitting at a fortune-telling table, looking across the table at a mysterious adult woman seated opposite. She wears a flowing black hood and a fine translucent black veil that obscures her face into a gentle dark silhouette, no visible bright eyes. Elegant calm posture, welcoming rather than sinister. A luminous round glass crystal ball on an ornate antique brass stand is centered in front of her, softly glowing lavender and moonlight silver, with subtle inner mist. Two warm amber candles at the far left and right. Deep aubergine velvet curtains frame her, with a subtle celestial arc above, soft stars and haze. In the lower 40 percent of the image, a broad empty dark purple velvet tabletop viewed in perspective with generous space for interactive tarot cards added later; do NOT paint any cards on the table. Subject in upper center, crystal ball around center vertical. Palette midnight plum, dark indigo, muted antique gold, soft lavender highlights. Painterly cinematic fine-art realism, rich tactile cloth and glass, soft film grain, gentle chiaroscuro, restrained mystical light. Atmosphere is mysterious, reassuring, peaceful and safe. No text, no symbols resembling letters, no logos, no watermark, no horror, no skulls, no harsh gaze, no extra people. Keep silhouette and orb readable on both desktop and centered mobile crop.

