# SKILL: thanhle – Nền tảng học & thi tiếng Anh (star-siec / ix)

> `.github/copilot-instructions.md` yêu cầu Copilot đọc file này trước khi xử lý yêu cầu dự án. Đây là bản tóm tắt; hãy đối chiếu mã nguồn và tài liệu hiện hành khi cần. Cập nhật file khi có thay đổi lớn về tính năng, API, DB hoặc deploy.
> Trả lời anh bằng tiếng Việt, ngắn gọn. Anh xưng "anh", gọi AI là "em".

## 1. Mục tiêu
Web full-stack dạy & thi tiếng Anh cho học sinh Việt Nam. Giáo viên tạo đề; học sinh làm bài, chấm tự động + phản hồi AI. Tập trung đề Cambridge (KET, PET, Movers…), Reading/Listening/Writing, Placement test, Exam Levels. Production: https://ix.star-siec.edu.vn (cPanel). Repo: github.com/leonthanh/thanhle.

## 2. Tech stack
- Frontend: React 18, Vite, React Router v6, TailwindCSS + Bootstrap 5, CKEditor 5 / React-Quill, Axios. Test: Jest + RTL, Playwright (e2e).
- Backend: Node.js, Express 5, Sequelize 6 + MySQL (mysql2), JWT access+refresh, bcryptjs, Zod, Multer, Nodemailer, OpenAI/Gemini, Pino, Helmet, express-rate-limit.

## 3. Cấu trúc thư mục
```
thanhle/
├── backend/        server.js, db.js, models/, routes/, modules/, middlewares/, utils/, scripts/ (migrate/backfill), tests/, uploads/
├── frontend/       src/{app,components,config,domains,features,shared}, e2e/, vite.config.mjs
├── .github/copilot-instructions.md   (hướng dẫn Copilot đọc tài liệu dự án)
├── .github/workflows/deploy.yml   (CI/CD → cPanel qua FTPS)
├── docs/, tests/, scripts/
├── README.md (deploy + secrets), SETUP.md (cài đặt), GIT_WORKFLOW.md, tongquan.md (tổng quan)
```
- backend/modules: cambridge, examLevels, gateway, general, listening, placement, reading, writing.
- middlewares: auth.js, testPermissions.js, validate.js, asyncHandler.js, errorHandler.js.

## 4. Lệnh chạy
Backend (`cd backend`): `npm install`, `npm run dev` (nodemon), `npm start`, `npm test` (jest). Cần `backend/.env` (xem `.env.example`: DB_*, JWT_*, FRONTEND_URL, EMAIL_*, OPENAI_API_KEY, GEMINI_API_KEY, ZALO_*).
Frontend (`cd frontend`): `npm install`, `npm start` (vite), `npm run build` (ra `dist/`), `npm test`, `npm run test:e2e`, `npm run lint`.
Migration/backfill (backend):
- `npm run migrate:add-listening-autosave-fields`
- `npm run migrate:general-model-separation` (dry-run), `npm run migrate:general-model-separation:apply`
- `npm run backfill:writing-isdraft-null` (dry-run), `npm run backfill:writing-isdraft-null:apply`
Review kết quả dry-run và xác nhận backup trước khi apply thay đổi production.

## 5. Danh sách API (prefix trong server.js)
| Prefix | File route | Nội dung |
|---|---|---|
| /api/auth | auth.js | đăng ký/đăng nhập, refresh token |
| /api (writing) | writingTest.js, writing-submission.js | đề & bài nộp Writing |
| /api (listening) | listeningTests.js, listening-submission.js | đề & bài nộp Listening (autosave) |
| /api (reading) | readingTest.js, reading-submission.js | đề & bài nộp Reading (vd `/api/reading-tests`) |
| /api/cambridge | modules/cambridge | đề Cambridge (KET, PET…) |
| /api/gateway | modules/gateway | đề Gateway |
| /api/general | modules/general | đề General |
| /api/exam-levels | examLevels.js | cấp độ đề |
| /api/placement | placement.js | placement test |
| /api/admin | admin.js | quản lý user & bài làm |
| /api/analytics | analytics.js | sự kiện thống kê |
| /api/settings | settings.js | cấu hình app |
| /api/ai | ai.js | tính năng AI (rate limit riêng) |
| /api/mistakes | mistakes.js | sổ lỗi sai + ôn Leitner (POST /batch, GET /due?prefix=ix35|ix45|ix56|ix67|gwb1|ms1, GET /summary) |
| /api/progress | progress.js | XP, streak, huy hiệu, bảng xếp hạng (POST /event, POST /sync-tests, GET /me, PATCH /me/settings, GET /leaderboard) |
| /api/upload | upload.js | upload file (static `/uploads`) |
`GET /api/admin/usage-overview` dành cho role `admin` và `teacher`, giữ các tổng theo Cambridge và bổ sung breakdown theo Orange level: `live.cambridgeSessionsByLevel`; `today`/`month.cambridgeUsersByLevel` và `cambridgeSubmissionsByLevel`. Keys: `ket`, `pet`, `flyers`, `movers`, `starters`.
> TODO: bổ sung chi tiết endpoint/method/quyền khi đụng tới từng module.

## 6. Schema DB (Sequelize models, MySQL – backend/models/)
- Người dùng: User, RefreshToken.
- Đề: ReadingTest, ListeningTest, WritingTests, KETReading, CambridgeReading/Listening, GatewayReading/Listening, GeneralReading/Listening, ExamLevel, ExamLevelTest.
- Bài nộp: ReadingSubmission, ListeningSubmission, Submission, CambridgeSubmission, GatewaySubmission, GeneralSubmission, ExamLevelSubmission.
- Placement: PlacementPackage, PlacementPackageItem, PlacementAttempt, PlacementAttemptItem.
- Gamification: UserProgress (XP/level/streak/classCode), XpEvent, UserBadge. Luật XP ở `backend/utils/progressRules.js` (server tự tính XP, mỗi level 100 XP, cap 300 XP/ngày, giảm dần khi chơi lại cùng game, ngày theo giờ VN).
- MistakeItem (sổ lỗi sai: itemKey `ix35:<từ>`, box 0-4, nextReviewDate, mastered); luật Leitner ở `backend/utils/leitner.js` (khoảng cách 1/3/7/14/30 ngày).
- Khác: AppSetting, AnalyticsEvent. Quan hệ khai báo ở `models/index.js`.
> TODO: thêm cột/quan hệ chi tiết khi cần.

## 7. Git workflow (xem GIT_WORKFLOW.md)
- Làm trên feature branch (vd `feature/thanh`), tạo PR → `main` bằng **Squash and merge** (trigger deploy).
- Trước khi đổi branch, pull hoặc merge, kiểm tra `git status --short --branch`; xử lý các thay đổi local có chủ đích và kết thúc/hủy merge đang dở trước.
- Với task mới sau khi PR đã squash-merge, ưu tiên tạo branch mới từ `origin/main`: `git fetch origin` → `git switch -c feature/next-task origin/main` (đổi `next-task` thành tên task).
- Nếu cố ý tiếp tục dùng `feature/thanh`: kiểm tra `git status` không có merge đang dở và đã xử lý các thay đổi local, rồi chạy `git fetch origin` → `git switch feature/thanh` → `git merge --ff-only origin/feature/thanh` → `git merge origin/main`. Không merge `main` local nếu chưa cập nhật nó.
- Nếu `git status` báo `MERGING`, không checkout/pull tiếp: resolve rồi `git add <file>` và `git commit` để hoàn tất, hoặc `git merge --abort` để hủy.
- Kiểm tra `git status` và chỉ stage file dự định commit; không commit `.env`/secrets, không force-push nếu chưa được yêu cầu.

## 8. Checklist deploy (xem README.md)
1. Squash & merge PR vào `main` (hoặc push main / chạy tay workflow_dispatch).
2. Tab Actions → chờ workflow `Deploy to cPanel` xanh (build FE trong CI, mirror FE → `/ix.star-siec.edu.vn/frontend/build/`, BE → `/ix.star-siec.edu.vn/backend/` với `--delete`, giữ `uploads`, không đẩy `node_modules`).
3. Nếu `backend/package.json` đổi → cập nhật dependencies trên server (cPanel Terminal/SSH).
4. cPanel → Setup Node.js App → **Restart**.
5. Smoke check: https://ix.star-siec.edu.vn và https://ix.star-siec.edu.vn/api/reading-tests.
- Secrets GitHub: FTP_USERNAME/PASSWORD, DB_HOST/NAME/USER/PASS, JWT_ACCESS/REFRESH_SECRET, FRONTEND_URL, REACT_APP_API_URL, EMAIL_USER/PASS/TO, VITE_ZALO_APP_ID, ZALO_APP_ID/SECRET, OPENAI_API_KEY, GEMINI_API_KEY.

## 9. Quy ước làm việc
- Đọc code liên quan trước khi sửa; thay đổi nhỏ, đúng phạm vi; không sửa lỗi không liên quan.
- Backend: route mỏng + asyncHandler, validate bằng Zod (`validate.js`), phân quyền qua `auth.js`/`testPermissions.js`, log bằng Pino.
- Thay đổi DB → viết script trong `backend/scripts/` có chế độ dry-run/apply.
- Sau khi sửa: chạy test/lint liên quan; build FE nếu đụng frontend.
- Không đưa secrets vào code hay file này.

## 10. Trạng thái & việc tiếp theo
- Đã có: Reading/Listening/Writing, Cambridge/Gateway/General, Placement, Exam Levels, Admin, Analytics, AI, Zalo login, CI/CD cPanel.
- Games: đã có thư viện trò chơi theo IX, Gateway, Prepare, Orange (KET/PET/Flyers/Movers/Starters), General tại `/games`; Weather Memory Match (Orange/Starters) và IELTS Sentence Builder (IX/Band 4-5) đã chuyển sang React. Sentence Builder ưu tiên giọng đọc nữ tiếng Anh khi trình duyệt có sẵn; Navbar Games mở cho giáo viên và học sinh.
- Prepare hub: ẩn khỏi Tests menu của học sinh theo yêu cầu, nhưng giữ route, runtime, submissions và test data để không làm hỏng đề Prepare đã phát hành. Chỉ gỡ toàn bộ module sau khi xác nhận không còn đề/bài nộp hoặc link cần hỗ trợ.
- Việc tiếp theo: Bổ sung game vào `frontend/src/domains/games/gameCatalog.js`; mỗi game mới cần có level, trang React và test tương ứng.

## 11. Nhật ký phiên
- 2026-11-28: Tạo skill.md ban đầu.
- 2026-11-28: Thêm hướng dẫn Copilot tự đọc project context, làm rõ Git sync và thay placeholder TODO.
- 2026-11-28: Ghi nhận breakdown Orange level trong admin usage overview.
- 2026-11-28: Cho phép giáo viên xem Test activity qua navbar.
- 2026-11-29: Sắp xếp lại navbar theo Tests/Games/Submissions/Reports; Games mở thư viện trò chơi.
- 2026-11-29: Tạo thư viện Games theo level và chuyển Weather Memory Match từ HTML sang React.
- 2026-11-29: Thêm IELTS Sentence Builder cho IX Band 4-5, giữ sentence bank và IPA từ file HTML mẫu.
- 2026-11-29: Ưu tiên giọng đọc nữ tiếng Anh cho IELTS Sentence Builder khi thiết bị hỗ trợ.
- 2026-12-02: Thêm nền tảng XP/streak/huy hiệu + bảng xếp hạng lớp (công khai tên, theo classCode học sinh tự nhập). Frontend: `domains/games/rewards/` (useGameReward, RewardSummary, ProgressPanel) đã gắn vào 2 game và trang Games. Việc tiếp: gắn XP cho bài thi, game IX Band 3.5-4.5 từ sách PDF.
- 2026-12-02: Thêm 3 game IX Band 3.5-4.5 (Word Match, Fill the Gap, Spelling Scramble) theo 12 unit của giáo trình Collins Get Ready for IELTS 3.5-4.5. Dữ liệu tự soạn ở `frontend/src/domains/games/ixBand35Data.js`; khung dùng chung `VocabGameShell.jsx`, hàm thuần `vocabGameUtils.js`. Thêm game mới: dùng VocabGameShell + đăng ký trong gameCatalog.js và GAME_COMPONENTS (GamesPage.jsx).
- 2026-12-02: XP cho bài thi qua `POST /api/progress/sync-tests` (`backend/utils/testXpSync.js`): quét bài nộp đã hoàn thành trong 3 ngày gần nhất của Reading/Listening/Writing/Cambridge/Gateway/General/Prepare, cộng 20-50 XP (Writing cố định 25), idempotent theo XpEvent.refId `test:<loại>:<id>`. Không sửa từng route nộp bài. Chip XP/streak ở StudentNavbar (`shared/components/XpChip.jsx`) gọi sync khi mở trang.
- 2026-12-02: Sổ lỗi sai + ôn lặp lại ngắt quãng cho từ vựng IX 3.5-4.5: 3 game tự ghi từ sai (qua VocabGameShell), game `ix35-mistake-review` ôn từ đến hạn, mục 📓 trong ProgressPanel. Chưa làm: sổ lỗi sai từ câu hỏi Reading/Listening (dữ liệu câu hỏi khác nhau theo từng loại đề); Placement XP bị bỏ vì PlacementAttempt không có userId.
- 2026-12-02: Sửa `middlewares/validate.js` cho Express 5 (gán `req.query` bị bỏ qua nên không ép kiểu/default; gây lỗi `LIMIT '5'` ở /mistakes/due). Thêm 4 game IX Band 4-5 (ix45-vocab-match, ix45-gap-fill, ix45-spelling, ix45-mistake-review) theo 10 unit sách Complete IELTS 4-5 (bản scan, đọc mục lục bằng hình). Dữ liệu `ixBand45Data.js`; `vocabBands.js` gom các band; VocabGameShell/MistakeReview nhận prop `band`, khóa sổ lỗi sai `<band>:<từ>`. Thêm band mới: tạo data file + đăng ký trong vocabBands.js + 4 mục catalog + GamesPage (forBand).
- 2026-12-02: Thiết kế lại giao diện các game từ vựng theo góp ý giáo viên: sân chơi gradient 2 màu (indigo→hồng) chuyển động, thẻ trắng + nút 3D, animation (pop, shake, wave, pháo giấy ở màn kết quả `Confetti.jsx`), tôn trọng `prefers-reduced-motion`. Toàn bộ style ở `components/VocabGames.css`.
- 2026-12-02: Thiết kế lại ProgressPanel (trang Games) cùng phong cách game: thẻ gradient có vòng level SVG, chip streak/XP/games, lời nhắc streak, thanh XP, CTA sổ lỗi sai, huy hiệu khoá/mở; bảng xếp hạng có bục top 3 + danh sách + avatar chữ cái. Class prefix `pp-*` trong `rewards/Rewards.css`; có test `rewards/progressPanel.test.jsx`.
- 2026-12-02: Bỏ emoji ở khu Games theo góp ý giáo viên: dùng icon line SVG (`frontend/src/domains/games/ui/GameIcon.jsx`, thêm icon mới trong object PATHS; `badgeIconName(key)` map huy hiệu). Catalog game dùng `icon` + `accent` (amber|teal|violet|rose|sky) thay `previewEmoji`; card game thiết kế lại (cover gradient, khối kính + icon, hiệu ứng hover). Pháo giấy dùng hình khối CSS. Chưa đổi: bên trong IELTS Sentence Builder và Weather Memory Match vẫn còn emoji.
- 2026-12-02: Đồng bộ style 2 game cũ (IELTS Sentence Builder, Weather Memory Match) với bộ game mới: nền gradient, thẻ trắng, nút 3D, animation, bỏ toàn bộ emoji (cảnh minh hoạ câu dùng icon line theo unit từ ixBand45Data, pháo giấy dùng hình khối). GameIcon chuyển sang `frontend/src/shared/components/GameIcon.jsx` (domains/games/ui/GameIcon.jsx chỉ re-export); thêm icon `sound-off`, `gear`. XpChip trên StudentNavbar dùng icon line (cúp/level, sao/XP, lửa/streak).
- 2026-12-02: Thêm 4 game IX Band 5-6.5 (ix56-vocab-match, ix56-gap-fill, ix56-spelling, ix56-mistake-review) theo 8 unit sách Complete IELTS 5-6.5 (sách có lớp chữ; mục lục đọc từ hình). Dữ liệu `ixBand56Data.js` (96 từ), đăng ký `vocabBands.js` (ix56), catalog sublevel `band-5-6-5`, GamesPage (`forBand`), link 'Review Band 5-6.5' trong ProgressPanel. Còn lại: Band 3.5-4.5/4-5/5-6.5 đã có; level khác (Orange, Gateway, Prepare, General) chưa có game từ vựng.
- 2026-12-02: Thêm 4 game IX Band 6.5-7.5 (ix67-*) theo 8 unit sách Complete IELTS 6.5-7.5 (96 từ học thuật, `ixBand67Data.js`), đăng ký `vocabBands.js` (ix67), catalog sublevel `band-6-5-7-5`, GamesPage, link 'Review Band 6.5-7.5'. Thêm icon `palette`, `monitor` vào GameIcon. IX đã đủ 4 band; Gateway/Prepare/Orange/General chưa có game từ vựng.
- 2026-12-02: Thiết kế lại khối 'Browse by level' (games-levels) và tiêu đề thư viện game: icon line theo level (LEVEL_ICONS trong GamesPage.jsx), mục đang chọn gradient 3D, count dạng pill, nhánh band có đường nối + chấm, animation xuất hiện/mở; thêm icon `chevron-down`. Khối responsive của levels nằm cuối GamesPage.css.
- 2026-12-02: Thu gọn ProgressPanel theo góp ý giáo viên (học sinh ít phải cuộn): vòng level + chip + thanh XP cùng hàng, sổ lỗi sai một dòng với 4 pill band, huy hiệu một hàng icon (nhãn chỉ cho trình đọc màn hình), bảng xếp hạng thu nhỏ (bục thấp, danh sách cuộn tối đa 140px, nhập mã lớp 2 dòng). Chiều cao ~300px (chưa vào lớp) / ~430px (đủ bảng) thay vì ~680px; hai thẻ tự co theo nội dung.
- 2026-12-02: Gộp thẻ tiến bộ và bảng xếp hạng thành MỘT thẻ gradient (`.pp` là khung chung, `.pp-me` trong suốt bên trái, `.pp-board` là ô trắng nổi 3D bên phải). Màn hình hẹp (<900px) xếp dọc vẫn trong một thẻ.
- 2026-12-03: Ẩn 4 card Mistake Review khỏi thư viện game (`hidden: true` trong gameCatalog + `getVisibleGames`); route `/games/ixNN-mistake-review` vẫn chạy và mở từ ô sổ lỗi sai trong ProgressPanel. Sửa lỗi fetchMistakeSummary ném đồng bộ làm sập trang (test coreRoutes.games). Khi chạy test sau khi sửa Games nên chạy cả `src/app`.
- 2026-12-03: Chuyển file HTML của giáo viên 'Christmas I-Spy Count' sang React (`components/ChristmasISpy.jsx`, Orange/Starters, id `christmas-i-spy`): 3 vòng, dữ liệu `christmasISpyData.js` + 38 ảnh ở `assets/christmas-i-spy/`, âm thanh `christmasAudio.js`, hàm thuần `christmasISpyUtils.js`, có XP (gợi ý từ danh sách làm giảm điểm). Sửa tràn ngang trên điện thoại (box-sizing) cho các khung game. Ảnh vòng 1-2 ghi nguồn bên thứ ba, cần xác nhận quyền dùng.
- 2026-12-03: Christmas I-Spy: tranh lấy bề rộng theo chiều cao màn hình, danh sách nhận phần còn lại nên tên không bị ngắt chữ; tuyết rơi phủ trước khung (70 bông), có nút Snow on/off (mặc định tắt nếu máy bật giảm chuyển động); icon `snowflake`. Giáo viên xác nhận ảnh do giáo viên tạo, được phép dùng.
- 2026-12-03: Thêm game Gateway B1+ (Word Match, Fill the Gap, Spelling Scramble, Mistake Review ẩn) theo 10 unit sách Gateway to the World B1+ (bản scan, đọc hộp từ vựng đầu unit). Dữ liệu `gatewayB1Data.js` (120 từ, CHƯA đối chiếu Cambridge), band `gwb1`; GAME_LEVELS gateway có con `b1-plus`; ô sổ lỗi sai thêm 'Gateway'; icon `utensils`, `bag`.
- 2026-12-03: Thêm game ngữ pháp Gateway B1+ `gwb1-grammar` (Grammar Builder: xếp từ thành câu, 100 câu theo ngữ pháp 10 unit, giải thích tiếng Việt, gợi ý, XP). Dữ liệu `gatewayB1GrammarData.js`, logic `grammarUtils.js`; VocabGameShell nhận thêm prop `units`. Phiếu in cho giáo viên duyệt: `docs/gateway-b1-phieu-duyet.html` (tạo từ dữ liệu; sửa dữ liệu thì phải tạo lại phiếu). Khung các game thêm `overflow: clip` để không bị cuộn ngầm mất phần đầu. Chờ giáo viên duyệt.
- 2026-12-06: Chuyển file HTML của giáo viên 'Build-a-Monster-Body-Parts' sang React (`components/BuildAMonster.jsx` + `MonsterParts.jsx`, Orange/Starters, id `monster-body-parts`): 2 chế độ Build a Monster và Challenge, 6 vòng, giọng đọc + nhạc nền (`monsterAudio.js`), logic vẽ quái vật thuần ở `monsterLogic.js` (có test), 13 hình ở `assets/monster-body-parts/` (`monsterImages.js`), XP khi kết thúc. Cỡ chữ theo khung game (container units cqmin), cần trình duyệt mới (2023+). Icon mới: music, music-off, home, expand, undo.
- 2026-12-10: Theo giáo viên: game IX và Gateway đều 10 câu mỗi lượt (Word Match 10 cặp, Spelling 10, Grammar 10; Fill the Gap/Mistake Review/Sentence Builder vốn đã 10), Word Match thu gọn thẻ, điện thoại giữ 2 cột. Level đổi sang tuyến tính 100 XP/level (`XP_PER_LEVEL`), level hiển thị luôn tính lại từ totalXp nên không cần migration.
- 2026-12-10: Thêm 3 mục 'Mindset for IX 1/2/3' lên đầu IX (trên Band 3.5-4.5). Mindset 1 có Word Match, Fill the Gap, Spelling, Mistake Review (ẩn) theo 8 unit; dữ liệu `mindset1Data.js` (96 từ, 81 từ xuất hiện trong đúng unit của sách, CHƯA đối chiếu từ điển), band `ms1`. Mindset 2 và 3 còn trống, chờ sách.
- 2026-12-10: Thêm trang Shadowing cho Mindset 1, chỉ role admin (`/admin/shadowing`, link trong menu Admin của AdminNavbar). Code ở `frontend/src/domains/shadowing/`. Chỉ dùng bản thu thật (không giọng máy): admin chọn thư mục MP3 một lần, lưu IndexedDB (`audioStore.js`); tự cắt đoạn theo chỗ ngừng (`segmentAudio.js`), nghe/lặp từng đoạn, tốc độ, thu âm nghe lại; transcript dán theo từng track, lưu localStorage. Không đưa audio/transcript của sách vào repo hay máy chủ (bản quyền; route guard không giấu được nội dung trong bundle). Không đổi backend/DB.
- 2026-12-11: Làm lại Shadowing (vẫn chỉ admin), thay bản chọn file trong trình duyệt. Dữ liệu ở thư mục `shadowing-data/` NGOÀI repo và ngoài thư mục domain (mặc định cạnh thư mục dự án, đổi bằng `SHADOWING_DIR`): `audio/`, `tracks/*.json` (câu, từ, mốc thời gian, `vi`), `units.json`. Tạo bằng `scripts/shadowing/` (faster-whisper + build_units, xem README ở đó). API `/api/shadowing` (routes/shadowing.js): units, tracks/:id, tracks/:id/ticket, audio/:id?ticket= (vé HMAC 3 giờ, hỗ trợ Range). Không đổi DB. Giao diện: unit → track → karaoke, lặp câu/A-B, 0.75x, ẩn transcript, thu âm so với bản gốc. CHƯA có bản dịch tiếng Việt. Lưu ý bảo mật: `.htaccess` ở thư mục domain trên cPanel chặn `^backend/(?!uploads?/)`; không có dòng này thì mã nguồn và log bị tải công khai.
- 2026-12-11: Trang Shadowing mở đầu bằng 4 card sách (Foundation, Mindset 1/2/3, dùng lại CSS card của Games), rồi mới tới unit (`/admin/shadowing/book/:book/unit/:unit`). API đổi `GET /api/shadowing/units` → `/books`; mỗi sách một file unit (`units.json` cho Mindset 1, `units-foundation|mindset2|mindset3.json`), danh sách `BOOKS` khai báo ở cả `routes/shadowing.js` và `ShadowingPage.jsx`. `build_units.py` hiện chỉ dùng cho Mindset 1. Mindset 1 đủ Unit 1-8 (track 2-71) đã có nghĩa từ và dịch câu (AI soạn, CHƯA kiểm tra).
- 2026-12-11: Shadowing đã có Mindset Foundation (track 01-20, 10 unit chia theo Listening script trong sách, `units-foundation.json`), dịch câu và nghĩa từ do AI soạn, CHƯA kiểm tra. Lưu ý: Whisper (bật VAD) có thể bỏ sót cả đoạn (Foundation 16, Mindset1 54 - đã chép bù); sau khi chép lời nên dò khoảng trống >12 giây giữa các từ. Đang bàn: làm bài học trên điện thoại từ 40 file Word Skills Modules (audio nhúng trong file, không có đáp án).
- 2026-12-11: Làm thử bài luyện trên điện thoại (chỉ admin): Foundation Unit 1 Từ vựng & Ngữ pháp, 8 bài 79 câu từ Skills Modules. Dữ liệu ở `shadowing-data/lessons/<id>.json` (`id, book, unit, title, exercises[{title,instruction,tip,items}]`, item `choice` hoặc `order`), API `GET /api/shadowing/lessons/:id`, giao diện `domains/shadowing/LessonPlayer.jsx`; điểm và câu "nghi sai" lưu localStorage. Đáp án do AI giải, CHƯA kiểm tra. Chờ anh học thử rồi mới làm tiếp.
- 2026-12-11: Thêm "sách mini" đọc trên điện thoại cho Foundation 10 unit (chỉ admin): ảnh trang sách ở `shadowing-data/pages/foundation/<trang PDF>.jpg` (~22 MB), mỗi unit một `lessons/foundation-uN-book.json` (`kind:"reader"`, `pages[{page,title,tracks?,notes?}]`, `answers`). API `GET /api/shadowing/pages/:book/:page`; giao diện `domains/shadowing/BookReader.jsx`, trang đang đọc lưu localStorage. Ghi chú tiếng Việt đủ 10 unit (AI soạn, CHƯA kiểm tra). Từ 1000px trang sách nằm cột trái rộng, bảng điều khiển/ghi chú/mục lục dính bên phải, lật trang bằng phím mũi tên.
- 2026-12-11: Bài luyện Từ vựng & Ngữ pháp đủ Foundation Unit 1-10 (`lessons/foundation-uN-grammar.json`). Unit 2-10 soạn từ file Word, đáp án đối chiếu Answer key trong Student's Book (Unit 1 AI giải, đã so lại với Answer key, khớp); nghĩa tiếng Việt AI soạn, CHƯA kiểm tra. Ảnh câu hỏi nhúng data URI trong JSON (`item.image`, `exercise.image`). Chưa làm: 30 file Language builder, Listening & speaking, Reading & writing. Nguồn là Student's Book PDF không khóa trên máy anh; không dùng file bị mã hóa `mindset 0.pdf`.
- 2026-12-11: Thêm bài "Đọc & Viết" cho Foundation Unit 1-10 (`lessons/foundation-uN-reading.json`, 100 bài, từ file Word Reading & writing). `LessonPlayer` hỗ trợ thêm `exercise.passage` (bài đọc, từ 1000px nằm cột trái), `exercise.images`, `item.keepOrder`, `item.block` (xếp câu thành đoạn) và `exercise.type:"write"` (`notes`, `model`; nháp lưu localStorage). File Word không có đáp án: đáp án, ghi chú tiếng Việt và 10 bài viết mẫu do AI soạn, CHƯA kiểm tra; câu hỏi Unit 7 bài 4 do AI soạn vì file thiếu. Chưa làm: Language builder, Listening & speaking (audio nhúng trong Word).
- 2026-12-11: Anh quyết định làm Mindset 1-3 theo khung Foundation, từng unit một (anh học đến đâu giáo viên hỗ trợ đến đó). Xong Mindset 1 Unit 1: sách mini 16 trang (`mindset1-u1-book`) + 5 phần luyện (`mindset1-u1-{grammar,listening,reading,speaking,writing}`, 53 bài, gồm 5 bài nghe số từ `Skills Modules/AUDIO/UNIT 1`), audio module `audio/ms1m_u1_*.mp3` (video chỉ lấy tiếng). Danh sách bài ghi "Có audio" cho bài có tiếng. `LessonPlayer` thêm `exercise.audio`, `exercise.script`, `type:"speak"` (dùng lại `Recorder`) và item `multi`. Đáp án đối chiếu được một phần với `Unit 1_Answer Key.docx` ở gốc Skills Modules; phần còn lại AI giải, CHƯA kiểm tra. Script dựng dữ liệu để ở `../shadowing-build/` (ngoài repo vì chứa nội dung sách). Audio Mindset 2 đã đủ 75 track, thư mục `H:\MINDSET FOR IELTS\MINDSET- LEVEL 2`.
- 2026-12-12: Xong Mindset 1 Unit 2-8, mỗi unit 6 file `mindset1-uN-{book,grammar,listening,reading,speaking,writing}` (48 file, audio `ms1m_uN_*.mp3`, ảnh trang `pages/mindset1/`; audio/pages hiện ~219 MB và ~63 MB ở `shadowing-data`). Đáp án đối chiếu Answer Key một phần, còn lại AI giải, CHƯA kiểm tra (câu AI giải có ghi trong phần "gợi ý" của bài). Lời chép video/clip dùng Whisper, ghi "Lời chép do máy". Lỗi đã gặp ở file nguồn: Unit 4 key sai chữ (grill), Unit 7 `UNIT 7_KEY.docx` là bản của unit khác (dùng `Unit 7_Answer Key.docx`), Unit 8 key ghi nhầm Ex6 câu 1 (đã sửa), bài nghe Unit 4/6 Track 4.9 và Track 6.5 câu 7-10 (điền bản đồ) không dùng vì file Word không có hình. Script dựng ở `../shadowing-build/` (`mx.py`, `mxaudio.py`, `build_mx.py`, `build_mxbook.py`, `mN_*`). Chưa làm: Mindset 3, Mindset 2.
- 2026-12-13: Mindset 2 và 3 đã có đủ track karaoke Shadowing (Whisper medium.en beam 1 + dịch câu tiếng Việt do AI soạn + nghĩa từ không theo ngữ cảnh, CHƯA kiểm tra): L2 75 track (unit 1-8: 02-10, 11-19, 20-29, 30-41, 42-48, 49-59, 60-67, 68-75), L3 69 track (không có track 12 trong CD nguồn; unit 1-8: 02-09, 10-17, 18-26, 27-34, 35-44, 45-55, 56-64, 65-70). Whisper nghe nhầm một số tên riêng (vd 'Madame Two Swords' = Madame Tussauds, 'Fashioning a Rain' = Fashioning a Reign, 'Wensford' = Wednesford), bản dịch đã ghi đúng nên cần giáo viên soát lời chép. Tên riêng và mã số chưa có nghĩa từ (~280 từ). Dữ liệu ở `shadowing-data` (ngoài repo), script dựng ở `shadowing-build/tr` (`whisper_tracks.py`, `fixraw.py`, `build_tracks.py`). Shadowing thêm giao diện tối `domains/shadowing/Dark.css` (đỡ mỏi mắt khi học trên điện thoại).
- 2026-12-13: Chuyển file HTML 'Snowy Memory Game' của giáo viên sang React (`components/SnowyMemoryGame.jsx/.css`, Orange/Starters, id `snowy-memory-game`): 3 vòng (Toys & things, Home & family, Shapes), 2 đội thay lượt khi lật sai, lật thẻ thì đọc từ (TTS en-US), chữ chỉ hiện sau khi ghép đúng, nhạc Jingle Bells (dùng lại `christmasAudio.js`, thêm `duck()` hạ nhạc khi đọc), tuyết `SnowOverlay.jsx`, XP khi xong vòng. 19 ảnh ở `assets/snowy-memory/` (giáo viên tạo), dữ liệu `snowyMemoryData.js`, hàm thuần `snowyMemoryUtils.js` (xếp lưới vừa khung). `speakWord` thêm tham số `lang`.
- 2026-12-13: Thêm game ngữ pháp Grammar Builder cho Mindset 1, 2, 3 (`ms1-grammar`, `ms2-grammar`, `ms3-grammar`, sublevel `mindset-N`): xếp từ thành câu, mỗi cuốn 8 unit x 10 câu, theo mục 'Grammar focus' của Student's Book (M1 theo các bài đã làm; M2/M3 theo mục lục sách). Dữ liệu `mindsetGrammarData.js` (câu, nghĩa tiếng Việt và giải thích do AI tự soạn, CHƯA có giáo viên kiểm tra). `GrammarBuilder` nhận props `gameId/band/label/units`, `VocabGameShell` nhận thêm `label`; GamesPage có `grammarFor(...)`. Game ngữ pháp không ghi sổ lỗi sai.
- 2026-12-13: Mindset 2 và 3 có đủ bộ game như Mindset 1: Word Match, Fill the Gap, Spelling Scramble, Mistake Review (ẩn) + Grammar Builder (`ms2-*`, `ms3-*`, band `ms2`/`ms3` trong `vocabBands.js`). Từ vựng `mindset2Data.js`, `mindset3Data.js`: 96 từ mỗi cuốn theo chủ đề 8 unit (77/96 và 79/96 từ có xuất hiện trong Student's Book; còn lại em thêm theo chủ đề), nghĩa/định nghĩa/ví dụ do AI soạn, CHƯA đối chiếu Cambridge và CHƯA giáo viên duyệt. ProgressPanel thêm ô sổ lỗi sai Mindset 2 và 3.
- 2026-12-15: Thêm game Prepare 4 (2nd edition) theo kế hoạch giáo viên 4-3-2-1-5 (nguồn `H:\1.9 PREPARE`): Word Match, Fill the Gap, Spelling Scramble, Mistake Review (ẩn) + Grammar Builder, id `pr4-*`, level `prepare` sublevel `4` (id mục `prepare-4`), band `pr4`. 20 unit theo mục lục Student's Book (đọc từ hình vì bản PDF scan). Từ vựng `prepare4Data.js` (240 từ/cụm từ, 12/unit, chọn từ 'Vocabulary list' cuối sách; 227/240 có trong sách, 7 từ bổ sung ghi '(bổ sung)' trong nghĩa); ngữ pháp `prepare4GrammarData.js` (200 câu theo cột Grammar). Nghĩa/định nghĩa/ví dụ/câu do AI soạn, CHƯA đối chiếu Cambridge, CHƯA giáo viên duyệt. `GRAMMAR_TIPS` export từ `mindsetGrammarData.js` dùng chung; GamesPage `grammarFor(gameId, band, label, loadUnits)`. ProgressPanel thêm ô sổ lỗi sai Prepare 4. Còn lại: Prepare 3, 2, 1, 5 (catalog chưa có mục `prepare-5`).
- 2026-12-15: Sửa `App.test.js` (lỗi 'Cannot use import.meta outside a module'): `frontend/babel.config.js` thêm plugin chỉ chạy khi NODE_ENV=test, thay `import.meta` bằng `{ env: {} }` cho Jest (Login.jsx, reactQuillDevWarnings.js dùng import.meta.env). Test đang lỗi sẵn còn lại: `adminSubmissionRequests`, `AdminReadingSubmissions`, `AdminUserManagement` (frontend).
- 2026-12-15: Sửa nốt 3 test frontend đang lỗi: `adminSubmissionRequests.test.js` (mock sai module: jest.config ánh xạ `./api` sang `test/apiMock.js`), `AdminReadingSubmissions.test.jsx` (fetch nay có thêm tham số `{signal}`), `AdminUserManagement.test.jsx` (body PATCH nay có `maxAttemptsPerTest`). Frontend: 130 suite / 574 test đều đạt. Chỉ sửa test, không đổi code app.
- 2026-12-16: Sửa test backend `examLevelJson.test.js` (test cũ chờ 30 phút, quy định Prepare Listening là 15 phút). Sửa 7 lỗi ESLint trong code app: `EditListeningTest.jsx`, `EditReadingTest.jsx` (hook nằm sau `return` kiểm tra quyền; chuyển khối kiểm tra quyền xuống sau các hook, autosave bỏ qua khi không có quyền), `App.jsx` (`globalThis` → `window`). Frontend 574 test, backend 220 test đều đạt. Còn ~127 lỗi lint quy tắc testing-library trong file test.
- 2026-12-16: Dọn lỗi lint trong file test: sửa 29 lỗi (waitFor nhiều kiểm tra, `act` thừa, tên biến render, expect trong if). Còn 98 lỗi `testing-library/no-node-access` và `no-container` (test cố ý đọc cấu trúc DOM), anh chọn tắt 2 quy tắc này cho riêng file test (`eslintConfig.overrides` trong `frontend/package.json`). `npm run lint` không còn lỗi, frontend 574 test đạt.
- 2026-12-16: Sửa 'Live activity' luôn 0 với IX Reading/Writing: `DoReadingTest.jsx`, `WritingTest.jsx` bị đồng hồ (cập nhật mỗi giây) đặt lại bộ hẹn lưu 30 giây nên không bao giờ lưu định kỳ lên server; nay lịch lưu gọi qua ref. Có test `*periodicAutosave*`. Chưa deploy.
- 2026-12-16: Sửa đồng hồ IX Reading đứng yên sau khi tải lại trang (`DoReadingTest.jsx`: effect đếm ngược bỏ cuộc khi chưa có mốc hết giờ; nay luôn chạy khi đã bắt đầu). Chưa deploy.
- 2026-12-16: Thêm game Prepare 3 (2nd edition), cùng khung Prepare 4: Word Match, Fill the Gap, Spelling, Mistake Review (ẩn), Grammar Builder (`pr3-*`, band `pr3`). `prepare3Data.js` (240 từ/cụm từ, 12/unit, đều từ 'Vocabulary list' trang 140-146), `prepare3GrammarData.js` (200 câu theo cột Grammar). Giải thích ngữ pháp chung của Prepare chuyển vào `prepareGrammarTips.js`. Nghĩa/định nghĩa/ví dụ/câu do AI soạn, CHƯA đối chiếu Cambridge, CHƯA giáo viên duyệt. Còn lại: Prepare 2, 1, 5.
- 2026-12-16: Thêm game Prepare 2 (2nd edition), cùng khung Prepare 3/4 (`pr2-*`, band `pr2`). `prepare2Data.js` (240 từ/cụm từ, 12/unit, từ 'Vocabulary list' trang 127-136; Unit 10 lấy thêm từ các câu 'Phrases with for'), `prepare2GrammarData.js` (200 câu, không gồm Unit 0 'Get started'). Nghĩa/định nghĩa/ví dụ/câu do AI soạn, CHƯA đối chiếu Cambridge, CHƯA giáo viên duyệt. Còn lại: Prepare 1, 5 (catalog chưa có mục `prepare-5`).
