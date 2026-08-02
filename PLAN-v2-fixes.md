# PLAN v2 — Fixes & Small Features (รอบหลัง deploy)

**สถานะ: ✅ APPROVED — พร้อมส่ง builder implement ได้ทันที ไม่มีคำถามค้าง**

> **ขอบเขต:** เพิ่มฟีเจอร์เล็ก + แก้บั๊ก layout บน codebase ที่ deploy แล้วที่
> `https://qf6rrqnymb-dev.github.io/` — **ไม่ใช่** migration ใหม่
> `/Users/shinememoonlight/dev/SubTracker/PLAN.md` (แผน migration รอบแรก) เป็น **historical record — ห้ามแก้**

---

## §0 การตัดสินใจที่ผู้ใช้ล็อกแล้ว (ห้าม builder เปลี่ยน)

| # | ประเด็น | คำตอบที่ล็อกแล้ว |
|---|---|---|
| **A1** | filter เงินสด/บัตร มีผลกับอะไร | **เฉพาะลิสต์ "ประวัติรายการ" เท่านั้น** — ring, %, ยอด "เหลือ", ข้อความใต้ ring คำนวณจากทุกรายการเหมือนเดิม **ห้ามแตะ `computeBudgetPots()` / `domain/budget.ts` เดิม / `hooks/useBudget.ts`** |
| **A2** | ค่า default ของ filter | `'all'` (ทั้งหมด) |
| **A3** | filter จำค่าไหม | **จำข้ามการเปลี่ยน period** (state ระดับ component ไม่ reset ตอนสลับเดือน) — ไม่ต้อง persist ลง localStorage ไม่ต้องจำข้ามการสลับ tab |
| **C1** | SummarySheet animation | **transition ตอนกด ~250ms เท่านั้น** ไม่ทำ drag gesture ไม่ทำ snap point |
| **C2** | เนื้อหา detail ตอนแผงหุบ | **คงไว้ใน DOM** + `inert` + `aria-hidden` (ไม่ unmount) — มาตรฐานทั่วไปของการ animate height/transform |
| **B1** | environment ที่เจอบั๊ก TabBar | **มือถือที่เปิดผ่าน Add to Home Screen (PWA standalone)** ไม่ใช่ Safari tab ปกติ |
| **B2** | safe area (home indicator) | **ทำในรอบนี้** — เป็นแกนหลักของการแก้บั๊ก ไม่ใช่ของแถม (ดู §3) |

---

## §1 สิ่งที่อ่านมาแล้ว (ไม่ได้เดา)

| ไฟล์ | สิ่งที่ได้ |
|---|---|
| `index.html` | viewport meta **ไม่มี** `viewport-fit=cover`; มี `apple-mobile-web-app-capable=yes` + `apple-mobile-web-app-status-bar-style=black-translucent` |
| `src/index.css:33-37` | `html, body, #root { height: 100% }` — **ไม่มี** `overflow: hidden`, ไม่มี `overscroll-behavior` |
| `src/components/layout/AppShell.tsx` | `flex h-full flex-col` > `<main className="flex-1 overflow-y-auto">` > `<TabBar/>` |
| `src/components/layout/TabBar.tsx:13` | `<nav className="flex border-t ...">` — **normal flow, ไม่ fixed/sticky, ไม่มี safe-area padding, ไม่มี `shrink-0`** |
| `src/pages/SubscriptionsPage.tsx:89,112` | scroll area `flex-1 overflow-y-auto pb-40`; SummarySheet ห่อด้วย `fixed inset-x-0 bottom-[56px]` |
| `src/pages/BudgetPage.tsx:53-55,120-148` | `entriesInPeriod` กรองด้วย `pots.period` แล้ว map เป็น `BudgetEntryRow` ทั้งหมด ไม่แยก paymentType |
| `src/pages/TransfersPage.tsx` | โครงเดียวกับ Budget |
| `src/components/ui/BottomSheet.tsx:31` | `{isExpanded && <div className="max-h-[60vh] overflow-y-auto">…</div>}` — conditional render ล้วน ไม่มี transition |
| `src/components/ui/SegmentedControl.tsx` | **มีอยู่แล้ว** generic `<T extends string>` + `role="tablist"` → reuse ได้ทันที |
| `src/types/domain.ts:17-27` | `PaymentType`, `PAYMENT_TYPES`, `PAYMENT_TYPE_LABEL` (เงินสด/บัตร) พร้อมใช้ |
| `src/components/ui/Modal.tsx:21` | มี `max-h-[90vh] overflow-y-auto` ของตัวเองแล้ว ✅ |
| `vite.config.ts:11-16` | `VitePWA({ registerType: 'autoUpdate', workbox.globPatterns: [...html...] })` → **`index.html` ถูก precache** (สำคัญมากกับ §3.4) |

**สรุป:** งาน A แทบไม่ต้องสร้างของใหม่ — `SegmentedControl` + `PAYMENT_TYPE_LABEL` มีครบแล้ว

---

## §2 งาน A — Budget: filter ประวัติรายการ (เงินสด / บัตร / ทั้งหมด)

### **T-A1** — filter state + ตัวเลือก
`src/pages/BudgetPage.tsx`
```ts
type EntryFilter = 'all' | PaymentType;

// label ดึงจาก types/domain.ts — ห้าม hard-code สตริงไทยซ้ำ
const ENTRY_FILTER_OPTIONS = [
  { value: 'all',  label: 'ทั้งหมด' },
  { value: 'cash', label: PAYMENT_TYPE_LABEL.cash },  // 'เงินสด'
  { value: 'card', label: PAYMENT_TYPE_LABEL.card },  // 'บัตร'
] as const;
```
- `const [entryFilter, setEntryFilter] = useState<EntryFilter>('all')`
- **ห้าม** reset `entryFilter` ใน handler ของ `setPeriodOffset` (ตาม A3 — ต้องจำค่าข้ามการเปลี่ยน period)

**Acceptance:** `npm run typecheck` ผ่าน, ยังไม่มีอะไรเปลี่ยนบนจอ

### **T-A2** — helper บริสุทธิ์สำหรับกรอง
`src/domain/budget.ts` — เพิ่ม **ต่อท้าย** ไฟล์ ห้ามแก้ `computeBudgetPots()`
```ts
export type EntryFilter = 'all' | PaymentType;

/**
 * กรองเฉพาะ "ลิสต์ที่แสดง" ในหน้า Budget เท่านั้น — ring/ยอดรวมยังคงคำนวณจาก
 * entries ทั้งชุดใน computeBudgetPots() ตาม business logic เดิม
 * (PLAN.md §1.3 / BudgetView.swift:31-74) — filter นี้เป็นเรื่อง presentation ล้วน
 */
export function filterEntriesByPayment<T extends { paymentType: PaymentType }>(
  entries: readonly T[],
  filter: EntryFilter,
): readonly T[] {
  return filter === 'all' ? entries : entries.filter((e) => e.paymentType === filter);
}
```
- generic `<T extends {paymentType}>` เพื่อให้ test ส่ง object เล็กๆ เข้ามาได้ ไม่ผูกกับ `BudgetEntry` เต็มรูป

**Acceptance:** typecheck ผ่าน; `computeBudgetPots` ไม่มีบรรทัดไหนเปลี่ยน (`git diff` ยืนยัน)

### **T-A3** — ใช้ filter กับลิสต์
`src/pages/BudgetPage.tsx`
- **ห้ามแก้** `entriesInPeriod` (บรรทัด 53-55) — comment บรรทัด 51-52 อธิบายว่ามันต้องตรงกับชุดที่ ring ใช้
- เพิ่มชั้นใหม่ต่อจากมัน: `const visibleEntries = filterEntriesByPayment(entriesInPeriod, entryFilter)`
- ใช้ `visibleEntries` **เฉพาะ** ในบล็อก render ลิสต์ (บรรทัด ~129-148)
- **ห้าม** แตะ props ของ `BudgetRingCard` (บรรทัด 95-96)

**Acceptance:**
- "เงินสด" → เห็นเฉพาะแถวไอคอน `banknote`; "บัตร" → เฉพาะ `creditcard`; "ทั้งหมด" → ครบทุกแถว
- 🔴 **ring 2 วง, ตัวเลข "เหลือ", %, สีวง, ข้อความ "รวม Subscription…"/"รวมเงินรับโอน…"/"รีเซ็ต…" ไม่ขยับเลยไม่ว่าเลือกอะไร** — ถ้าขยับ = ผิด spec
- สลับ period แล้ว filter ที่เลือกไว้ยังคงอยู่ (A3)

### **T-A4** — UI SegmentedControl ตัวที่สอง
`src/pages/BudgetPage.tsx` บล็อก `px-2xl pt-lg` (บรรทัด 120-127)
- โครง: หัวข้อ "ประวัติรายการ" → SegmentedControl **period** (เดิม) → SegmentedControl **filter** (ใหม่) เว้น `mt-sm`
- reuse `SegmentedControl` ตัวเดิมตรงๆ — **ห้ามสร้างใหม่/copy โค้ด**

**Acceptance:**
- จอกว้าง 320px (iPhone SE): 3 ปุ่มไม่ล้น ไม่ตัดคำ
- ปุ่มที่เลือกใช้ style เดิม (`bg-paper` + `shadow-sm`), `aria-selected` ถูกต้อง 1 ปุ่ม
- อ่านออกทั้ง light + dark

### **T-A5** — empty state ตามบริบท
`src/pages/BudgetPage.tsx:130-131`
- แยก 2 กรณี:
  - `entriesInPeriod.length === 0` → "ยังไม่มีรายการในรอบนี้" (ข้อความเดิม)
  - `entriesInPeriod.length > 0 && visibleEntries.length === 0` → "ไม่มีรายการ{เงินสด|บัตร}ในรอบนี้" + hint ให้กด "ทั้งหมด"

**Acceptance:** รอบที่มีแต่รายการบัตร แล้วกด "เงินสด" → ข้อความบอกได้ว่าเป็นเพราะ filter ไม่ใช่เพราะไม่มีข้อมูล

### **T-A6** — test
`src/__tests__/budget.test.ts` — เพิ่ม describe block ของ `filterEntriesByPayment`

**Acceptance:** `npm run test:run` ผ่านทั้งหมด + ครอบ: `all` คืนครบ, `cash` กรองถูก, `card` กรองถูก, input ว่างคืน array ว่าง

---

## §3 งาน B — บั๊ก: TabBar เลื่อนตามเนื้อหาจนหลุดจอ (PWA standalone)

### 3.1 ข้อมูลใหม่ที่เปลี่ยนการวินิจฉัย

ผู้ใช้ยืนยันว่าเจอบั๊ก **บน PWA standalone (Add to Home Screen) ไม่ใช่ Safari tab**
→ **ตัดสมมติฐาน "แถบ URL ยืด-หด (dynamic toolbar)" ออกได้** เพราะ standalone ไม่มีแถบ URL ให้ยืด-หด viewport นิ่งอยู่แล้ว
→ เหลือสาเหตุที่อธิบายอาการได้จริงคือ **safe area + document scroll** ซึ่งตรงกับสิ่งที่เห็นในโค้ดพอดี
→ จึง **ไม่ต้องมีขั้นตอน "วัดค่าก่อน" อีกแล้ว** — ลงมือแก้ได้เลยตาม 3.3

### 3.2 Root cause (ยืนยันจากโค้ด)

**RC-1 — `black-translucent` ทำให้ webview กินเต็มจอ แต่ไม่มีใคร handle safe area เลย** *(สาเหตุหลัก)*

`index.html:11-12` ตั้ง `apple-mobile-web-app-capable=yes` + `status-bar-style=black-translucent`
ใน standalone mode ค่านี้สั่งให้เนื้อหา **ยืดเต็มจอจริงๆ** คือลอดใต้ status bar ด้านบน และลอดใต้ home indicator ด้านล่าง
→ `height: 100%` = ความสูงเต็มจอ **รวมพื้นที่ unsafe ทั้งบนและล่าง**
→ `TabBar` เป็น flex item ตัวสุดท้าย จึงไปนั่งที่ขอบล่างสุดจริงๆ = **ส่วนล่างของแถบจมใต้ home indicator** (~34px) และโดน system gesture ของ iOS แย่งการแตะไปด้วย

**RC-2 — ไม่มี `viewport-fit=cover` → `env(safe-area-inset-*)` เป็น 0 ทั้งหมด** *(ตัวบล็อกทางแก้)*

`index.html:7` = `content="width=device-width, initial-scale=1.0"` เท่านั้น
บน iOS ค่า `env(safe-area-inset-*)` จะไม่เป็น 0 **ก็ต่อเมื่อมี `viewport-fit=cover`**
→ ต่อให้ builder ไปเติม `padding-bottom: env(safe-area-inset-bottom)` วันนี้ **ก็จะได้ 0 ไม่มีอะไรเกิดขึ้น**
→ ข้อนี้คือเหตุผลที่ **T-B1 ต้องทำก่อน T-B3 เสมอ** ไม่งั้น builder จะสรุปผิดว่า "แก้แล้วไม่หาย"

**RC-3 — ไม่มีอะไรกัน document scroll เลย → TabBar เลื่อนตามได้** *(ตัวทำให้ "เลื่อนแล้วหาย")*

`index.css:33-37` มีแต่ `height: 100%` — **ไม่มี `overflow: hidden`, ไม่มี `overscroll-behavior`**
และ `TabBar` **ไม่ได้** `position: fixed` หรือ `sticky` (`TabBar.tsx:13`) → มันอยู่ล่างสุดได้ก็ต่อเมื่อ document ไม่ scroll เท่านั้น ไม่มีกลไกสำรองใดๆ
ใน standalone mode iOS เปิด rubber-band ของ document ไว้ และ **scroll chaining** จาก scroller ข้างใน (`flex-1 overflow-y-auto` ของแต่ละหน้า) จะไหลต่อไปที่ document เมื่อเลื่อนสุด
→ document ขยับ = **ทั้ง AppShell รวม TabBar ขยับตาม** = อาการที่ผู้ใช้เห็น

**RC-4 — `fixed` + normal flow ปนกันในหน้า Subscriptions** *(เหตุผลที่หน้านี้เห็นชัดที่สุด)*

`SubscriptionsPage.tsx:112` วาง SummarySheet เป็น `fixed inset-x-0 bottom-[56px]` (ยึด viewport) แต่ TabBar เป็น normal flow (ยึด document)
→ ทันทีที่ document ขยับตาม RC-3 **ทั้งสองแยกออกจากกันให้เห็นชัด** — sheet ค้างอยู่กับที่ TabBar ไหลหายไป ตรงกับที่ผู้ใช้รายงานว่าเห็นบนหน้า Subscriptions

**ข้อบกพร่องพ่วงที่พิสูจน์ได้จากตัวเลข:**

- **`bottom-[56px]` ผิดอยู่แล้วตั้งแต่แรก** — ความสูง TabBar จริงจาก class = `border-t 1 + py-sm 8+8 + icon 22 + gap-3xs 2 + text-xs line-height 16` = **57px** → เหลื่อม 1px (เห็นเนื้อหาแลบเป็นเส้นบาง)
  และเมื่อเติม safe-area padding ใน T-B3 แล้ว TabBar จะสูง ~91px → **sheet จะทับปุ่ม tab ~35px กดไม่ได้** ถ้าไม่แก้พร้อมกัน
- **`pb-40` (160px) ใน `SubscriptionsPage.tsx:89`** เป็นตัวเลขผีอีกตัวที่ต้อง sync กับความสูง sheet ตอนหุบ (~113px) ด้วยมือ

### 3.3 Task list

> ⚠️ **ลำดับบังคับ:** T-B1 → T-B2 → T-B3 → T-B4 → T-B5 แล้วค่อยทดสอบ; T-B6 ทำท้ายสุดแยก commit

#### **T-B1** — เปิดใช้ safe area (ต้องทำก่อนทุกข้อ)
`index.html:7`
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```
- **คงค่า `black-translucent` ไว้ตามเดิม** (ตัดสินใจแล้ว — เก็บลุคเต็มจอ แล้วไป handle ด้วย `env()` ใน T-B3/T-B4 ซึ่งคุมได้ละเอียดกว่าการเปลี่ยนเป็น `default`)
- ข้อนี้ **ยังไม่ทำให้อะไรดีขึ้นด้วยตัวเอง** — มันแค่ปลดล็อกให้ `env()` ใน T-B3/T-B4 มีค่าจริง อย่าเพิ่งไปทดสอบผลตรงนี้

**Acceptance:** ใน Safari inspector ค่า `env(safe-area-inset-bottom)` บนเครื่องที่มี home indicator > 0 (ก่อนหน้านี้ = 0)

#### **T-B2** — ล็อกความสูงแอป + กัน document scroll เด็ดขาด
`src/index.css:33-37`
```css
html,
body,
#root {
  height: 100%;   /* fallback */
  height: 100dvh; /* เผื่อกรณีเปิดใน Safari tab ปกติที่มีแถบ URL ยืด-หด */
  overflow: hidden;          /* กัน document scroll — scroll ต้องเกิดใน scroller ของหน้าเท่านั้น */
  overscroll-behavior: none; /* ตัด scroll chaining/rubber-band ที่ลาก TabBar ไปด้วย (RC-3) */
}
```
- `overflow: hidden` คือ **ตัวแก้ RC-3 ตรงๆ** และเป็นตาข่ายกันพลาดถาวร: ต่อให้อนาคตมีอะไรล้น document ก็ scroll ไม่ได้ TabBar จึงขยับไม่ได้อีกเลย
- `100dvh` ไม่ได้ช่วยใน standalone (viewport นิ่งอยู่แล้ว) แต่ใส่ไว้ให้ผู้ใช้ที่เปิดผ่าน Safari tab ปกติได้ประโยชน์ด้วย

**Acceptance:**
- เลื่อนหน้า Subscriptions จนสุดแล้วลากต่อ → ทั้งหน้าไม่ขยับ TabBar อยู่กับที่ 100%
- ลากลงจากขอบบน (rubber-band) → ทั้งหน้าไม่ขยับ
- ทำซ้ำบน Budget + Transfers ผลเดียวกัน
- Modal ทั้ง 5 ตัวยัง scroll ในตัวเองได้เมื่อเนื้อหายาว (subscription, income, budget entry, budget settings, transfer)

#### **T-B3** — TabBar: safe area + กันถูกบีบ
`src/components/layout/TabBar.tsx:13`
```jsx
<nav className="flex shrink-0 border-t border-ink-hairline bg-paper pb-[env(safe-area-inset-bottom)]">
```
- `pb-[env(safe-area-inset-bottom)]` ใส่ที่ `<nav>` **ไม่ใช่ที่ AppShell** — เพื่อให้พื้นหลัง `bg-paper` ของแถบยืดลงไปคลุมพื้นที่ home indicator ด้วย (ลุคเดียวกับ tab bar ของ iOS จริง) ถ้าไปใส่ที่ AppShell จะได้แถบสีพื้นเปล่าๆ ใต้ tab bar แทน
- `shrink-0` จำเป็น: flex item ย่อได้เป็น default ถ้าที่ไม่พอ TabBar จะถูกบีบจนเตี้ยผิดรูป

**Acceptance:**
- บน iPhone ที่มี home indicator: ปุ่ม tab ทั้ง 3 กดติดทุกปุ่ม ไม่มีส่วนไหนจมใต้แถบ home indicator
- พื้นหลังแถบ (`bg-paper`) ต่อเนื่องลงไปถึงขอบจอจริง ไม่มีแถบสีอื่นคั่น
- บนเครื่องไม่มี safe area (Android/desktop): ความสูง TabBar = 57px เท่าเดิม ไม่มีช่องว่างงอก

#### **T-B4** — AppShell: safe area ด้านบน
`src/components/layout/AppShell.tsx:8`
```jsx
<div className="flex h-full flex-col bg-paper pt-[env(safe-area-inset-top)]">
```
- จำเป็นเพราะ `black-translucent` ทำให้เนื้อหาลอดใต้ status bar อยู่แล้ว **ตั้งแต่ก่อนแก้** — พอ T-B1 ทำให้ `env()` ใช้ได้ ต้องปิดจ็อบด้านบนให้ครบด้วย ไม่งั้น `AppHeader` (ThemeMenu + ปุ่ม +) จะยังโดนนาฬิกา/สัญญาณทับ
- Tailwind preflight ตั้ง `box-sizing: border-box` ทั่วแอป → `h-full` + `pt` จะหดพื้นที่เนื้อหาให้เอง ไม่ทำให้ล้น
- **ไม่ทำ** `env(safe-area-inset-left/right)` ในรอบนี้ — มีผลเฉพาะ landscape บนเครื่องมีรอยบาก ซึ่งแอปนี้ใช้แนวตั้งเป็นหลัก (ยอมรับเป็นข้อจำกัดที่รู้ตัว)

**Acceptance:** ปุ่ม theme menu กับปุ่ม + มุมขวาบน กดติดและไม่ถูก status bar ทับ ทั้ง 3 หน้า

#### **T-B5** — เลิกใช้ตัวเลขผี: ย้าย SummarySheet เข้า flex flow
`src/pages/SubscriptionsPage.tsx:89,112-119`

**ก่อน:**
```jsx
<div className="flex-1 overflow-y-auto pb-40">…รายการ…</div>
<div className="fixed inset-x-0 bottom-[56px] mx-auto max-w-lg">
  <SummarySheet … />
</div>
```
**หลัง:**
```jsx
<div className="min-h-0 flex-1 overflow-y-auto">…รายการ…</div>
<div className="mx-auto w-full max-w-lg shrink-0">
  <SummarySheet … />
</div>
```
- หน้านี้เป็น `flex h-full flex-col` อยู่แล้ว → sheet ในฐานะลูกตัวสุดท้ายจะไปนั่งเหนือ TabBar เอง **ไม่ต้องรู้ความสูง TabBar อีกต่อไป** (แก้ทั้ง `bottom-[56px]` ที่ผิด 1px และปัญหาที่ safe-area จะทำให้เพี้ยนหนักขึ้น)
- `pb-40` หายไป → เลื่อนสุดแล้วเห็นแถวสุดท้ายพอดี ไม่มีที่ว่าง 160px เกินมา
- `min-h-0` บน scroller: กัน `min-height:auto` ของ flex item ดันความสูงเกิน
- ผลพลอยได้: เวลากางแผงสรุป พื้นที่ลิสต์จะหดเอง (ตรงกับพฤติกรรม iOS) แทนที่จะโดนทับ

**Acceptance:**
- `grep -rn "bottom-\[56px\]\|pb-40" src/` → **ไม่เจออะไรเลย**
- ไม่มีเส้นเนื้อหาแลบ 1px ระหว่าง sheet กับ TabBar
- เลื่อนลิสต์จนสุด → เห็นแถวสุดท้ายเต็มแถว ไม่ถูก sheet ทับ
- กางแผงสรุป → ลิสต์ยังเลื่อนได้ในพื้นที่ที่เหลือ

#### **T-B6** — ลบ scroller ซ้อนที่ไม่ได้ใช้ (commit แยก ทำท้ายสุด)
`src/components/layout/AppShell.tsx:9` — `<main className="flex-1 overflow-y-auto">` ไม่เคย scroll เลย เพราะทุกหน้ามี `h-full` + scroller ของตัวเอง
```jsx
<main className="min-h-0 flex-1">{children}</main>
```
- 🔴 **`min-h-0` ห้ามลืมเด็ดขาด** — flex item มี `min-height: auto` เป็น default; เดิมรอดมาได้เพราะ `overflow-y-auto` ปิด `min-height:auto` ให้โดยปริยาย **ถ้าลบ `overflow-y-auto` ทิ้งเฉยๆ โดยไม่ใส่ `min-h-0` บั๊กจะกลับมาทันที**
- ถ้าขั้นนี้ทำให้อะไรพัง → revert commit เดียวจบ ไม่กระทบ T-B1..B5

**Acceptance:** ทั้ง 3 หน้ายัง scroll ปกติ + TabBar นิ่ง + ไม่มี scrollbar ซ้อน 2 อันบน desktop

### 3.4 🔴 การทดสอบ PWA — อ่านก่อนสรุปว่า "แก้ไม่หาย"

`vite.config.ts:11-16` ตั้ง `registerType: 'autoUpdate'` และ workbox precache `**/*.html` → **`index.html` ตัวเก่าถูก cache ไว้ใน service worker** และ iOS ยัง cache ค่า `apple-mobile-web-app-*` / viewport meta ตั้งแต่ **ตอน Add to Home Screen**

ดังนั้นหลัง deploy แล้ว **การเปิดแอปเดิมบน Home Screen อาจยังเห็นบั๊กเดิมทั้งที่แก้ถูกแล้ว** ขั้นตอนทดสอบที่ถูกต้อง:

1. `npm run build && npm run preview -- --host` แล้วเปิดจากมือถือผ่าน LAN **ก่อน** push
2. ทดสอบใน Safari tab ปกติก่อน (เห็นผลทันที) → ต้องผ่าน T-B2 acceptance
3. ทดสอบ standalone: **ลบไอคอนเดิมออกจาก Home Screen → เปิดใหม่ใน Safari → Add to Home Screen ใหม่** (ไม่ใช่แค่ปิดแอปแล้วเปิด — meta tags ไม่ refresh)
4. หลัง deploy จริง แจ้งผู้ใช้ว่าต้อง **ลบไอคอนเดิมแล้วเพิ่มใหม่** ครั้งเดียว ไม่งั้นจะยังเห็นของเก่า

---

## §4 งาน C — SummarySheet เปิดแบบสไลด์ขึ้น

### **T-C1** — animate ความสูงใน BottomSheet
`src/components/ui/BottomSheet.tsx:31` — เปลี่ยนจาก conditional render เป็น grid transition
```jsx
<div
  className={`grid transition-[grid-template-rows] duration-[250ms] ease-out
              motion-reduce:transition-none
              ${isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
>
  <div className="min-h-0 overflow-hidden" aria-hidden={!isExpanded} {...(!isExpanded && { inert: '' })}>
    <div
      className={`max-h-[60vh] overflow-y-auto transition-transform duration-[250ms] ease-out
                  motion-reduce:transition-none
                  ${isExpanded ? 'translate-y-0' : 'translate-y-2'}`}
    >
      {expanded}
    </div>
  </div>
</div>
```
- **ทำไมต้อง grid `0fr → 1fr`:** เป็นวิธีเดียวที่ animate จาก 0 ไป "ความสูงอัตโนมัติ" ได้จริงโดยไม่ต้องวัดด้วย JS
- 🔴 **`min-h-0` + `overflow-hidden` บน div ชั้นกลางห้ามขาด** — ถ้าขาด `min-h-0` grid row จะไม่ยอมยุบเหลือ 0 (เพราะ `min-height:auto`) แล้วจะไม่มี animation เกิดขึ้นเลย
- `translate-y-2 → 0` เพิ่มความรู้สึก "เลื่อนขึ้น" ไม่ใช่แค่ "ยืดออก"
- `inert` + `aria-hidden` ตอนหุบ (ตาม C2) — กัน tab focus และ screen reader เข้าถึงเนื้อหาที่ซ่อน
  หมายเหตุ TS: React 18 ยังไม่มี type ของ `inert` → ใช้ spread แบบด้านบน หรือประกาศ module augmentation ถ้า `npm run typecheck` ฟ้อง
- **อัปเดต comment หัวไฟล์ บรรทัด 4-9** ที่เขียนว่า "v1 intentionally does NOT implement…" ให้ชี้มาที่ `PLAN-v2-fixes.md` §4 แทน — ไม่งั้น comment จะโกหก
- ปุ่ม toggle บรรทัด 22-29 มี `aria-expanded` ถูกอยู่แล้ว ✅ ไม่ต้องแก้

**Acceptance:**
- กดหัวแถบ → กางออกลื่น ~250ms ไม่กระตุก ไม่มีการ "กระโดด" ของความสูง
- กดอีกครั้ง → หุบลงลื่นเท่ากัน
- กดรัวๆ 5 ครั้งเร็วๆ → ไม่ค้างกลางทาง สถานะสุดท้ายตรงกับจำนวนครั้งที่กด
- เปิด "ลดการเคลื่อนไหว" ในระบบ → สลับทันที ไม่มี animation
- ตอนหุบ: กด Tab จากปุ่ม toggle → โฟกัสข้ามไป TabBar เลย ไม่หลุดเข้ารายการที่ซ่อนอยู่
- ตอนหุบ: ไม่มีเนื้อหาแลบให้เห็นแม้แต่พิกเซลเดียว
- ทดสอบเคส subscription > 10 รายการ (ชน `max-h-[60vh]`) → ยังลื่น ไม่กระตุก

### **T-C2** — ตรวจว่าไม่ชนกับ T-B5
หลังย้าย sheet เข้า flex flow การกางแผงจะไปหดพื้นที่ลิสต์ระหว่าง transition

**Acceptance:** เลื่อนลิสต์ไปกลางๆ แล้วกางแผง → scroll position ของลิสต์ไม่กระโดดไปที่อื่น

---

## §5 ลำดับการทำงาน & regression checklist

```
1. T-B1  viewport-fit=cover            ┐
2. T-B2  index.css ล็อกความสูง          │ commit เดียว:
3. T-B3  TabBar safe-area + shrink-0    ├ "fix: bottom tab bar scrolls out of view in PWA standalone"
4. T-B4  AppShell safe-area บน          │
5. T-B5  SummarySheet ออกจาก fixed      ┘
6. ทดสอบตาม §3.4 (ลบไอคอน+เพิ่มใหม่) → ต้องผ่านก่อนไปต่อ
7. T-B6  ลบ scroller ซ้อน               ← commit แยก (revert ง่าย)
8. T-A1..A6  Budget filter              ← commit แยก
9. T-C1..C2  slide-up animation         ← commit แยก (ต้องหลัง T-B5 เพราะ B5 ย้ายตำแหน่ง sheet)
```

### Regression checklist (ทุก commit)
- [ ] `npm run typecheck` ผ่าน
- [ ] `npm run test:run` ผ่านครบ (budget / budgetPeriod / currency / errors / subscription / transfers)
- [ ] ทั้ง 3 tab เลื่อนได้ + TabBar นิ่งสนิท
- [ ] Light + dark theme ทั้ง 3 หน้า
- [ ] Modal ทั้ง 5 ตัวเปิด/ปิด/บันทึก/ลบได้
- [ ] ErrorBanner ยังโผล่ด้านบนได้ ไม่ถูก status bar บัง (เกี่ยวกับ T-B4)
- [ ] ทดสอบบน **PWA standalone จริง** ตามขั้นตอน §3.4 ไม่ใช่แค่ desktop responsive mode

---

## §6 ความเสี่ยง

| # | ความเสี่ยง | ผลถ้าเกิด | วิธีลด |
|---|---|---|---|
| R1 | แก้ CSS ระดับ global (`html/body`) กระทบทั้งแอป | หน้าอื่นเลื่อนไม่ได้ / Modal ติด | T-B2 acceptance บังคับเช็ค 3 หน้า + Modal ครบ 5 ตัว; commit แยก revert ง่าย |
| R2 | **ทดสอบแล้วนึกว่าไม่หาย เพราะ SW/iOS cache index.html เดิม** | แก้ถูกแล้วแต่สรุปว่าผิด → ไปรื้อโค้ดที่ถูกอยู่แล้ว | §3.4 เขียนขั้นตอนไว้ชัด: ต้องลบไอคอนออกจาก Home Screen แล้วเพิ่มใหม่ |
| R3 | ลืม `min-h-0` ใน T-B6 หรือ T-C1 | T-B6: บั๊กเดิมกลับมา / T-C1: ไม่มี animation เลย | ทำเครื่องหมาย 🔴 ไว้ในทั้งสอง task แล้ว |
| R4 | `overflow: hidden` บน body ทำ Modal บนจอเตี้ย (landscape) กด "บันทึก" ไม่ถึง | บันทึกข้อมูลไม่ได้ = บล็อกงานจริง | `Modal.tsx:21` มี `max-h-[90vh] overflow-y-auto` อยู่แล้ว แต่ต้องทดสอบ landscape จริง |
| R5 | ผู้ใช้ใช้ production อยู่ตอนนี้ | deploy พังแล้วใช้ไม่ได้ทันที | ทดสอบผ่าน `npm run preview -- --host` บนมือถือจริงให้ผ่านก่อน push; CI มี typecheck+test gate |
| R6 | `env()` ทำให้ TabBar สูงขึ้น ~34px | ถ้ายังมี `bottom-[56px]` ค้างอยู่จะเพี้ยนหนัก (sheet ทับปุ่ม) | T-B5 ลบตัวเลขผีทิ้งใน commit เดียวกับ T-B3 + `grep` ยืนยันใน acceptance |
| R7 | `inert` ยังไม่มี type ใน React 18 | typecheck fail | T-C1 ระบุ workaround ไว้แล้ว |
| R8 | `overscroll-behavior` รองรับ iOS 16+ | เครื่องเก่ากว่านั้นไม่ได้ผลข้อนี้ | `overflow: hidden` เป็นตัวรับประกันหลักอยู่แล้ว ข้อนี้เป็น enhancement |

---

## §7 Decision log (รอบนี้)

| # | ประเด็น | มติ | เหตุผล |
|---|---|---|---|
| D1 | filter มีผลกับ ring ไหม | **ไม่** — เฉพาะลิสต์ | ผู้ใช้ยืนยัน; รักษา business logic PLAN.md เดิม §1.3 / `BudgetView.swift:31-74` |
| D2 | filter จำค่าข้าม period | **จำ** (state ระดับ component ไม่ใช้ localStorage) | ผู้ใช้ยืนยัน |
| D3 | root cause TabBar | **safe area + document scroll ใน standalone** ไม่ใช่ dynamic viewport | ผู้ใช้ยืนยันว่าเจอบน Add to Home Screen ซึ่งไม่มีแถบ URL ให้ยืด-หด → ตัดสมมติฐาน dynamic toolbar ออก |
| D4 | TabBar ใช้ `position: fixed` ไหม | **ไม่** — ใช้ flex + `overflow:hidden` บน body แทน | `fixed` บน iOS มีอาการลอย/กระตุกของตัวเอง; ล็อกความสูง + ห้าม document scroll ให้ผลนิ่งกว่าและแก้ที่ต้นเหตุ |
| D5 | เก็บ `black-translucent` หรือเปลี่ยนเป็น `default` | **เก็บไว้** + เติม `viewport-fit=cover` และ `env()` padding | คุมได้ละเอียดกว่า และรักษาลุคเต็มจอเดิม |
| D6 | วาง `env(safe-area-inset-bottom)` ที่ไหน | **ที่ `<nav>` ของ TabBar** ไม่ใช่ AppShell | ให้พื้นหลังแถบคลุมพื้นที่ home indicator เหมือน tab bar iOS จริง |
| D7 | SummarySheet ใช้ `fixed` ต่อไหม | **ไม่** — ย้ายเข้า flex flow | ลบตัวเลขผี `bottom-[56px]` (ผิด 1px อยู่แล้ว) + `pb-40` และรองรับ safe area อัตโนมัติ |
| D8 | เทคนิค animate ความสูง | grid `0fr → 1fr` + `translate-y` | animate ไปหาความสูง auto ได้โดยไม่ต้องวัดด้วย JS |
| D9 | drag gesture | **ไม่ทำ** — transition ตอนกดอย่างเดียว | ผู้ใช้ยืนยัน; คงมติ PLAN.md เดิม §7 Q4 ที่ว่าไม่ทำ gesture จริง |
| D10 | detail content ตอนหุบ | **คงใน DOM** + `inert` + `aria-hidden` | จำเป็นต่อการ animate height; ผลลัพธ์ทางสายตา/a11y เท่าเดิมกับการ unmount |
| D11 | `env(safe-area-inset-left/right)` | **ไม่ทำรอบนี้** | มีผลเฉพาะ landscape บนเครื่องมีรอยบาก แอปนี้ใช้แนวตั้งเป็นหลัก — ข้อจำกัดที่รู้ตัว |
