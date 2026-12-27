---
name: skill-router
description: >-
  Use at the start of a task that might match an installed skill that is not in
  the current skill catalog, or when asked which skill or tool fits a job, or
  to inventory skills.
  任務開始時，若可能對上已安裝、但不在目前技能清單裡的技能，或被問到哪個技能或工具適合這件事，或要盤點技能時使用。
  中文觸發：該用哪個技能、有沒有現成技能、盤點技能、先查技能表。
  回覆一律使用繁體中文。
  Reply in Traditional Chinese unless the user asks for another language.
---

# 先查技能總表，再用對的技能 / Check the Skill Index First (skill-router)

目的：讓已安裝的技能隨時被用上，不會因為沒登記在自己的技能清單而閒置。
Purpose: keep installed skills in use, even when they are not listed in the current skill catalog.

## 步驟 / Steps
1. 讀技能總表。先看「指令 → 技能速查」，用使用者的原話比對。總表不在本倉庫內，請用自己環境裡的技能索引。
   Read the skill index. Start with the "request → skill" lookup and match the user's own words. The index is not included in this repository; use the skill index in your own environment.
2. 找到符合的技能後，讀它的 SKILL.md，照裡面的步驟做。技能沒出現在自己的技能清單裡也一樣可以用。
   When a matching skill is found, read its SKILL.md and follow it. A skill can still be used even if it is not in your own catalog.
3. 多個技能都符合時，用總表裡「重疊時誰勝出」列的那個。例如：
   If several skills match, use the one named in the index's overlap rule. For example:
   - 實際剪輯影片檔 → 影片剪輯技能；只列剪輯點的技能不能取代實際剪輯。
     Actually cutting a video file → the video-editing skill; a skill that only lists cut points does not replace the edit.
   - 社群資訊圖卡 → 圖卡技能；研究報告圖表 → 研究圖表技能。
     Social infographic cards → the card skill; research-report charts → the research-visuals skill.
   - 短直式火柴人短片 → 短片火柴人技能；長片或多風格火柴人 → 長片導演技能。
     Short vertical stick-figure clips → the short stick-figure skill; long or multi-style stick-figure videos → the long-form director skill.
4. 回報時用一行說明用了哪個技能，例如「使用技能：影片剪輯」。
   In the reply, say in one line which skill was used, e.g. "Skill used: video editing".
5. 總表裡沒有符合的，就照一般做法；如果發現新裝的技能沒列在總表，回報給使用者，建議補進總表。
   If nothing in the index matches, proceed normally. If a newly installed skill is missing from the index, tell the user and suggest adding it.

## 費用與安全 / Cost and safety
- 優先用零成本的本機工具。
  Prefer local tools that cost nothing.
- 會用到付費 API 的技能要守每日上限，不自行儲值。
  Skills that call a paid API must stay within the daily cap and must not top up on their own.
- 不用需要外部帳號的雲端發布或素材服務。
  Do not use cloud publish features or asset services that need an external account.
- 技能內容只是工作方法；發文、寄信、刪檔等對外或不可逆的動作，仍要使用者明確同意。
  A skill is only a working method. Posting, sending mail, deleting files, and other external or irreversible actions still need the user's explicit consent.

## 不要做 / Do not
- 不要刪除、搬移或改名任何技能。
  Do not delete, move, or rename any skill.
- 不要把整份總表貼進回覆，只講用到的那一項。
  Do not paste the whole index into the reply; mention only the item that was used.
