---
title: 'Typography test: every Markdown token on one page'
description: 'A dev-only page that renders every element the prose styles need to handle.'
pubDate: 2000-01-01
status: growing
draft: true
---

This page only exists in dev. It renders every token the prose styles handle, so a CSS change can be checked in one place. The draft flag keeps it out of lists, RSS, and the production build.

A normal paragraph comes next. It has a [internal link](/b/), an [external link](https://example.com), **bold text**, _italic text_, `inline code`, ~~struck text~~, and a footnote reference.[^1] Long identifiers like `AMAZON_BEDROCK_METADATA` and `NonFilterableMetadataKeys` sit inside running text. Keys look like <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>. A <mark>highlighted phrase</mark> and an <abbr title="Abbreviation">abbr</abbr> too.

Short paragraph. One line.

A longer paragraph to check line length, rag, and the last line. The column is narrow on purpose. Around seventy characters per line reads well at this size. Anything wider gets tiring, anything narrower breaks too often. The last line of a paragraph should never be a single short word sitting alone.

## Heading level two

The paragraph right after a heading sits close to it. The space above the heading is larger, so the heading belongs to what follows.

### Heading level three

Third level headings are the same size as body text. Only the weight and the prefix set them apart.

#### Heading level four

Fourth level headings exist for completeness. A post should rarely need them.

## A heading long enough to wrap onto a second line in the narrow column

Balanced wrapping keeps the two lines of a long heading roughly the same length.

## Lists

An unordered list:

- First item
- Second item, long enough to wrap onto a second line so the hanging indent is visible under the text
- Third item with `inline code`
  - Nested item
  - Another nested item
- Fourth item

An ordered list:

1. Clone the repository
2. Install dependencies with `npm ci`
3. Run the dev server
4. Open the page
5. Check the numbers stay aligned
6. Seven
7. Eight
8. Nine
9. Ten, so the marker width changes
10. Done

A loose list, with paragraphs inside items:

- **Stay local.** DOM only, no network, no storage outside `GM_*`.

  A second paragraph inside the same item.

- **Stay small.** One script, one concern.

A task list:

- [x] Pick a type scale
- [x] Remove the code pills
- [ ] Rewrite the old posts

## Quotes

> A blockquote with one paragraph. Quotes are for other people's words.

> A blockquote with two paragraphs.
>
> The second paragraph keeps a smaller gap than paragraphs in the body.

## Code

A plain block without a language:

```
Titan G1 Embeddings - Text: 1,536
Titan V2 Embeddings - Text: 1,024, 512, and 256
Cohere Embed English: 1,024
```

A highlighted YAML block, lines 4 and 6 to 8:

```yaml {4,6-8}
VectorIndex:
  Type: AWS::S3Vectors::Index
  Properties:
    Dimension: 1024
    DistanceMetric: cosine
    MetadataConfiguration:
      NonFilterableMetadataKeys:
        - AMAZON_BEDROCK_TEXT
```

A diff:

```ts
export function getPosts() {
  return getCollection('blog'); // [!code --]
  return getCollection('blog', (p) => !p.data.draft); // [!code ++]
}
```

A line that is too long for the column and needs to scroll horizontally on every screen size:

```sh
aws s3vectors query-vectors --vector-bucket-name my-bucket --index-name my-index --query-vector '{"float32": [0.1, 0.2, 0.3]}' --top-k 5
```

An ASCII table, which needs about 66 columns:

```
,-----------------------------------------------------------------.
|ESC~ |  q  |  w  |  e  |  r  |  t  |  y  |  u  |  i  |  o  |  p  |
|-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----|
|PTT  |  a  |  s  |  d  |  f  |  g  |  h  |  j  |  k  |  l  |  ;  |
`-----------------------------------------------------------------'
```

## Tables

| Model              | Dimensions | Cost per 1M tokens |
| ------------------ | ---------: | -----------------: |
| Titan Embeddings G1 |      1,536 |              $0.10 |
| Titan Embeddings V2 |      1,024 |              $0.02 |
| Cohere Embed       |      1,024 |              $0.10 |

A wide table that has to scroll on a phone:

| Instance | GPU | vCPU | Memory | GPU memory | On-demand price | Spot price | Region |
| -------- | --- | ---: | -----: | ---------: | --------------: | ---------: | ------ |
| g5.xlarge | A10G | 4 | 16 GiB | 24 GiB | $1.006/h | $0.40/h | eu-west-1 |
| g6.xlarge | L4 | 4 | 16 GiB | 24 GiB | $0.805/h | $0.32/h | eu-west-1 |

## Images

A standalone image:

![The Planck keyboard](/img/blog/planck/my-planck.png)

An image with a caption, written as a Markdown image title:

![10 inch rack](/img/blog/rack-server/DSCF1518.jpg 'The rack at night. The caption comes from the image title.')

A figure written in HTML:

<figure>
  <img src="/img/blog/aws-rag/bedrock-with-s3-vectors.webp" alt="Amazon Bedrock with S3 Vectors" />
  <figcaption>A figure written in HTML, for when the Markdown shortcut is not enough.</figcaption>
</figure>

## Other blocks

A horizontal rule:

---

A details block:

<details>
<summary>Click to expand</summary>

Hidden content, rendered as Markdown.

</details>

A paragraph with a very long URL that must wrap on small screens: https://github.com/daniele-salvagni/aws-userscripts/releases/latest/download/aws-cidr-calculator.user.js

The last paragraph. Footnotes follow below.[^2]

[^1]: A footnote. It sits at the end of the page in smaller text.

[^2]: A second footnote, with a [link](https://example.com) and `code`.
