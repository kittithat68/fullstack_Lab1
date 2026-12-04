// โหลดข้อมูลอุปกรณ์จาก public/data.json
// CP3: เปิด DevTools แท็บ Network แล้วหา request ของไฟล์นี้
const response = await fetch('/data.json')
const items = await response.json()

document.querySelector('#summary').textContent = `มีอุปกรณ์ ${items.length} รายการ`

// อัปเดตตัวเลขสรุปสถานะ (ถ้ามี element บนหน้าเว็บ)
const availableCount = items.filter((item) => item.available).length
const borrowedCount = items.length - availableCount

const statAvailable = document.querySelector('#stat-available')
const statBorrowed = document.querySelector('#stat-borrowed')
if (statAvailable) statAvailable.textContent = String(availableCount)
if (statBorrowed) statBorrowed.textContent = String(borrowedCount)

const equipmentList = document.querySelector('#equipment-list')
const emptyState = document.querySelector('#empty-state')
const searchInput = document.querySelector('#search-input')
const filterButtons = document.querySelectorAll('.filter-btn')

let currentFilter = 'all'
let currentQuery = ''

// เลือกไอคอน SVG ตามประเภทอุปกรณ์
function getEquipmentIconMarkup(name) {
  const lower = name.toLowerCase()
  if (lower.includes('กล้อง') && !lower.includes('ขาตั้ง')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>'
  }
  if (lower.includes('โปรเจกเตอร์') || lower.includes('projector')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7 3 5"/><path d="M9 6V3"/><path d="m13 7 2-2"/><circle cx="9" cy="13" r="3"/><path d="M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17"/><path d="M16 16h2"/></svg>'
  }
  if (lower.includes('ไมโครโฟน') || lower.includes('mic')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>'
  }
  if (lower.includes('ขาตั้ง')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="6" rx="1.5"/><path d="M12 9v12"/><path d="m12 13-6 8"/><path d="m12 13 6 8"/></svg>'
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>'
}

// CP5: แสดงอุปกรณ์แต่ละชิ้นใน <ul id="equipment-list"> พร้อมคำว่า "ว่าง" หรือ "ถูกยืม"
function renderItems() {
  const filtered = items.filter((item) => {
    const matchesFilter =
      currentFilter === 'all' ||
      (currentFilter === 'available' && item.available) ||
      (currentFilter === 'borrowed' && !item.available)

    const matchesQuery = item.name.toLowerCase().includes(currentQuery.trim().toLowerCase())
    return matchesFilter && matchesQuery
  })

  equipmentList.innerHTML = ''

  if (emptyState) {
    emptyState.hidden = filtered.length > 0
  }

  filtered.forEach((item, index) => {
    const li = document.createElement('li')
    li.className = `equipment-card ${item.available ? 'is-available' : 'is-borrowed'}`
    li.style.setProperty('--delay', `${index * 45}ms`)

    const topRow = document.createElement('div')
    topRow.className = 'card-top'

    const iconWrap = document.createElement('span')
    iconWrap.className = 'card-icon'
    iconWrap.setAttribute('aria-hidden', 'true')
    iconWrap.innerHTML = getEquipmentIconMarkup(item.name)

    const idBadge = document.createElement('span')
    idBadge.className = 'card-id'
    idBadge.textContent = `#${String(item.id).padStart(2, '0')}`

    topRow.append(iconWrap, idBadge)

    const title = document.createElement('h2')
    title.className = 'card-title'
    title.textContent = item.name

    const footer = document.createElement('div')
    footer.className = 'card-footer'

    const statusBadge = document.createElement('span')
    statusBadge.className = `status-badge ${item.available ? 'status-badge--available' : 'status-badge--borrowed'}`

    const statusDot = document.createElement('span')
    statusDot.className = 'dot'
    statusDot.setAttribute('aria-hidden', 'true')

    const statusText = document.createTextNode(item.available ? 'ว่าง' : 'ถูกยืม')
    statusBadge.append(statusDot, statusText)

    const hint = document.createElement('span')
    hint.className = 'card-hint'
    hint.textContent = item.available ? 'พร้อมให้ยืม' : 'กำลังใช้งานอยู่'

    footer.append(statusBadge, hint)
    li.append(topRow, title, footer)
    equipmentList.appendChild(li)
  })
}

if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    currentQuery = event.target.value
    renderItems()
  })
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((btn) => btn.classList.remove('is-active'))
    button.classList.add('is-active')
    currentFilter = button.dataset.filter || 'all'
    renderItems()
  })
})

renderItems()
