---
name: "pseudo-r2v-face-lock"
description: "Use when generating AI character videos (e.g. Grok Imagine, Google Vids/Flow, or reference-capable video models) that need consistent face and identity across turns, quick cuts, and multiple angles using a multi-angle character sheet (pseudo-R2V) instead of a single start frame."
---
# 擬 R2V（Reference-to-Video）角色鎖臉生片工作流

用「多角度角色設定表」取代單張首幀圖，讓 AI 影片模型在轉身、快切、多角度運鏡時仍維持人物臉部與造型一致。適用於 Grok Imagine（內建生片）、Google Vids／Flow，以及支援參考圖的影片模型（如 Meta Muse Video2）。

## 適用與不適用情境
- **適合**：AI 虛擬角色（如人物特寫、日常 Vlog、走動轉身、快切多鏡頭）需要跨鏡頭保持同一張臉與髮型穿搭。
- **不適合**：需要嚴格固定特定背景、招牌文字或精準室內配置（如特定工廠產線、固定房間陳設）；這類情境改用「首幀圖／分鏡圖＋I2V」。

## 執行步驟
1. **準備多角度角色設定表（Character Sheet）**
   - 產出 1 張包含**臉部特寫＋正面、側面、背面三視圖**的角色定裝圖。
   - 使用乾淨純色或中性背景，不要把複雜場景放進設定表，避免模型誤把背景雜物鎖進影片。
2. **以「人物參考」匯入，不當作首幀**
   - 在支援參考圖的影片生成工具（Grok Imagine、Google Vids／Flow 等）中，將角色設定表作為人物參考（Reference Image）匯入，而非當作影片第 1 格。
   - 省錢原則：測試階段優先用內建生片或 Google Vids 免費附帶額度，不要為測試額外儲值付費第三方點數站。
3. **撰寫「第 0 秒直接進新場景」提示詞**
   - 明確指定「第 0 秒直接從目標新場景開始演出（不要從白底設定表過渡）」。
   - 清楚寫出：角色動作、表情、鏡頭運鏡（如手持自拍、跟拍、推鏡轉身）、光線氛圍與服裝。
   - **簡化背景描述**：避開需要精準顯示的文字、招牌與複雜建築細節（因為此法只鎖人、不鎖場景，細碎背景容易飄移）。
4. **抽樣挑選與迭代**
   - 擬 R2V 仍有隨機性，建議同組提示詞抽 2–3 次挑選臉部最穩、背景穿幫最少的片段，再進剪輯或配音。

## 來源參考
- Threads `@chiyo.manga`（https://www.threads.com/@chiyo.manga/post/DhPyc3pGOMm）
