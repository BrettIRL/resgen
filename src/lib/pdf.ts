import puppeteer from "puppeteer";

export async function pdfToFile(html: string, outputPath: string): Promise<void> {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
    });
  } finally {
    await browser.close();
  }
}
