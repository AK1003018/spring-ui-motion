/**
 * Verifies out-of-order scrubbing parity for window.springMotion.renderAt(t).
 * Usage: node verify_scrub.mjs <url-or-file-url> [tHigh] [tLow]
 * Requires Playwright to be installed in the environment when executed.
 */
const [, , targetUrl, highArg, lowArg] = process.argv;

if (!targetUrl) {
  console.error('Usage: node verify_scrub.mjs <url-or-file-url> [tHigh] [tLow]');
  process.exit(1);
}

function parseTimestamp(raw, label) {
  if (raw === undefined) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) {
    console.error(`Invalid ${label} timestamp: ${raw}`);
    process.exit(1);
  }
  return num;
}

const explicitHigh = parseTimestamp(highArg, 'tHigh');
const explicitLow = parseTimestamp(lowArg, 'tLow');

async function main() {
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    console.error('Playwright is not installed. Run `npm install playwright` to execute live scrub checks.');
    process.exit(2);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  try {
    await page.goto(targetUrl, { waitUntil: 'networkidle' });

    const contract = await page.evaluate(() => {
      const api = window.springMotion;
      if (!api || typeof api.renderAt !== 'function') return null;
      return {
        duration: typeof api.duration === 'number' && Number.isFinite(api.duration) && api.duration > 0
          ? api.duration
          : 4.0,
      };
    });

    if (!contract) {
      throw new Error('window.springMotion.renderAt(t) is not defined on the page.');
    }

    const tHigh = explicitHigh ?? Number((contract.duration * 0.65).toFixed(3));
    const tLow = explicitLow ?? Number((contract.duration * 0.1).toFixed(3));

    const captureState = async (time) =>
      page.evaluate((t) => {
        window.springMotion.renderAt(t);
        const canvases = Array.from(document.querySelectorAll('canvas')).map((canvas) => {
          try {
            return canvas.toDataURL();
          } catch {
            return '<tainted-canvas>';
          }
        });
        return {
          html: document.body.innerHTML,
          canvases,
        };
      }, time);

    const firstHigh = await captureState(tHigh);
    await captureState(tLow);
    const secondHigh = await captureState(tHigh);

    if (firstHigh.html !== secondHigh.html) {
      throw new Error(`DOM mismatch: renderAt(${tHigh}) differed after scrubbing to ${tLow}.`);
    }

    if (firstHigh.canvases.length !== secondHigh.canvases.length) {
      throw new Error(`Canvas count changed after scrubbing (${firstHigh.canvases.length} vs ${secondHigh.canvases.length}).`);
    }

    for (let i = 0; i < firstHigh.canvases.length; i++) {
      if (firstHigh.canvases[i] !== secondHigh.canvases[i]) {
        throw new Error(`Canvas #${i} pixel output differed for renderAt(${tHigh}) after scrubbing to ${tLow}.`);
      }
    }

    console.log(`PASS: window.springMotion.renderAt(t) is deterministic (tHigh=${tHigh}s, tLow=${tLow}s, duration=${contract.duration}s).`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});
