import { ShopSavvyDataAPI } from "@shopsavvy/sdk"

let client: ShopSavvyDataAPI | null = null

export function getClient(): ShopSavvyDataAPI | null {
  return client
}

export function initClient({ apiKey }: { apiKey: string }): ShopSavvyDataAPI {
  client = new ShopSavvyDataAPI({ apiKey })
  return client
}

export async function searchProducts({ query }: { query: string }) {
  const api = getClient()
  if (!api) throw new Error("ShopSavvy API key not configured. Go to Settings > ShopSavvy to set your API key.")
  const result = await api.searchProducts({ query })
  return result.data
}

export async function getProductOffers({ identifier }: { identifier: string }) {
  const api = getClient()
  if (!api) throw new Error("ShopSavvy API key not configured. Go to Settings > ShopSavvy to set your API key.")
  const result = await api.getCurrentOffers({ identifier })
  return result.data
}
