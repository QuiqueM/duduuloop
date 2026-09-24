/**
 * Reporte de gastos entre dos fechas: el calculo (centavos enteros, igual que
 * el resto de la app) y el PDF que se descarga. El diseno del PDF esta en
 * design/ReportePDF.dc.html; las medidas de aqui son puntos de una hoja carta
 * (612 x 792), las mismas del artboard.
 *
 * jsPDF pesa ~350 KB, asi que se carga con import() solo al tocar Descargar.
 */

import logoUrl from '@/assets/logo-tatuaje.jpg'
import { CATEGORIES, categoryName, type Category } from './categories'
import { formatMoney } from './money'
import { parseDay, prettyDate, todayStamp, toISODate } from './periods'
import type { Expense } from './types'

export interface CategoryTotal {
  cat: Category
  cents: number
  count: number
}

export interface Report {
  desde: string
  hasta: string
  /** Mas antiguo primero, como se lee un reporte. */
  items: Expense[]
  total: number
  /** En el orden de CATEGORIES, sin las categorias que quedaron en cero. */
  byCategory: CategoryTotal[]
}

export function buildReport(all: readonly Expense[], desde: string, hasta: string): Report {
  const a = parseDay(desde)
  const b = parseDay(hasta)

  const items = all
    .filter((e) => {
      const t = parseDay(e.spent_on)
      return t >= a && t <= b
    })
    .sort((x, y) =>
      x.spent_on === y.spent_on
        ? x.created_at.localeCompare(y.created_at)
        : x.spent_on.localeCompare(y.spent_on),
    )

  const sums = new Map<string, { cents: number; count: number }>()
  let total = 0
  for (const e of items) {
    total += e.amount_cents
    const s = sums.get(e.category) ?? { cents: 0, count: 0 }
    s.cents += e.amount_cents
    s.count += 1
    sums.set(e.category, s)
  }

  // Un id desconocido cae en "otros" (ver categoryById), asi que se suma ahi.
  const known = new Set<string>(CATEGORIES.map((c) => c.id))
  for (const [id, s] of sums) {
    if (known.has(id)) continue
    const otros = sums.get('otros') ?? { cents: 0, count: 0 }
    otros.cents += s.cents
    otros.count += s.count
    sums.set('otros', otros)
    sums.delete(id)
  }

  const byCategory = CATEGORIES.flatMap((cat) => {
    const s = sums.get(cat.id)
    return s ? [{ cat, cents: s.cents, count: s.count }] : []
  })

  return { desde, hasta, items, total, byCategory }
}

export function reportFileName(r: Report): string {
  return `reporte-gastos-${r.desde}_${r.hasta}.pdf`
}

export function rangeText(r: Report): string {
  return `${prettyDate(r.desde)} – ${prettyDate(r.hasta)}`
}

const INK = '#140A10'
const NEON = '#FF2E74'
const PAPER = '#FFF0F5'
const MUTED = '#9B7887'
const TEXT = '#1A0E14'
const WINE = '#8E3A5A'

async function logoDataUrl(): Promise<string | null> {
  try {
    const blob = await (await fetch(logoUrl)).blob()
    return await new Promise((resolve, reject) => {
      const fr = new FileReader()
      fr.onload = () => resolve(fr.result as string)
      fr.onerror = () => reject(fr.error)
      fr.readAsDataURL(blob)
    })
  } catch {
    // Sin logo el reporte sigue siendo util; no vale la pena fallar por eso.
    return null
  }
}

export async function renderReportPdf(r: Report): Promise<Blob> {
  const [{ jsPDF }, { autoTable }, logo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    logoDataUrl(),
  ])

  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 36
  const rango = rangeText(r)

  // Encabezado: banda oscura de la marca con el logo.
  doc.setFillColor(INK)
  doc.rect(0, 0, W, 112, 'F')
  doc.setFillColor(NEON)
  doc.rect(0, 112, W, 4, 'F')
  if (logo) doc.addImage(logo, 'JPEG', M, 16, 80, 80)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(NEON)
  doc.text('DU DUU LOOP · CONTROL DE GASTOS', M + 96, 50)
  doc.setFontSize(22)
  doc.setTextColor('#FFFFFF')
  doc.text('Reporte de gastos', M + 96, 76)

  doc.setFontSize(7.5)
  doc.setTextColor(MUTED)
  doc.text('PERIODO', W - M, 44, { align: 'right' })
  doc.setFontSize(11)
  doc.setTextColor(PAPER)
  doc.text(rango, W - M, 60, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(MUTED)
  doc.text(`Generado el ${prettyDate(toISODate(todayStamp()))}`, W - M, 75, { align: 'right' })

  // Total del periodo.
  const top = 136
  doc.setFillColor(NEON)
  doc.roundedRect(M, top, 200, 64, 8, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor('#2B0611')
  doc.text('TOTAL DEL PERIODO', M + 16, top + 18)
  doc.setFontSize(24)
  doc.setTextColor('#FFFFFF')
  doc.text(formatMoney(r.total), M + 16, top + 44)
  doc.setFontSize(8.5)
  doc.setTextColor('#3D0A1B')
  doc.text(
    r.items.length === 1 ? '1 gasto registrado' : `${r.items.length} gastos registrados`,
    M + 16,
    top + 57,
  )

  const base = {
    theme: 'plain' as const,
    styles: { font: 'helvetica', fontSize: 8.5, textColor: TEXT, cellPadding: { top: 4, bottom: 4, left: 8, right: 8 } },
  }

  // Por categoria, a la derecha del total.
  autoTable(doc, {
    ...base,
    startY: top,
    margin: { left: M + 214, right: M },
    head: [['POR CATEGORÍA', 'Gastos', 'Monto', '%']],
    body: r.byCategory.map((c) => [
      c.cat.name,
      String(c.count),
      formatMoney(c.cents),
      `${Math.round((c.cents / r.total) * 100)}%`,
    ]),
    headStyles: { fillColor: PAPER, textColor: WINE, fontStyle: 'bold' },
    columnStyles: {
      0: { fontStyle: 'bold' },
      1: { halign: 'right' },
      2: { halign: 'right', fontStyle: 'bold' },
      3: { halign: 'right', textColor: '#7A5A68' },
    },
    didParseCell: (d) => {
      if (d.section === 'head' && d.column.index > 0) d.cell.styles.halign = 'right'
    },
    tableLineColor: '#F1D5E0',
    tableLineWidth: 1,
  })

  const afterCats = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY
  let y = Math.max(top + 64, afterCats) + 24

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(WINE)
  doc.text('DETALLE DE GASTOS', M, y)

  // Detalle: sigue en mas hojas si no cabe; el total va solo al final.
  autoTable(doc, {
    ...base,
    startY: y + 7,
    margin: { left: M, right: M, top: M, bottom: 48 },
    head: [['Fecha', 'Categoría', 'Nota', 'Monto']],
    body: r.items.map((e) => [
      prettyDate(e.spent_on),
      categoryName(e.category),
      e.note || '—',
      formatMoney(e.amount_cents),
    ]),
    foot: [['', '', 'Total', formatMoney(r.total)]],
    showFoot: 'lastPage',
    showHead: 'everyPage',
    headStyles: { fillColor: NEON, textColor: '#FFFFFF', fontStyle: 'bold' },
    alternateRowStyles: { fillColor: '#FFF6F9' },
    footStyles: { fontStyle: 'bold', fontSize: 10, lineColor: TEXT, lineWidth: { top: 1.5 } },
    columnStyles: {
      0: { cellWidth: 72, textColor: '#5A3A48' },
      1: { cellWidth: 92 },
      3: { cellWidth: 84, halign: 'right', fontStyle: 'bold' },
    },
    didParseCell: (d) => {
      if (d.column.index === 3) d.cell.styles.halign = 'right'
      if (d.section === 'foot' && d.column.index === 2) d.cell.styles.halign = 'right'
    },
  })

  // Pie de pagina en todas las hojas, ya sabiendo cuantas son.
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    doc.setDrawColor('#F1D5E0')
    doc.setLineWidth(1)
    doc.line(M, H - 34, W - M, H - 34)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(MUTED)
    doc.text(`Du Duu Loop · Reporte de gastos · ${rango}`, M, H - 22)
    doc.text(`Página ${p} de ${pages}`, W - M, H - 22, { align: 'right' })
  }

  return doc.output('blob')
}

/**
 * En el telefono (sobre todo el iPhone con la app instalada, donde un
 * <a download> no hace nada) se abre la hoja de compartir: de ahi se guarda en
 * Archivos o se manda por WhatsApp. En la compu se descarga directo.
 */
export async function saveReportPdf(r: Report): Promise<void> {
  const blob = await renderReportPdf(r)
  const name = reportFileName(r)
  const file = new File([blob], name, { type: 'application/pdf' })

  const touch = window.matchMedia?.('(pointer: coarse)').matches
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Reporte de gastos' })
      return
    } catch (err) {
      // Cerrar la hoja de compartir no es un error.
      if (err instanceof DOMException && err.name === 'AbortError') return
    }
  }

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
