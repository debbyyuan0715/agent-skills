---
name: ai-video-storyboard-first
description: >-
  Use before generating any AI video that spends video quota or credits
  (e.g., Google Vids, Grok Imagine, Veo, Runway, Kling) to plan a 3x3 storyboard
  first, enforce shot continuity, and avoid unauthorized reruns.
  在產生任何會消耗影片額度或點數的 AI 影片之前使用：先規劃 3×3 分鏡、維持鏡頭連貫，並避免未經同意就重跑。
  回覆一律使用繁體中文。
  Reply in Traditional Chinese unless the user asks for another language.
---

# AI 影片先做分鏡 / AI Video Storyboard-First Workflow

凡是會消耗影片額度或點數的 AI 影片生成，都先走這個流程。零成本的本機程式化渲染，或只做音訊的本機混音，可以跳過這道關卡。
Use this workflow whenever generating AI video that consumes video quota or credits. Skip this gate for $0 local programmatic rendering or audio-only local remixes.

## 核心規則 / Core Rules

1. **先做 3×3 分鏡（分鏡便宜，影片貴）**：先產生一張 3×3 分鏡格，跟使用者確認構圖、表情與動作，再花影片生成額度。
   **3×3 storyboard first ("storyboards are cheap, video is expensive"):** Generate a 3×3 storyboard grid first to confirm composition, expressions, and motion with the user before spending video generation quota.
2. **生影片只用乾淨的單張關鍵影格**：3×3 格只拿來給使用者確認。呼叫影片模型時，傳入沒有格線、分格邊框或文字疊加的乾淨單張關鍵影格。
   **Clean single keyframe for video generation:** Use the 3×3 grid only for user confirmation. When calling the video model, pass a clean single keyframe image with no grid lines, panel borders, or text overlays.
3. **先定故事弧線**：先定開場畫面、轉折畫面與收尾畫面，其餘格子再補成過渡。
   **Anchor the arc first:** Define the opening frame, turning point, and landing frame first, then fill the remaining panels as transitions.
4. **一格只改一件事，並鎖住不變項**：每一格只寫一個清楚的動作或變化。明確鎖住不能變的東西（臉、服裝、髮型），結尾才會用到的道具要從一開始就放在場景裡。
   **One change per panel, lock invariants:** Write only one clear action/change per panel. Explicitly lock what must not change (face, outfit, hairstyle), and place any ending props in the scene from the start.
5. **速度寫成距離加時間**：不要只寫「快」或「慢」這種模糊速度詞；寫出距離與時間，加速前加一個短暫停頓。
   **Specify speed as distance + time:** Do not write vague speed words like "fast" or "slow"; specify distance and duration, and add a brief beat/pause before any acceleration.
6. **有台詞就另列對白表**：對白另外列出格號、說話者，以及在畫面內或畫面外；明確寫出沒在說話的角色要閉著嘴。
   **Separate dialogue table (if spoken):** List dialogue separately with panel number, speaker, and on-screen/off-screen status; explicitly specify that non-speaking characters keep their mouths closed.
7. **格子之間要接得上**：把上一格結束時的姿勢、重心、手的位置與視線方向，寫成下一格的起始條件。
   **Carry continuity across panels:** Write the previous panel's ending pose, center of gravity, hand positions, and gaze direction as the starting condition of the next panel.
8. **重跑前先回報錯誤**：生成的影片有瑕疵時，先回報給使用者。沒有使用者明確同意，不要自動修正，也不要重跑會消耗額度的影片生成。
   **Report errors before rerunning:** If a generated video has a defect, report it to the user first. Do not auto-fix or rerun quota-consuming video generation without the user's explicit confirmation.

## 執行步驟 / Execution Steps

1. 依規則 3–7 擬好鏡頭計畫。
   Draft the shot plan following Rules 3–7.
2. 產生 3×3 分鏡圖，給使用者確認（規則 1）。
   Generate the 3×3 storyboard image and show it to the user for approval (Rule 1).
3. 確認後，準備沒有格線或文字的乾淨單張關鍵影格（規則 2），影片生成只跑一次。
   After approval, prepare clean single keyframe image(s) without grid lines or text (Rule 2) and run the video generation once.
4. 檢查成品；若有問題，先說明發生什麼事，等使用者同意後再重新生成（規則 8）。
   Review the output; if anything is wrong, report what happened and wait for user approval before regenerating (Rule 8).
