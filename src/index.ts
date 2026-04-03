import "@logseq/libs"
import { initClient, searchProducts, getProductOffers } from "./api"

interface ShopSavvySettings {
  apiKey: string
}

const DEFAULT_SETTINGS: ShopSavvySettings = {
  apiKey: "",
}

function formatPrice({ price, currency }: { price?: number; currency?: string }): string {
  if (price == null) return "N/A"
  const sym = currency === "USD" ? "$" : (currency ?? "")
  return `${sym}${price.toFixed(2)}`
}

async function renderProductBlock({ slot, identifier }: { slot: string; identifier: string }) {
  try {
    const products = await getProductOffers({ identifier })
    if (!products || products.length === 0) {
      logseq.provideUI({
        key: slot,
        slot,
        template: `<div style="padding:8px;color:#888;">No product found for "${identifier}"</div>`,
      })
      return
    }

    const product = products[0]
    const offers = product.offers || []
    const sortedOffers = [...offers].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))

    const offersHtml = sortedOffers.length > 0
      ? sortedOffers.map(o =>
          `<tr>
            <td style="padding:4px 8px;">${o.retailer ?? "Unknown"}</td>
            <td style="padding:4px 8px;">${formatPrice({ price: o.price, currency: o.currency })}</td>
            <td style="padding:4px 8px;">${o.availability ?? "Unknown"}</td>
          </tr>`
        ).join("")
      : `<tr><td colspan="3" style="padding:4px 8px;color:#888;">No offers available</td></tr>`

    const imageHtml = product.images?.[0]
      ? `<img src="${product.images[0]}" alt="${product.title}" style="max-width:80px;max-height:80px;border-radius:4px;margin-right:12px;" />`
      : ""

    logseq.provideUI({
      key: slot,
      slot,
      template: `
        <div style="border:1px solid #ddd;border-radius:8px;padding:12px;margin:4px 0;font-family:system-ui;">
          <div style="display:flex;align-items:center;margin-bottom:8px;">
            ${imageHtml}
            <div>
              <div style="font-weight:600;font-size:14px;">${product.title}</div>
              ${product.brand ? `<div style="color:#666;font-size:12px;">${product.brand}</div>` : ""}
            </div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <thead>
              <tr style="border-bottom:1px solid #eee;">
                <th style="padding:4px 8px;text-align:left;">Retailer</th>
                <th style="padding:4px 8px;text-align:left;">Price</th>
                <th style="padding:4px 8px;text-align:left;">Availability</th>
              </tr>
            </thead>
            <tbody>${offersHtml}</tbody>
          </table>
          <div style="margin-top:6px;font-size:11px;color:#999;">Powered by ShopSavvy</div>
        </div>
      `,
    })
  } catch (err: any) {
    logseq.provideUI({
      key: slot,
      slot,
      template: `<div style="padding:8px;color:red;">Error: ${err.message}</div>`,
    })
  }
}

async function handleSearchCommand() {
  const query = await logseq.UI.showMsg("Enter product search query:", "info")
  if (!query) return

  const input = prompt("Search ShopSavvy products:")
  if (!input) return

  try {
    const products = await searchProducts({ query: input })
    if (products.length === 0) {
      logseq.UI.showMsg("No products found.", "warning")
      return
    }

    const block = await logseq.Editor.getCurrentBlock()
    if (!block) return

    for (const product of products.slice(0, 5)) {
      const lowestPrice = product.offers
        ? [...product.offers].sort((a: any, b: any) => (a.price ?? Infinity) - (b.price ?? Infinity))[0]?.price
        : undefined
      const priceStr = lowestPrice != null ? ` — $${lowestPrice.toFixed(2)}` : ""
      await logseq.Editor.insertBlock(
        block.uuid,
        `${product.title}${priceStr} {{renderer shopsavvy, ${product.shopsavvy}}}`,
        { sibling: true }
      )
    }
    logseq.UI.showMsg(`Inserted ${Math.min(products.length, 5)} products.`, "success")
  } catch (err: any) {
    logseq.UI.showMsg(`Error: ${err.message}`, "error")
  }
}

async function handlePriceCommand() {
  const input = prompt("Enter product identifier (barcode, ASIN, URL, model number):")
  if (!input) return

  try {
    const block = await logseq.Editor.getCurrentBlock()
    if (!block) return

    await logseq.Editor.insertBlock(
      block.uuid,
      `{{renderer shopsavvy, ${input}}}`,
      { sibling: true }
    )
    logseq.UI.showMsg("Price comparison block inserted.", "success")
  } catch (err: any) {
    logseq.UI.showMsg(`Error: ${err.message}`, "error")
  }
}

async function main() {
  const settings = (logseq.settings as ShopSavvySettings) || DEFAULT_SETTINGS

  // Initialize API client if key is set
  if (settings.apiKey) {
    initClient({ apiKey: settings.apiKey })
  }

  // Register settings schema
  logseq.useSettingsSchema([
    {
      key: "apiKey",
      type: "string",
      default: "",
      title: "ShopSavvy API Key",
      description: "Your ShopSavvy API key. Get one at shopsavvy.com/data",
    },
  ])

  // Watch for settings changes
  logseq.onSettingsChanged((newSettings: ShopSavvySettings) => {
    if (newSettings.apiKey) {
      initClient({ apiKey: newSettings.apiKey })
    }
  })

  // Register block renderer for {{renderer shopsavvy, <identifier>}}
  logseq.App.onMacroRendererSlotted(async ({ slot, payload }) => {
    const [type, identifier] = payload.arguments
    if (type !== "shopsavvy" || !identifier) return

    await renderProductBlock({ slot, identifier: identifier.trim() })
  })

  // Register slash commands
  logseq.Editor.registerSlashCommand("shopsavvy-search", handleSearchCommand)
  logseq.Editor.registerSlashCommand("shopsavvy-price", handlePriceCommand)

  console.log("ShopSavvy plugin loaded")
}

logseq.ready(main).catch(console.error)
