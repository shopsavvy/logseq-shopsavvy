# ShopSavvy for Logseq

Product price comparison and tracking inside [Logseq](https://logseq.com). Search products, insert price comparisons, and render live product data blocks — all without leaving your graph.

## Features

### Slash Commands

Type `/` in any block to access:

- **`/shopsavvy-search`** — Search products by keyword and insert the top results as blocks with live renderers
- **`/shopsavvy-price`** — Enter a product identifier (barcode, ASIN, URL, model number) and insert a price comparison block

### Block Renderer

Insert a product renderer in any block:

```
{{renderer shopsavvy, B0CHX3QBCH}}
```

The renderer displays:
- Product image, title, and brand
- A table of current offers sorted by price across retailers
- Availability status for each offer

You can use any identifier — barcode, ASIN, URL, model number, or ShopSavvy product ID.

### Settings

Configure your API key in **Plugins > ShopSavvy > Settings**. Get your API key at [shopsavvy.com/data](https://shopsavvy.com/data).

## Installation

### From Logseq Marketplace

1. Open **Plugins** from the toolbar
2. Click **Marketplace**
3. Search for **ShopSavvy**
4. Click **Install**

### Manual Installation

1. Download the latest release from [GitHub Releases](https://github.com/shopsavvy/logseq-shopsavvy/releases)
2. In Logseq, go to **Plugins > Load unpacked plugin**
3. Select the downloaded folder

## Development

```bash
# Install dependencies
bun install

# Build
bun run build

# Watch mode
bun run dev
```

## License

MIT - see [LICENSE](LICENSE) for details.
