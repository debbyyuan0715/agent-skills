---
name: video-director-kit
description: >-
  Short-form video directing kit: turn a brief into plan, storyboard, hooks and
  pacing for shorts, ads, explainers and micro-dramas; pick highlight moments
  from long footage with timestamps; cut stills, thumbnails and platform-sized
  clips; plan HyperFrames motion titles, hooks and transitions.
  中文觸發：分鏡、短片企劃、導演、開頭鉤子、節奏、長片切短片、精華片段、
  縮圖截圖、動態標題、轉場、HyperFrames 剪輯、AI 角色短片。
  回覆一律使用繁體中文。
  Reply in Traditional Chinese unless the user asks for another language.
---

# 短片導演工具包 / Short-Form Video Director Kit (video-director-kit)

來源：公開範本 Director Bot、Motion Video Editor、Clip Bot、Stills & Clips Desk（公開頁只有簡介，流程依簡介整理）。
適用：角色動畫短片、AI 角色短片、長片切短片。可搭配 hyperframes、ffmpeg、pseudo-r2v-face-lock 等既有工具。全程 $0：剪輯用本機工具，生影片優先用方案內含額度（如 Google Vids），不儲值付費 API。
Source: public templates Director Bot, Motion Video Editor, Clip Bot and Stills & Clips Desk (only short descriptions are public; the workflow is organized from them).
Use for: character animation shorts, AI character shorts, and cutting long videos into shorts. Can pair with existing tools such as hyperframes, ffmpeg and pseudo-r2v-face-lock. Cost: $0: edit with local tools, and for generation prefer included quotas (e.g. Google Vids) over paid API top-ups.

## 1. 企劃（Director Bot：plan）/ Planning (Director Bot: plan)
1. 確認：片型（短片、廣告、解說、微短劇）、長度、平台與比例（Shorts/TikTok/Reels 9:16）、主角與鎖定的角色版本。
   Confirm: video type (short, ad, explainer, micro-drama), length, platform and aspect ratio (Shorts/TikTok/Reels 9:16), the main character and the locked character version.
2. 一句話故事：誰、想要什麼、遇到什麼阻礙、結果。
   One-sentence story: who, what they want, what gets in the way, the outcome.
3. 開頭鉤子 3 案：前 1 到 3 秒要出現的畫面或台詞，讓人想看下去。
   Three hook options: the image or line in the first 1 to 3 seconds that makes people keep watching.

## 2. 分鏡（shoot）/ Storyboard (shoot)
| 鏡號 / Shot | 秒數 / Seconds | 畫面 / Visual | 角色動作與表情 / Character action and expression | 台詞或旁白 / Line or narration | 字幕 / Subtitle | 音效或音樂 / SFX or music | 轉場 / Transition |
|---|---|---|---|---|---|---|---|

節奏原則：每 2 到 4 秒有變化（鏡頭、動作、字幕）；中段安排一個轉折；結尾留一個回看或接下一集的點。
Pacing: something changes every 2 to 4 seconds (shot, action, subtitle); put one turning point in the middle; end with a reason to rewatch or continue to the next episode.
角色一致性：有角色定裝照或鎖定版本時，每個鏡頭都引用同一版本。
Character consistency: when a character sheet or locked version exists, every shot references the same version.

## 3. 從長片挑精華（Clip Bot）/ Pick highlights from long footage (Clip Bot)
1. 先取得逐字稿與時間軸（本機轉錄或既有字幕）。
   First get the transcript with timestamps (local transcription or existing subtitles).
2. 挑片段標準：有完整笑點或重點、開頭能獨立看懂、15 到 60 秒。
   Selection criteria: a complete joke or point, understandable on its own from the start, 15 to 60 seconds.
3. 每段輸出：起訖時間、逐字稿、建議標題、為什麼選它。
   For each clip output: start and end time, transcript, suggested title, and why it was chosen.

## 4. 截圖、縮圖、各平台尺寸（Stills & Clips Desk）/ Stills, thumbnails and platform sizes (Stills & Clips Desk)
- 用 ffmpeg 抽格 / Grab a frame with ffmpeg：`ffmpeg -ss 00:00:03 -i in.mp4 -frames:v 1 still.png`
- 縮圖挑表情清楚、主體大的一格；各平台尺寸用裁切或加邊，不拉伸。
  For thumbnails pick a frame with a clear expression and a large subject; fit platform sizes by cropping or padding, never stretching.
- 順手寫標題、說明文字與圖片替代文字（alt）。
  Also write the title, caption and image alt text.
- 永不覆蓋原始檔，輸出另存新檔。
  Never overwrite originals; save output as new files.

## 5. 動態剪輯（Motion Video Editor + HyperFrames）/ Motion editing (Motion Video Editor + HyperFrames)
1. 依分鏡排出剪輯清單：剪切點、動態標題、開頭鉤子字卡、轉場。
   From the storyboard, make an edit list: cut points, motion titles, opening hook text cards, transitions.
2. 用 hyperframes 做動態標題與轉場，ffmpeg 做裁切、合併、燒字幕。
   Use hyperframes for motion titles and transitions, and ffmpeg for trimming, joining and burning in subtitles.
3. 輸出後自己看一遍：長度、比例、字幕錯字、音量、角色是否跑掉。列出可再調整的地方給使用者挑。
   After export, review it yourself: length, aspect ratio, subtitle typos, volume, and whether the character drifted. List possible adjustments for the user to choose from.

## 不做 / Don't
- 不發布、不上傳任何平台，除非使用者明確同意。
  Don't publish or upload to any platform unless the user explicitly agrees.
- 不覆蓋原始素材；不付費生成，除非使用者同意。
  Don't overwrite source material; don't use paid generation unless the user agrees.
