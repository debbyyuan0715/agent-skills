---
name: self-verify
description: >-
  Before reporting any code, script, website, or file task as done, run concrete checks
  (syntax, build, render, file exists, edge case) and report the observed evidence.
  Also read the project's PRODUCT.md, DESIGN.md and SECURITY.md first, and keep token
  use low (no needless parallel sessions; every routine has a stop condition).
  中文觸發：做完自己檢查、自己驗收、驗收一下、確認做好了沒、交件前檢查、
  專案原則三檔、PRODUCT.md、DESIGN.md、SECURITY.md、省 Token、排程停止條件。
  回覆與說明一律使用繁體中文。
  Reply in Traditional Chinese unless the user asks for another language.
---

# 做完自己先檢查 / Self-Verify

來源：Threads @ci.fullstack 分享的做法（評估後採用）。全程 $0，只用本機指令，不呼叫付費 API。
Source: a workflow shared by Threads @ci.fullstack (adopted after evaluation). Cost: $0; uses only local commands, no paid APIs.

## 1. 交件前自己驗收 / Verify before you hand off
任何程式、腳本、網站或檔案工作，**回報「完成」之前**一定要實際跑檢查，不能假設它會動。
For any code, script, website or file task, actually run checks **before reporting "done"**; never assume it works.

1. 開工時先寫下「怎樣算完成」（1 到 3 條可檢查的條件）。
   At the start, write down what "done" means (1 to 3 checkable conditions).
2. 做完後依類型實際檢查，至少做一項，重要的多做：
   After finishing, run checks that fit the type; do at least one, more for important work:
   - 程式／腳本：語法檢查（如 `node --check`、`python3 -m py_compile`、`bash -n`）、跑一次、試一個邊界情況（空輸入、中文、大檔）。
     Code / scripts: syntax check (e.g. `node --check`, `python3 -m py_compile`, `bash -n`), run it once, try one edge case (empty input, non-ASCII text, large file).
   - 網站／網頁：建置成功、本機開起來截圖或用無頭瀏覽器看有無錯誤（console error）、手機寬度不跑版。
     Websites / pages: build succeeds, open locally and screenshot or use a headless browser to look for console errors, no broken layout at mobile width.
   - 檔案（Excel、PDF、圖片、影片）：檔案存在且大小不為 0、能重新打開讀回內容、頁數／工作表／時長符合要求。
     Files (Excel, PDF, images, video): the file exists and is not 0 bytes, reopens and its content can be read back, page / sheet count / duration match the request.
   - 資料：筆數、欄位、加總對得上來源。
     Data: row counts, columns and totals match the source.
3. 檢查沒過就修好再驗一次；同一處失敗兩次就停下來重看假設，不要一直重試。
   If a check fails, fix it and check again; if the same spot fails twice, stop and re-examine your assumptions instead of retrying.
4. 回報時附上**看到的證據**（指令結果、檔案大小、截圖路徑），沒驗到的地方要明講。
   When reporting, include the **evidence you observed** (command output, file size, screenshot path), and say plainly what was not verified.

寫提示詞時**只給目標和完成條件，不寫死每一步**，讓執行者自己選做法並自己驗收，比較省 Token。
When writing prompts, **give only the goal and the done conditions, not every step**, so the executor picks its own approach and verifies its own work; this saves tokens.

## 2. 專案原則三檔 / The three project principle files
- 動手改專案前，先看專案根目錄有沒有 `PRODUCT.md`（產品定位）、`DESIGN.md`（設計規範）、`SECURITY.md`（安全紅線），有就先照做。
  Before changing a project, check whether the project root has `PRODUCT.md` (product positioning), `DESIGN.md` (design rules) and `SECURITY.md` (security red lines); follow them if present.
- 原則放在專案檔裡，不塞進每次的提示詞；所有 AI 助理都讀同一份，規則只改一處。
  Keep principles in project files, not in every prompt; every AI assistant reads the same copy, so a rule is changed in only one place.
- 開新專案時，若這三個檔不存在，直接從 `templates/` 複製最小版過去，再依專案補內容；已存在的檔案絕不覆蓋。
  For a new project, if these three files don't exist, copy the minimal versions from `templates/` and fill them in for the project; never overwrite files that already exist.
- `DESIGN.md` 要寫完整設計系統時，改用 design-md 技能。
  When `DESIGN.md` needs a full design system, use the design-md skill instead.

## 3. 省 Token 紅線 / Token-saving red lines
- 不必要就不要多開平行對話或子任務；同一件事優先在一個對話裡做完。
  Don't open extra parallel sessions or subtasks unless needed; finish one job in one session when possible.
- 每個排程（routine）都要寫明**停止條件**或**讀取上限**（例如：沒有新資料就結束、最多讀 20 則、連續兩次失敗就停）。
  Every routine must state a **stop condition** or **read limit** (e.g. stop when there is no new data, read at most 20 items, stop after two failures in a row).
- 長時間雲端任務只在真的需要時才開，並設好結束條件。
  Start long-running cloud tasks only when truly needed, and set an end condition.
