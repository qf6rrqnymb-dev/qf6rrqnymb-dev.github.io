# Code Review — SubTracker Web (qf6rrqnymb-dev.github.io) vs PLAN.md

ผู้ตรวจ: reviewer agent
ขอบเขต: ตรวจทุกจุดตาม PLAN.md (business logic, RLS, supabase.ts, layering, numeric handling, validation, path เดิม, 3 จุดที่เบี่ยงจากแผน, typecheck/test/build, DoD §10)

---

## สรุปผลการรัน (ยืนยันเองแล้ว ไม่เชื่อ builder เฉยๆ)

- `npm run typecheck` → **ผ่าน สะอาด** ไม่มี error
- `npm test` (vitest run) ภายใต้ `TZ=UTC`, `TZ=Asia/Bangkok`, `TZ=America/New_York` → **58 passed, 1 skipped ทั้ง 3 timezone ตรงกันเป๊ะ**
- `npm run build` → **ผ่าน** สร้าง dist/ + PWA (sw.js, manifest.webmanifest) สำเร็จ
- ตัวเลขที่ builder รายงานตรงกับที่รันจริงทุกตัว

## ตรวจ business logic เทียบ Swift (เปิดไฟล์จริงเทียบทีละจุด)

- `src/lib/budgetPeriod.ts` เทียบ `BudgetPeriod.swift:8-61` — **ถูกต้อง** แก้บั๊ก `period(monthsAgo:)` ด้วย anchor-month ตามสูตรใน PLAN.md §1.2 เป๊ะ, มี comment อธิบายบั๊กเดิม + worked example ตรงกับ PLAN.md, มี `it.skip` documented พฤติกรรม iOS เดิมไว้ (`src/__tests__/budgetPeriod.test.ts:115-127`), มี test ครอบ E1/E2/E3/E4/E22 ครบ
- `src/domain/budget.ts` เทียบ `BudgetView.swift:31-74` — สูตร cash/card pot, `effectiveCashLimit`, guard divide-by-zero (E7/E9), remaining ไม่ clamp (E8) — **ตรงทั้งหมด**
- `src/domain/subscription.ts` เทียบ `SummarySheetView.swift:15-30` — `percentOfIncome` คืน `null` เมื่อ `income <= 0` (ไม่ใช่ 0) (E10), progress bar clamp แต่ตัวเลขไม่ clamp (E11) — **ตรง**
- `src/domain/transfers.ts` — `computePoolBalance` เป็นฟังก์ชันเดียว ใช้ร่วมกันจริงทั้ง `domain/budget.ts:67` และ `TransfersPage.tsx:29` — **ไม่มีโค้ดซ้ำ ตรงตาม PLAN.md §1.4**
- Validation ทุกฟอร์ม (`SubscriptionForm`, `BudgetEntryForm`, `TransferForm`, `IncomeForm`, `BudgetSettingsForm`) เทียบข้อความจริงใน `AddSubscriptionView.swift:124-136`, `AddBudgetEntryView.swift:105-121`, `AddTransferView.swift:92-105`, `IncomeEditView.swift:53` — **ข้อความไทยตรงทุกตัวอักษร** รวม trim + strip comma + เกณฑ์ `>0` กับ `>=0` (income) ถูกต้อง

## ตรวจ RLS (`supabase/schema.sql`)

ทั้ง 4 ตาราง (`subscriptions`, `budget_settings`, `budget_entries`, `transfer_entries`) มีครบ **4 policy แยก** (select/insert/update/delete) UPDATE มีทั้ง `using` และ `with check` — **ไม่มี `for all` ตัวไหนเลย ผ่าน**

## ตรวจ `src/lib/supabase.ts`

`flowType: 'pkce'`, `detectSessionInUrl: true`, `persistSession: true`, `autoRefreshToken: true` ครบตาม §0.5 และ throw error ชัดเจนตอน import ถ้า env var ขาด (`supabase.ts:12-17`) — **ผ่าน**

## ตรวจ layering / numeric / path เดิม

- `grep` ยืนยัน: ไม่มีไฟล์ใน `src/domain/` หรือ `src/lib/` (ยกเว้น `supabase.ts`) import React หรือ `@supabase/supabase-js` — **สะอาด**
- ทุกไฟล์ `src/data/*.ts` แปลง `numeric` (string จาก supabase-js) เป็น `Number(...)` ที่ `toDomain()` ทุกจุด ไม่มี string หลุดขึ้นไปที่ domain layer — **ผ่าน**
- ไม่พบ path `com~apple~CloudDocs` หรือ iCloud หลงเหลือที่ไหนในโค้ด — **สะอาด**
- ไม่มี `: any` / `as any` ใน `src/data`, `src/domain`, `src/lib`, `src/types` — **ผ่าน**
- ไม่มี `service_role` key ที่ไหนนอกจาก comment เตือน — **ผ่าน**

## ตรวจ 3 จุดที่ builder เบี่ยงจากแผน

1. **React 19→18.3 / Vite 8→5.4 / TS 6→5.6** — ตรวจแล้วพบว่า **ไม่ใช่การเบี่ยงจากแผนจริง**: PLAN.md §0.3 ระบุ "Vite + React **18** + TypeScript (strict)" อยู่แล้ว scaffold เครื่องมือ (`npm create vite@latest`) เสนอเวอร์ชันใหม่กว่ามาเอง builder แค่ล็อกกลับไปตามที่ PLAN.md กำหนดจริง — ไม่มีปัญหา
2. **`interface`→`type` ใน `database.ts`** — คำอธิบายที่ให้มา (interface ทำให้ Insert/Update generic resolve เป็น `never`) เป็น known quirk จริงของ TypeScript structural typing กับ mapped/conditional types ที่ supabase-js's `Database` generic ใช้ (interface ไม่ widen/resolve แบบเดียวกับ type alias ในบริบทนี้) — `npm run typecheck` ผ่านสะอาดยืนยันว่าวิธีที่เลือกใช้งานได้จริง มี comment อธิบายเหตุผลไว้ชัดเจนที่ `database.ts:14-19` — **สมเหตุสมผล ไม่ใช่ความเข้าใจผิด**
3. **ไฟล์เพิ่มนอกแผน 3 ไฟล์** — `src/data/session.ts` (แยก `getCurrentUserId()` ออกมาให้ data layer 4 ไฟล์เรียกใช้ร่วมกัน แทนที่จะเขียนซ้ำ), `src/hooks/ThemeContext.tsx` (จำเป็นเพราะ `useTheme()` ต้องแชร์ state เดียวกันข้าม 3 tab ตาม PLAN.md เอง — ถ้าไม่มี context แต่ละ mount ของ `ThemeMenu` จะมี state แยกกัน), `src/components/ui/Icon.tsx` (คือ "SVG แทน SF Symbol" ที่ PLAN.md §3.2 ระบุไว้แล้วว่าต้องทำ เพียงแต่ไม่ได้แจกแจงชื่อไฟล์) — ทั้ง 3 ไฟล์**ควรอยู่ ไม่ใช่ scope creep**

---

## ปัญหาที่พบ

### 🟠 MAJOR — ไม่มีการแสดง error ต่อผู้ใช้เมื่อ mutation หรือ query ล้มเหลว (ครอบคลุมทั้งแอป)

**พบใน:** `src/pages/SubscriptionsPage.tsx:79,90,94,106`, `src/pages/BudgetPage.tsx:128,139,143,154`, `src/pages/TransfersPage.tsx:79,90,94`

ทุกจุดที่เรียก `xxxMutation.mutate(...)` ตามด้วย `setShowXxx(false)` (ปิด modal) **ทันที** โดยไม่รอผลลัพธ์ของ mutation เลย — ไม่มี `onError`/`isError` handling ที่ไหนในทั้ง 3 หน้า (ยืนยันด้วย grep: `isError`/`onError` ไม่มีการใช้งานเลยใน `src/pages` และ `src/components`)

ผลคือ: ถ้า insert/update/delete ล้มเหลว (เช่น หลุดออฟไลน์กลางทาง, session หมดอายุ, RLS reject, network error) — **modal ปิดไปแล้ว ผู้ใช้เห็นว่า "บันทึกสำเร็จ" ทั้งที่จริงไม่ได้บันทึก** ไม่มี toast, ไม่มี inline error, ไม่มีอะไรแจ้งเลย จนกว่าจะสังเกตว่ารายการหายไปหลัง refresh —ขัดกับ global rule "โค้ดใหม่ต้องมี error handling" และขัดกับ DoD §10 ข้อสุดท้าย ("ทุกฟังก์ชันใหม่มี error handling") เพราะแม้ `src/data/*.ts` จะ throw error message ภาษาไทยที่ดีมาก แต่ **UI layer ไม่เคยอ่าน error นั้นเลย**

ที่เกี่ยวโยงกัน — **`src/pages/BudgetPage.tsx:49`**: เงื่อนไข `if (isLoading || !pots || !setting)` แสดง `"กำลังโหลด..."` แม้ query จะ **error** ไปแล้ว (ไม่ใช่แค่ loading) เพราะ `isLoading` เป็น `false` แต่ `pots`/`setting` ยังเป็น `null`/`undefined` — เมื่อโหลดข้อมูลไม่สำเร็จ (เช่น ออฟไลน์) หน้าจะค้างที่ "กำลังโหลด..." ตลอดไปแทนที่จะบอกว่าเกิดข้อผิดพลาด `SubscriptionsPage.tsx` และ `TransfersPage.tsx` แย่กว่านั้นคือไม่เช็ค loading/error เลย ใช้ `?? []` เป็น fallback เงียบๆ — ถ้า query error ผู้ใช้จะเห็น **empty state ("ยังไม่มี Subscription")** ซึ่งดูเหมือนบัญชีนี้ไม่มีข้อมูลจริงๆ ทั้งที่จริงคือโหลดพัง (ตรงกับ edge case "ระบบ offline" ที่ต้องตรวจสอบ)

**ข้อเสนอสำหรับ debugger:** เพิ่ม error state ให้ query (แสดงข้อความ error แทน empty state เมื่อ `query.isError`) และรอผล mutation ก่อนปิด modal (หรืออย่างน้อย `onError` แสดง toast/inline error แล้วไม่ปิด modal ถ้าล้มเหลว) — ทำแบบเดียวกับที่ทำไว้แล้วใน `src/data/*.ts` (error message ภาษาไทยพร้อมอยู่แล้ว เพียงแต่ยังไม่มีใครอ่านมันในชั้น UI)

### 🟡 MINOR

- `src/components/subscriptions/IncomeForm.tsx` เรียกผ่าน `SubscriptionsPage.tsx:104-111` — ถ้า `settingsQuery.data` ยัง undefined ตอนกด save (race เล็กน้อยตอนโหลดครั้งแรก) โค้ดจะ silently no-op (`if (settingsQuery.data) { mutate }` แต่ modal ปิดไปแล้วไม่ว่าจะ save จริงหรือไม่) — impact ต่ำเพราะ `IncomeBlock` ปกติจะโหลดเสร็จก่อนแล้ว แต่เป็นอาการเดียวกับ MAJOR ข้างบน
- `supabase/schema.sql`: ไม่มี DB-level check constraint สำหรับ `warning_threshold` ให้เป็น 0.1/0.2/0.3 เท่านั้น (พึ่ง UI Select อย่างเดียว) — ไม่ใช่ requirement ที่ PLAN.md ระบุไว้ชัดเจน จึงไม่ใช่บั๊ก แต่เป็นช่องโหว่เล็กๆ ถ้ามีใครเขียนตรงผ่าน API ตรงๆ (ไม่ใช่ security issue เพราะ RLS ป้องกัน cross-user อยู่แล้ว)

---

## เทียบ DoD checklist (§10)

| ข้อ | สถานะ |
|---|---|
| 3 tab CRUD ครบ | ✅ โครงสร้างครบ (ยังไม่เคยรันกับ Supabase จริง — ต้องรอ U1-U6) |
| ตัวเลขตรงสูตร §1 | ✅ ตรวจแล้วตรงทุกจุด |
| unit test ครอบ domain/lib 3 TZ | ✅ ยืนยันแล้ว 58/58 ผ่านทั้ง 3 TZ |
| theme 3 โหมด + ค้างหลัง refresh | ✅ `localStorage['appTheme']` |
| magic link + logout | ⏳ ยังทดสอบจริงไม่ได้ (ต้องมี Supabase project — U1,U2,U5,U6,U12) โค้ดดูถูกต้องตาม §0.5 |
| RLS ทดสอบ 2 บัญชี | ⏳ รอ U13 (บล็อกโดย infra ไม่ใช่โค้ด) — policy ที่เขียนไว้ถูกต้องครบ 4 ตัว/ตาราง |
| PWA installable iOS Safari | ⏳ รอทดสอบบนอุปกรณ์จริง (U11) — manifest/icons ครบตามโครงสร้าง |
| GitHub Actions block deploy เมื่อ fail | ✅ ลำดับ step ถูกต้อง (typecheck → test:run → build → deploy) |
| ไม่มี `any` ใน data layer, ไม่มี Supabase/React ใน domain | ✅ grep ยืนยันแล้ว |
| design tokens ตรง §1.8 ทั้ง 10 ข้อ | ✅ ตรวจ progress bar (capsule h8), ink ramp, ring 130/12, gutter 24, monospace ครบ |
| error handling + comment ทุกฟังก์ชันใหม่ | ⚠️ **data layer ผ่าน** (error message ดีมากทุกจุด) **แต่ UI layer ไม่อ่าน error เหล่านั้นเลย** — ดู MAJOR ด้านบน |

รายการที่ทำเครื่องหมาย ⏳ ทั้งหมดถูกบล็อกโดย infrastructure ที่ผู้ใช้ต้องทำเอง (U1-U13 ใน PLAN.md) ไม่ใช่ความผิดของ builder — โค้ดที่เกี่ยวข้อง (RLS policy, PKCE config, manifest) ตรวจแล้วว่าถูกต้องเชิงโครงสร้าง

---

## แก้ไข MAJOR finding (debugger) — 2026-08-02

แก้ทั้ง 3 หน้าให้เป็น pattern เดียวกัน ตามข้อเสนอของ reviewer: รอผล mutation ก่อนปิด modal, และแยก query state เป็น 3 กรณีชัดเจน (`isLoading` / `isError` / success)

**ไฟล์ใหม่**
- `src/lib/errors.ts` — `getErrorMessage(error: unknown): string` จุดเดียวที่แปลง error (จาก `src/data/*.ts` ซึ่ง throw `Error` พร้อมข้อความไทยอยู่แล้ว) เป็น string ปลอดภัยสำหรับแสดงผล พร้อม fallback ข้อความ generic ถ้าไม่ใช่ `Error` instance
- `src/__tests__/errors.test.ts` — unit test ของ `getErrorMessage` (4 tests: Error ปกติ, non-Error throw, Error message ว่าง, null/undefined)
- `src/components/ui/ErrorState.tsx` — component สำหรับ query error (แทน empty state) มีปุ่ม "ลองใหม่" เรียก `refetch()`
- `src/components/ui/ErrorBanner.tsx` — banner แบบ dismissible สำหรับ mutation ที่ไม่มี modal ให้ค้าง (row-level delete)

**ไฟล์ที่แก้**
- `src/components/ui/Icon.tsx` — เพิ่ม icon `alert` (ใช้ใน `ErrorState`)
- `src/hooks/useBudget.ts` — `useBudgetPots()` เพิ่ม `isError` (แยกจาก `isLoading` ที่มีอยู่แล้ว) และ `refetch()` (เรียก refetch ของทั้ง 4 query ที่ประกอบกันอยู่)
- `src/components/subscriptions/SubscriptionForm.tsx`, `src/components/budget/BudgetEntryForm.tsx`, `src/components/transfers/TransferForm.tsx`, `src/components/subscriptions/IncomeForm.tsx`, `src/components/budget/BudgetSettingsForm.tsx` — เพิ่ม prop `submitError?: string` (แสดงต่อจาก validation error เดิมผ่าน `ErrorText` เดียวกัน, ล้าง local validation error ทิ้งก่อนเรียก `onSave` กันข้อความเก่าค้าง) และ `isSaving?: boolean` (disable ปุ่มบันทึก/ลบระหว่างรอผล mutation กันกดซ้ำ)
- `src/pages/SubscriptionsPage.tsx`, `src/pages/BudgetPage.tsx`, `src/pages/TransfersPage.tsx`:
  - ทุกจุดที่เคยเป็น `xxxMutation.mutate(input); setShowXxx(false);` เปลี่ยนเป็น `xxxMutation.mutate(input, { onSuccess: () => setShowXxx(false), onError: (err) => setFormError(getErrorMessage(err)) })` — ปิด modal เฉพาะตอนสำเร็จ, error แสดง inline ในฟอร์มเดิม (ไม่ปิด modal)
  - row-level delete (ไม่มี modal) ใช้ `onError` เดียวกันแต่เซ็ต `bannerError` แสดงผ่าน `ErrorBanner` ที่ค้างบนสุดจนกว่าจะกดปิด
  - เพิ่ม 3-state pattern ก่อน render list: `isLoading` → ข้อความ "กำลังโหลด...", `isError` → `<ErrorState>` พร้อมปุ่มลองใหม่, success → list/empty state ตามเดิม
  - `BudgetPage.tsx` เงื่อนไขเดิม `isLoading || !pots || !setting` (ค้างที่ "กำลังโหลด..." ตลอดไปถ้า query error จริง) แยกเป็นสองเงื่อนไข: `isLoading` ก่อน แล้วค่อย `isError || !pots || !setting`
  - bonus fix (MINOR finding เดิม): `IncomeForm` onSave ตอนนี้เช็ค `settingsQuery.data` แล้ว **แสดง error** ถ้ายังไม่พร้อม (เดิม silently no-op แล้วปิด modal เหมือนสำเร็จ)

**ผลการรันหลังแก้**
- `npm run typecheck` → ผ่าน สะอาด ไม่มี error
- `npm run test:run` → **62 passed, 1 skipped** (58 เดิม + 4 test ใหม่ของ `getErrorMessage`)
- `npm run build` → ผ่าน สร้าง dist/ + PWA สำเร็จ
- grep ยืนยัน: ทุก `.mutate(...)` ใน 3 หน้า (5 จุดต่อหน้า Subscriptions/Budget, 4 จุดใน Transfers) มี `onError` ครบทุกจุด ไม่มีจุดไหนหลุด

---

## ตรวจซ้ำโดย reviewer (retry รอบที่ 1) — 2026-08-02

ตรวจโค้ดจริงทุกไฟล์ที่ debugger อ้างว่าแก้ (ไม่เชื่อ summary เฉยๆ):

- **`src/lib/errors.ts` / `errors.test.ts`** — อ่านแล้ว `getErrorMessage()` ครอบทุกกรณี (Error ปกติ, non-Error, Error message ว่าง, null/undefined) ถูกต้อง
- **`src/components/ui/ErrorState.tsx` / `ErrorBanner.tsx`** — อ่านแล้ว ใช้ `getErrorMessage` ถูกจุด, มีปุ่ม retry / dismiss ครบ
- **3 หน้า (`SubscriptionsPage.tsx`, `BudgetPage.tsx`, `TransfersPage.tsx`)** — เปิดอ่านทั้งไฟล์ทีละบรรทัด ยืนยันว่า:
  - ทุก `.mutate(...)` (grep นับได้ 5+5+4 = 14 จุดจริงตามที่อ้าง) มี `onError` set `formError`/`bannerError` ครบทุกจุด ไม่มีจุดไหนหลุด
  - modal ปิดเฉพาะใน `onSuccess` เท่านั้น — ไม่ปิดทันทีเหมือนเดิมแล้ว
  - ทั้ง 3 หน้าแยก `isLoading` / `isError` / success เป็น 3 branch ชัดเจนก่อน render list, `isError` แสดง `<ErrorState>` พร้อมปุ่ม "ลองใหม่" ที่เรียก `refetch()` จริง (ตรวจ `useBudget.ts:99-106` ที่ `refetch()` เรียก refetch ครบทั้ง 4 query ที่ประกอบกันเป็น pots)
  - `BudgetPage.tsx:57-77` ยืนยันว่าแก้บั๊กเดิมจริง — แยก `if (isLoading)` ออกจาก `if (isError || !pots || !setting)` เป็นคนละ branch แล้ว (จากเดิมที่รวมกันจนค้าง "กำลังโหลด..." ตลอดไปเมื่อ error)
- **5 ฟอร์ม** (`SubscriptionForm`, `BudgetEntryForm`, `TransferForm`, `IncomeForm`, `BudgetSettingsForm`) — ทุกไฟล์มี `submitError`/`isSaving` prop ตรงตามที่อ้าง, ปุ่ม save/delete `disabled={isSaving}` ถูกต้อง (ตรวจ `Button.tsx` ยืนยันว่า spread `...rest` ทำให้ `disabled` ใช้งานได้จริงไม่ใช่แค่ prop ลอยๆ)
- **bonus MINOR fix** — `IncomeForm`/`SubscriptionsPage.tsx:180-183` ยืนยันว่าเปลี่ยนจาก silent no-op เป็นแสดง error `"ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่อีกครั้ง"` จริง

**ยืนยัน business logic ไม่ถูกแตะเลย:** `git status`/`git diff` ยืนยันว่าไฟล์ที่เปลี่ยนมีแค่ 10 ไฟล์ที่ debugger ระบุ (3 pages, 5 forms, `useBudget.ts`, `Icon.tsx`) + ไฟล์ใหม่ 4 ไฟล์ — **ไม่มี `src/domain/`, `src/lib/budgetPeriod.ts`, `src/lib/currency.ts`, `src/lib/dates.ts`, `src/data/*`, หรือ `supabase/schema.sql` ในรายการที่เปลี่ยนเลย** ตรวจ `git diff src/components/ui/Icon.tsx` ยืนยันเป็นการเพิ่ม icon `alert` เข้าไปเฉยๆ ไม่กระทบของเดิม

**รันเองซ้ำ ยืนยันตัวเลขที่ debugger อ้าง:**
- `npm run typecheck` → ผ่านสะอาด
- `npx vitest run` ภายใต้ `TZ=UTC` / `TZ=Asia/Bangkok` / `TZ=America/New_York` → **62 passed, 1 skipped ทั้ง 3 timezone ตรงกันเป๊ะ** (58 เดิม + 4 test ใหม่ของ `errors.test.ts` — ทดสอบ domain/lib เดิมทั้งหมดยังผ่านไม่มีอะไรพัง)
- `npm run build` → ผ่าน สร้าง dist/ + PWA สำเร็จ (177 modules, เพิ่มจาก 174 เดิมตามไฟล์ใหม่ที่เพิ่ม)

**สรุป:** MAJOR finding เดิมถูกแก้ครบถูกจุดจริง ไม่ใช่แค่ patch ผิวเผิน — ครอบคลุมทั้ง mutation error (สร้าง/แก้/ลบ ทุก entity) และ query error (ทั้ง 3 หน้า) ด้วย pattern เดียวกันสม่ำเสมอ ไม่มี business logic ถูกแตะหรือเบี่ยงจากรอบก่อน ไม่พบ CRITICAL/MAJOR ใหม่จากการแก้ครั้งนี้ (MINOR ที่เหลือคือ DB check constraint ของ `warning_threshold` ที่ไม่ใช่ requirement ของ PLAN.md อยู่แล้ว ไม่ต้องแก้)

**ผ่าน**
