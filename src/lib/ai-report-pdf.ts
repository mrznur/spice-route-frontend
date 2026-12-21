
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { AiSummaryResponse } from '@/types';

interface AiReportPdfOptions {
  report: AiSummaryResponse;
  branchName: string;
}

const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;
const PAGE_PADDING_X = 53;
const CONTENT_HEIGHT = 990;

const BRAND = {
  primary: '#53A548',
  dark: '#26332B',
  muted: '#68756C',
  light: '#F2F8F0',
  green: '#38864A',
  red: '#C44B4B',
  amber: '#B78332',
  border: '#DFE9DC',
};

const FONT_FAMILY = 'Noto Sans Bengali';

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatGeneratedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function safeFilename(value: string): string {
  return (
    value
      .normalize('NFKD')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'branch'
  );
}

function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}

function addStyles(): HTMLStyleElement {
  const style = document.createElement('style');

  style.textContent = `
    @font-face {
      font-family: '${FONT_FAMILY}';
      src: url('/fonts/NotoSansBengali-Regular.ttf') format('truetype');
      font-weight: 400;
      font-style: normal;
      font-display: block;
    }

    @font-face {
      font-family: '${FONT_FAMILY}';
      src: url('/fonts/NotoSansBengali-Bold.ttf') format('truetype');
      font-weight: 700;
      font-style: normal;
      font-display: block;
    }

    .sr-pdf-page {
      position: relative;
      width: ${PAGE_WIDTH}px;
      height: ${PAGE_HEIGHT}px;
      box-sizing: border-box;
      overflow: hidden;
      background: #ffffff;
      color: ${BRAND.dark};
      font-family: Arial, '${FONT_FAMILY}', sans-serif;
      direction: ltr;
    }

    .sr-pdf-topbar {
      height: 5px;
      background: ${BRAND.primary};
      width: 100%;
    }

    .sr-pdf-content {
      box-sizing: border-box;
      height: ${CONTENT_HEIGHT}px;
      padding: 25px ${PAGE_PADDING_X}px 10px;
      overflow: hidden;
    }

    .sr-pdf-brand {
      color: ${BRAND.primary};
      font-size: 27px;
      font-weight: 700;
      margin: 0;
      line-height: 1.2;
    }

    .sr-pdf-tagline {
      color: ${BRAND.muted};
      font-size: 11px;
      letter-spacing: 1.5px;
      margin-top: 5px;
    }

    .sr-pdf-title {
      font-size: 23px;
      font-weight: 700;
      margin: 25px 0 7px;
      color: ${BRAND.dark};
    }

    .sr-pdf-branch {
      color: ${BRAND.muted};
      font-size: 13px;
      margin-bottom: 17px;
    }

    .sr-pdf-divider {
      border: 0;
      border-top: 1px solid ${BRAND.border};
      margin: 12px 0 17px;
    }

    .sr-pdf-continuation {
      font-size: 14px;
      font-weight: 700;
      color: ${BRAND.primary};
      margin-bottom: 15px;
    }

    .sr-pdf-meta {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
      margin-bottom: 16px;
    }

    .sr-pdf-meta td {
      padding: 5px 4px;
      vertical-align: top;
    }

    .sr-pdf-meta td:first-child {
      width: 145px;
      color: ${BRAND.muted};
      font-weight: 700;
    }

    .sr-pdf-sentiment {
      background: ${BRAND.light};
      border-radius: 7px;
      padding: 12px 16px;
      margin-bottom: 22px;
    }

    .sr-pdf-sentiment-label {
      color: ${BRAND.muted};
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1px;
    }

    .sr-pdf-sentiment-value {
      font-size: 17px;
      font-weight: 700;
      margin-top: 4px;
    }

    .sr-pdf-section-title {
      font-size: 15px;
      font-weight: 700;
      margin: 16px 0 9px;
      line-height: 1.4;
    }

    .sr-pdf-finding {
      display: grid;
      grid-template-columns: 1fr 65px;
      gap: 8px;
      padding: 10px 11px;
      border: 1px solid ${BRAND.border};
      border-radius: 5px;
      margin-bottom: 8px;
      break-inside: avoid;
    }

    .sr-pdf-finding-title {
      font-size: 11px;
      line-height: 1.55;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .sr-pdf-mentions {
      text-align: right;
      font-size: 10px;
      color: ${BRAND.muted};
    }

    .sr-pdf-mentions strong {
      display: block;
      font-size: 15px;
      color: ${BRAND.dark};
    }

    .sr-pdf-examples {
      grid-column: 1 / -1;
      border-top: 1px solid ${BRAND.border};
      padding-top: 7px;
      margin-top: 3px;
    }

    .sr-pdf-example-label {
      font-size: 9px;
      font-weight: 700;
      color: ${BRAND.muted};
      margin-bottom: 5px;
    }

    .sr-pdf-quote {
      font-family: Arial, '${FONT_FAMILY}', sans-serif;
      font-size: 10px;
      line-height: 1.7;
      margin: 4px 0;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }

    .sr-pdf-list-item {
      display: grid;
      grid-template-columns: 23px 1fr;
      gap: 8px;
      padding: 9px 10px;
      margin-bottom: 7px;
      border-bottom: 1px solid ${BRAND.border};
      font-size: 11px;
      line-height: 1.65;
      overflow-wrap: anywhere;
    }

    .sr-pdf-list-number {
      font-weight: 700;
      color: ${BRAND.primary};
    }

    .sr-pdf-footer {
      position: absolute;
      bottom: 23px;
      left: ${PAGE_PADDING_X}px;
      right: ${PAGE_PADDING_X}px;
      border-top: 1px solid ${BRAND.border};
      padding-top: 9px;
      display: flex;
      justify-content: space-between;
      color: ${BRAND.muted};
      font-size: 9px;
    }
  `;

  document.head.appendChild(style);

  return style;
}

async function waitForFonts(): Promise<void> {
  const regular = new FontFace(
    FONT_FAMILY,
    'url(/fonts/NotoSansBengali-Regular.ttf)',
    { weight: '400' },
  );

  const bold = new FontFace(
    FONT_FAMILY,
    'url(/fonts/NotoSansBengali-Bold.ttf)',
    { weight: '700' },
  );

  const [regularLoaded, boldLoaded] = await Promise.all([
    regular.load(),
    bold.load(),
  ]);

  document.fonts.add(regularLoaded);
  document.fonts.add(boldLoaded);

  await document.fonts.ready;

  if (
    regularLoaded.status !== 'loaded' ||
    boldLoaded.status !== 'loaded'
  ) {
    throw new Error('Bengali fonts could not be loaded.');
  }
}

function createPage(
  host: HTMLElement,
  pageNumber: number,
): {
  page: HTMLElement;
  content: HTMLElement;
} {
  const page = createElement('div', 'sr-pdf-page');

  const topbar = createElement('div', 'sr-pdf-topbar');
  const content = createElement('div', 'sr-pdf-content');

  const footer = createElement('div', 'sr-pdf-footer');

  footer.append(
    createElement('span', '', 'SpiceRoute | AI Insights Report'),
    createElement('span', '', `Page ${pageNumber}`),
  );

  page.append(topbar, content, footer);
  host.appendChild(page);

  return { page, content };
}

function addBlock(
  state: {
    host: HTMLElement;
    pages: HTMLElement[];
    content: HTMLElement;
  },
  block: HTMLElement,
): void {
  const addContinuationPage = () => {
    const next = createPage(state.host, state.pages.length + 1);

    state.pages.push(next.page);
    state.content = next.content;

    const continuation = createElement(
      'div',
      'sr-pdf-continuation',
      'SpiceRoute | AI Insights Report (continued)',
    );

    state.content.appendChild(continuation);
  };

  state.content.appendChild(block);

  if (state.content.scrollHeight <= state.content.clientHeight) {
    return;
  }

  state.content.removeChild(block);

  if (state.content.children.length > 0) {
    addContinuationPage();
  }

  state.content.appendChild(block);
}

function createSectionTitle(
  title: string,
  color: string,
): HTMLElement {
  const heading = createElement(
    'div',
    'sr-pdf-section-title',
    title,
  );

  heading.style.color = color;

  return heading;
}

function createFindingCard(
  finding: {
    finding: string;
    mentionCount: number;
    examples: string[];
  },
): HTMLElement {
  const card = createElement('div', 'sr-pdf-finding');

  const title = createElement(
    'div',
    'sr-pdf-finding-title',
    finding.finding,
  );

  const mentions = createElement('div', 'sr-pdf-mentions');
  mentions.append(
    createElement('strong', '', String(finding.mentionCount)),
    createElement('span', '', 'Mentions'),
  );

  card.append(title, mentions);

  return card;
}

function createListItem(
  text: string,
  index: number,
): HTMLElement {
  const item = createElement('div', 'sr-pdf-list-item');

  item.append(
    createElement('div', 'sr-pdf-list-number', String(index + 1)),
    createElement('div', '', text),
  );

  return item;
}

export async function generateAiReportPdf({
  report,
  branchName,
}: AiReportPdfOptions): Promise<void> {
  const host = createElement('div');

  host.style.position = 'fixed';
  host.style.left = '0';
  host.style.top = '0';
  host.style.zIndex = '-9999';
  host.style.width = `${PAGE_WIDTH}px`;
  host.style.background = '#ffffff';
  host.style.pointerEvents = 'none';

  const style = addStyles();

  try {
    await waitForFonts();

    document.body.appendChild(host);

    const first = createPage(host, 1);

    const state = {
      host,
      pages: [first.page],
      content: first.content,
    };

    // First page heading
    const brand = createElement('div', 'sr-pdf-brand', 'SpiceRoute');
    const tagline = createElement(
      'div',
      'sr-pdf-tagline',
      'RESTAURANT INTELLIGENCE',
    );

    const title = createElement(
      'div',
      'sr-pdf-title',
      'AI Insights Report',
    );

    const branch = createElement(
      'div',
      'sr-pdf-branch',
      branchName,
    );

    state.content.append(brand, tagline, title, branch);

    const divider = createElement('hr', 'sr-pdf-divider');
    state.content.appendChild(divider);

    // Report metadata
    const metadata = document.createElement('table');
    metadata.className = 'sr-pdf-meta';

    const metadataRows = [
      ['Reporting period', `${formatDate(report.dateFrom)} – ${formatDate(report.dateTo)}`],
      ['Generated on', formatGeneratedAt(report.generatedAt)],
      ['Total comments', String(report.commentCount)],
      [
        'Analysed comments',
        String(report.analysedCommentCount ?? report.commentCount),
      ],
      [
        'Excluded comments',
        String(report.excludedCommentCount ?? 0),
      ],
      ['Report ID', report.summaryId],
    ];

    metadataRows.forEach(([label, value]) => {
      const row = document.createElement('tr');
      const labelCell = document.createElement('td');
      const valueCell = document.createElement('td');

      labelCell.textContent = label;
      valueCell.textContent = value;

      row.append(labelCell, valueCell);
      metadata.appendChild(row);
    });

    addBlock(state, metadata);

    // Overall sentiment
    const sentiment = createElement('div', 'sr-pdf-sentiment');

    const sentimentLabel = createElement(
      'div',
      'sr-pdf-sentiment-label',
      'OVERALL SENTIMENT',
    );

    const sentimentColor =
      report.overallSentiment === 'positive'
        ? BRAND.green
        : report.overallSentiment === 'negative'
          ? BRAND.red
          : BRAND.amber;

    const sentimentValue = createElement(
      'div',
      'sr-pdf-sentiment-value',
      report.overallSentiment.charAt(0).toUpperCase() +
      report.overallSentiment.slice(1),
    );

    sentimentValue.style.color = sentimentColor;

    sentiment.append(sentimentLabel, sentimentValue);
    addBlock(state, sentiment);

    // Findings
    const addFindings = (
      heading: string,
      findings: AiSummaryResponse['praises'],
      color: string,
    ) => {
      if (findings.length === 0) return;

      addBlock(state, createSectionTitle(heading, color));

      findings.forEach((finding) => {
        addBlock(state, createFindingCard(finding));

        if (finding.examples.length > 0) {
          addBlock(
            state,
            createElement(
              'div',
              'sr-pdf-example-label',
              'CUSTOMER EXAMPLES',
            ),
          );

          finding.examples.forEach((example) => {
            addBlock(
              state,
              createElement('div', 'sr-pdf-quote', `“${example}”`),
            );
          });
        }
      });
    };

    addFindings(
      'What customers love',
      report.praises,
      BRAND.green,
    );

    addFindings(
      'What needs attention',
      report.complaints,
      BRAND.red,
    );

    // Recurring issues
    if (report.recurringIssues.length > 0) {
      addBlock(
        state,
        createSectionTitle('Recurring issues', BRAND.amber),
      );

      report.recurringIssues.forEach((issue, index) => {
        addBlock(state, createListItem(issue, index));
      });
    }

    // Improvement suggestions
    if (report.suggestions.length > 0) {
      addBlock(
        state,
        createSectionTitle('Improvement suggestions', BRAND.primary),
      );

      report.suggestions.forEach((suggestion, index) => {
        addBlock(state, createListItem(suggestion, index));
      });
    }

    // Update page numbers after pagination is complete.
    const totalPages = state.pages.length;

    state.pages.forEach((page, index) => {
      const footer = page.querySelector('.sr-pdf-footer');

      if (footer) {
        footer.lastElementChild!.textContent =
          `Page ${index + 1} of ${totalPages}`;
      }
    });

    await document.fonts.ready;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let index = 0; index < state.pages.length; index += 1) {
      const canvas = await html2canvas(state.pages[index], {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
        windowWidth: PAGE_WIDTH,
      });

      const image = canvas.toDataURL('image/jpeg', 0.94);

      if (index > 0) {
        pdf.addPage('a4', 'portrait');
      }

      pdf.addImage(
        image,
        'JPEG',
        0,
        0,
        210,
        297,
        undefined,
        'FAST',
      );

      canvas.width = 0;
      canvas.height = 0;
    }

    const filename = [
      'spiceroute-ai-report',
      safeFilename(branchName),
      report.dateFrom,
      report.dateTo,
    ].join('-');

    pdf.save(`${filename}.pdf`);
  } finally {
    host.remove();
    style.remove();
  }
}
